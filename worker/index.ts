// Read counter for blog posts, and partial downloads for videos. Everything else
// is served straight from the static build (see run_worker_first in wrangler.jsonc).
//
//   GET  /api/reads         -> { reads: { <slug>: count, ... } }  (for post lists)
//   GET  /api/reads/<slug>  -> { reads }
//   POST /api/reads/<slug>  -> counts one read (once per visitor per post per day), then { reads }
//
// Visitors are told apart by a salted SHA-256 of IP + user agent + post + day.
// Only the hash is stored, and hashes older than two days get deleted.

// minimal D1 / assets types so this doesn't need @cloudflare/workers-types
interface D1Result {
  meta: { changes: number };
}
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<D1Result>;
}
interface D1Database {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<D1Result[]>;
}
interface Env {
  DB: D1Database;
  ASSETS: { fetch(req: Request | string): Promise<Response> };
  READS_SALT?: string;
}

const SLUG = /^\/api\/reads\/([a-z0-9-]{1,120})\/?$/;
const VIDEO = /\.(mp4|m4v|webm|mov)$/i;
const BOT = /bot|crawl|spider|slurp|preview|fetch|curl|wget|python|headless|lighthouse/i;

let schemaReady: Promise<unknown> | null = null;
const ensureSchema = (db: D1Database) =>
  (schemaReady ??= db
    .batch([
      db.prepare("CREATE TABLE IF NOT EXISTS reads (slug TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0)"),
      db.prepare("CREATE TABLE IF NOT EXISTS seen (hash TEXT PRIMARY KEY, day TEXT NOT NULL)"),
    ])
    .catch((e) => {
      schemaReady = null; // try again on the next request
      throw e;
    }));

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getReads(db: D1Database, slug: string) {
  const row = await db.prepare("SELECT count FROM reads WHERE slug = ?").bind(slug).first<{ count: number }>();
  return row?.count ?? 0;
}

async function countRead(req: Request, env: Env, slug: string) {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return;

  // only count posts that actually exist, so nobody can fill the table with junk slugs
  const page = await env.ASSETS.fetch(new URL(`/blog/${slug}/`, req.url).toString());
  if (!page.ok) return;

  const day = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("cf-connecting-ip") ?? "";
  const hash = await sha256([env.READS_SALT ?? "reads", day, ip, ua, slug].join("|"));

  const seen = await env.DB.prepare("INSERT OR IGNORE INTO seen (hash, day) VALUES (?, ?)").bind(hash, day).run();
  if (!seen.meta.changes) return;

  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO reads (slug, count) VALUES (?, 1) ON CONFLICT(slug) DO UPDATE SET count = count + 1").bind(slug),
    env.DB.prepare("DELETE FROM seen WHERE day < ?").bind(yesterday),
  ]);
}

// Static assets ignore Range requests, but players need them to skip around in a
// video, and Safari won't play one without them. So cut the asked part out here.
// Assets can't be over 25 MB, so holding one in memory is fine.
async function serveVideo(req: Request, env: Env) {
  const res = await env.ASSETS.fetch(req);
  if (res.status !== 200) return res;

  const headers = new Headers(res.headers);
  headers.set("accept-ranges", "bytes");

  const range = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  const ifRange = req.headers.get("if-range");
  const stale = ifRange !== null && ifRange !== res.headers.get("etag");
  if (req.method !== "GET" || !range || (!range[1] && !range[2]) || stale) {
    return new Response(res.body, { status: 200, headers });
  }

  const file = await res.arrayBuffer();
  const size = file.byteLength;
  headers.delete("content-length"); // set again from the new body

  // "a-b", "a-" (to the end) or "-n" (the last n bytes)
  const start = range[1] ? Number(range[1]) : Math.max(size - Number(range[2]), 0);
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    headers.set("content-range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  return new Response(new Uint8Array(file, start, end - start + 1), { status: 206, headers });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (VIDEO.test(url.pathname)) return serveVideo(req, env);

    if (/^\/api\/reads\/?$/.test(url.pathname) && req.method === "GET") {
      try {
        await ensureSchema(env.DB);
        const { results } = await env.DB.prepare("SELECT slug, count FROM reads").all<{ slug: string; count: number }>();
        return json({ reads: Object.fromEntries(results.map((r) => [r.slug, r.count])) });
      } catch (e) {
        console.error("reads", e);
        return json({ error: "unavailable" }, 503);
      }
    }

    const match = url.pathname.match(SLUG);
    if (!match) {
      return url.pathname.startsWith("/api/") ? json({ error: "not found" }, 404) : env.ASSETS.fetch(req);
    }
    if (req.method !== "GET" && req.method !== "POST") return json({ error: "method not allowed" }, 405);

    const slug = match[1];
    try {
      await ensureSchema(env.DB);
      if (req.method === "POST") await countRead(req, env, slug);
      return json({ reads: await getReads(env.DB, slug) });
    } catch (e) {
      console.error("reads", e);
      return json({ error: "unavailable" }, 503);
    }
  },
};
