import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

const visible = (p: Post) => !p.data.draft || import.meta.env.DEV;

/** every post that gets a page, newest first */
export async function getAllPosts() {
  const posts = await getCollection("blog", visible);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** posts that show up in lists and RSS */
export async function getListedPosts() {
  return (await getAllPosts()).filter((p) => !p.data.unlisted);
}

export function readingTime(body = "") {
  const words = body.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

export function formatDate(d: Date, style: "short" | "long" = "short") {
  if (style === "long") {
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }
  return d.toISOString().slice(0, 10);
}
