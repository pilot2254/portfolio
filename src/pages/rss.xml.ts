import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getListedPosts } from "../lib/posts";
import { site } from "../data/site";

export async function GET(context: APIContext) {
  const posts = await getListedPosts();
  return rss({
    title: `${site.name}'s blog`,
    description: "Reverse engineering, malware, game internals, C++ and Unreal Engine.",
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.description,
      link: `/blog/${p.id}/`,
      categories: p.data.tags,
    })),
  });
}
