import type { APIRoute } from "astro";
import { getAllPosts, formatDate } from "../../lib/posts";
import { renderOg } from "../../lib/og";
import { projects } from "../../data/projects";

export async function getStaticPaths() {
  const posts = await getAllPosts();
  return [
    { params: { slug: "default" }, props: { title: "Game developer and reverse engineer", kicker: "michal-flaska.cc" } },
    ...posts.map((p) => ({
      params: { slug: p.id },
      props: { title: p.data.title, kicker: `michal-flaska.cc/blog, ${formatDate(p.data.date, "long")}` },
    })),
    ...projects
      .filter((p) => p.slug)
      .map((p) => ({ params: { slug: `project-${p.slug}` }, props: { title: p.title, kicker: "michal-flaska.cc/projects" } })),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg(props as { title: string; kicker: string });
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
