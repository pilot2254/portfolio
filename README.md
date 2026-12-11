# michal-flaska.cc

My website. Astro, fully static, hosted on Cloudflare.

## Run it

```
npm install
npm run dev        # http://localhost:4321
npm run build      # outputs ./dist
npm run preview    # serve ./dist
```

## Writing a post

Drop a `.md` file into `src/content/blog/`. The filename is the URL (`/blog/<filename>/`).

```yaml
---
title: "Post title"
date: "2026-12-11"
description: "One or two sentences for the list, RSS and link previews."
tags: ["reverse engineering", "malware"]
related: ["how-to-start-reverse-engineering"]   # optional, slugs of other posts
unlisted: false                                 # true = reachable by link, hidden everywhere else
draft: false                                    # true = only shows up in `npm run dev`
---
```

Supported: GitHub-style callouts (`> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`),
code blocks with highlighting and a copy button, `$math$` / `$$math$$` via KaTeX, raw HTML (YouTube iframes etc).
Code block file names: ` ```cpp:main.cpp ` or ` ```cpp title="main.cpp" `. Blocks over 50 lines collapse and can open in a side panel.

Unsafe links (malware samples, C2 panels, phishing pages): add the title `"unsafe"`, optionally with a reason.
They get a warning style and only open after a confirmation dialog.

```md
[the sample](https://bazaar.abuse.ch/sample/... "unsafe")
[the panel](https://evil.example "unsafe: live C2 server")
```

Images go in `public/images/blog/<post-slug>/` and are referenced as `/images/blog/<post-slug>/file.png`.
A link-preview image is generated for every post automatically.

## Projects

Edit `src/data/projects.ts`. `featured: true` puts a project on the home page.
Screenshots go in `public/images/<folder>/`.

## Links, email, socials

`src/data/site.ts`.

## Deploy (Cloudflare)

Cloudflare dashboard → Workers & Pages → Create → Import a repository → pick this repo.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (reads `wrangler.jsonc`)

Then in the Worker → Settings → Domains & Routes → add custom domain `michal-flaska.cc` (and `www.michal-flaska.cc` if wanted).
Every push to `main` redeploys.

Email: Cloudflare dashboard → the domain → Email → Email Routing → route `hi@michal-flaska.cc` to your real inbox.

`_OLD/` is the previous Next.js site, kept for reference only. It isn't built or deployed.
