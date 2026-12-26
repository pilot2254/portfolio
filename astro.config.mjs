// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { remarkCallouts } from "./src/lib/remark-callouts.mjs";
import { rehypeHeadingAnchors } from "./src/lib/rehype-heading-anchors.mjs";
import { remarkCodeTitles, shikiTitle } from "./src/lib/code-titles.mjs";
import { rehypeUnsafeLinks } from "./src/lib/rehype-unsafe-links.mjs";
import { rehypeVideos } from "./src/lib/rehype-videos.mjs";
import { rehypeLazyImages } from "./src/lib/rehype-lazy-images.mjs";
import { webpImages } from "./src/lib/webp-images.mjs";
import { readdirSync, readFileSync } from "node:fs";

// posts with `unlisted: true` stay out of the sitemap
const unlisted = readdirSync("./src/content/blog")
  .filter((f) => f.endsWith(".md") && /^unlisted:\s*true/m.test(readFileSync(`./src/content/blog/${f}`, "utf8")))
  .map((f) => `/blog/${f.replace(/\.md$/, "")}/`);

// self-hosted fonts: preloaded, with a size-matched fallback so nothing jumps while they load
const variable = (pkg, file, unicodeRange) => ({
  src: [`@fontsource-variable/${pkg}/files/${file}`],
  weight: "100 900",
  style: "normal",
  unicodeRange,
});

const fonts = [
  {
    provider: fontProviders.local(),
    name: "Geist",
    cssVariable: "--font-sans",
    fallbacks: ["sans-serif"],
    options: {
      variants: [
        variable("geist", "geist-latin-wght-normal.woff2", ["U+0000-00FF", "U+0131", "U+0152-0153", "U+02BB-02BC", "U+02C6", "U+02DA", "U+02DC", "U+0304", "U+0308", "U+0329", "U+2000-206F", "U+20AC", "U+2122", "U+2191", "U+2193", "U+2212", "U+2215", "U+FEFF", "U+FFFD"]),
        variable("geist", "geist-latin-ext-wght-normal.woff2", ["U+0100-02BA", "U+02BD-02C5", "U+02C7-02CC", "U+02CE-02D7", "U+02DD-02FF", "U+0304", "U+0308", "U+0329", "U+1D00-1DBF", "U+1E00-1E9F", "U+1EF2-1EFF", "U+2020", "U+20A0-20AB", "U+20AD-20C0", "U+2113", "U+2C60-2C7F", "U+A720-A7FF"]),
      ],
    },
  },
  {
    provider: fontProviders.local(),
    name: "JetBrains Mono",
    cssVariable: "--font-mono",
    fallbacks: ["monospace"],
    options: {
      variants: [
        variable("jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2", ["U+0000-00FF", "U+0131", "U+0152-0153", "U+02BB-02BC", "U+02C6", "U+02DA", "U+02DC", "U+0304", "U+0308", "U+0329", "U+2000-206F", "U+20AC", "U+2122", "U+2191", "U+2193", "U+2212", "U+2215", "U+FEFF", "U+FFFD"]),
        variable("jetbrains-mono", "jetbrains-mono-latin-ext-wght-normal.woff2", ["U+0100-02BA", "U+02BD-02C5", "U+02C7-02CC", "U+02CE-02D7", "U+02DD-02FF", "U+0304", "U+0308", "U+0329", "U+1D00-1DBF", "U+1E00-1E9F", "U+1EF2-1EFF", "U+2020", "U+20A0-20AB", "U+20AD-20C0", "U+2113", "U+2C60-2C7F", "U+A720-A7FF"]),
      ],
    },
  },
];

export default defineConfig({
  site: "https://michal-flaska.cc",
  trailingSlash: "ignore",
  fonts,
  // load the next page in the background when a link is hovered
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [sitemap({ filter: (page) => !unlisted.some((u) => page.endsWith(u)) }), webpImages()],
  markdown: {
    shikiConfig: { theme: "one-dark-pro", wrap: false, transformers: [shikiTitle] },
    processor: unified({
      remarkPlugins: [remarkMath, remarkCallouts, remarkCodeTitles],
      rehypePlugins: [rehypeKatex, rehypeHeadingAnchors, rehypeUnsafeLinks, rehypeVideos, rehypeLazyImages],
    }),
  },
});
