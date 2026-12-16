// Videos use the image syntax:
//   ![what it shows](/images/blog/my-post/demo.mp4)          -> video player
//   ![what it shows](/images/blog/my-post/demo.mp4 "loop")   -> silent looping clip, like a GIF
// The browser's own controls are the fallback until VideoPlayer.astro takes over.
import { visit } from "unist-util-visit";

const VIDEO = /\.(mp4|m4v|webm|mov)(?:[?#].*)?$/i;

export function rehypeVideos() {
  return (tree) => {
    visit(tree, "element", (node) => {
      if (node.tagName !== "img") return;
      const { src, alt, title } = node.properties;
      if (!VIDEO.test(String(src ?? ""))) return;

      const loop = /^loop$/i.test(String(title ?? "").trim());
      node.tagName = "video";
      node.children = [];
      node.properties = {
        src,
        ariaLabel: alt || undefined,
        title: loop ? undefined : title,
        controls: true,
        playsInline: true,
        preload: "metadata",
        ...(loop && { loop: true, muted: true, dataLoop: "" }),
      };
    });
  };
}
