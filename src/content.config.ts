import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    // reachable by direct link, hidden from lists, RSS and sitemap
    unlisted: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
