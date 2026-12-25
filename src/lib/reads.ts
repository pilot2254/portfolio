// Client side of the read counter (worker/index.ts).
//   [data-reads="<slug>"]       on a post page: counts the read, then shows the total
//   [data-reads-list="<slug>"]  in post lists: just shows the total
// Counts stay hidden under `astro dev` (no worker), when they're 0, or if the API fails.

const label = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "read" : "reads"}`;

function show(el: HTMLElement, n: number | undefined) {
  if (!n || !el.isConnected) return;
  el.textContent = label(n);
  el.hidden = false;
}

/** fill every list entry with one request */
export async function fillReadsList() {
  const els = [...document.querySelectorAll<HTMLElement>("[data-reads-list]")];
  if (!els.length || import.meta.env.DEV) return;
  try {
    const res = await fetch("/api/reads");
    if (!res.ok) return;
    const { reads } = (await res.json()) as { reads: Record<string, number> };
    for (const el of els) show(el, reads[el.dataset.readsList!]);
  } catch {}
}

/** count a read of the current post (the worker dedupes; localStorage saves the POST on reloads) */
export async function countRead() {
  const el = document.querySelector<HTMLElement>("[data-reads]");
  const slug = el?.dataset.reads;
  if (!el || !slug || import.meta.env.DEV) return;

  const key = `read:${slug}`;
  const today = new Date().toISOString().slice(0, 10);
  let counted = false;
  try {
    counted = localStorage.getItem(key) === today;
  } catch {}
  const count = !counted && !navigator.webdriver;

  try {
    const res = await fetch(`/api/reads/${slug}`, { method: count ? "POST" : "GET" });
    if (!res.ok) return;
    const { reads } = (await res.json()) as { reads: number };
    if (count) {
      try {
        localStorage.setItem(key, today);
      } catch {}
    }
    show(el, reads);
  } catch {}
}
