import type { APIRoute } from "astro";
import { getAllPosts, formatDate } from "../../lib/posts";
import { renderOg } from "../../lib/og";

export async function getStaticPaths() {
  const posts = await getAllPosts();
  return [
    { params: { slug: "default" }, props: { title: "Michal Flaška", kicker: "game dev · reverse engineering · malware" } },
    ...posts.map((p) => ({
      params: { slug: p.id },
      props: { title: p.data.title, kicker: `blog · ${formatDate(p.data.date, "long")}` },
    })),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg(props as { title: string; kicker: string });
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
