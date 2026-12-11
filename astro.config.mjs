// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { remarkCallouts } from "./src/lib/remark-callouts.mjs";
import { rehypeHeadingAnchors } from "./src/lib/rehype-heading-anchors.mjs";
import { remarkCodeTitles, shikiTitle } from "./src/lib/code-titles.mjs";
import { readdirSync, readFileSync } from "node:fs";

// posts with `unlisted: true` stay out of the sitemap
const unlisted = readdirSync("./src/content/blog")
  .filter((f) => f.endsWith(".md") && /^unlisted:\s*true/m.test(readFileSync(`./src/content/blog/${f}`, "utf8")))
  .map((f) => `/blog/${f.replace(/\.md$/, "")}/`);

export default defineConfig({
  site: "https://michal-flaska.cc",
  trailingSlash: "ignore",
  integrations: [sitemap({ filter: (page) => !unlisted.some((u) => page.endsWith(u)) })],
  markdown: {
    shikiConfig: { theme: "one-dark-pro", wrap: false, transformers: [shikiTitle] },
    processor: unified({
      remarkPlugins: [remarkMath, remarkCallouts, remarkCodeTitles],
      rehypePlugins: [rehypeKatex, rehypeHeadingAnchors],
    }),
  },
});
