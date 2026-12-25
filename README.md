# michal-flaska.cc

My website. Astro, fully static, hosted on Cloudflare

## Run it

```
npm install
npm run dev        # http://localhost:4321
npm run build      # outputs ./dist
npm run preview    # serve ./dist
```

## Add a project that runs on the site

1. Add it to `src/data/projects.ts` with a `slug`, e.g. `slug: "my-tool"`
2. Create `src/pages/projects/my-tool.astro`:

```astro
---
import Project from "../../layouts/Project.astro";
---

<Project slug="my-tool">
  <button class="btn">Hello</button>
</Project>
```

It's then live at `/projects/my-tool/`, with the site's header, footer and styles. The title and description come from
`projects.ts`. `guitar-tone-finder.astro` is a full example with settings (`Choice`), progress bars (`Meter`) and a script.

## That's all
Have fun