// Post images load only when scrolled near, without blocking the page. Images in public/
// also get their width and height, so the text doesn't jump when they load.
import { visit } from "unist-util-visit";
import { imageSize } from "./image-size.mjs";

export function rehypeLazyImages() {
  return async (tree) => {
    const local = [];
    visit(tree, "element", (node) => {
      if (node.tagName !== "img") return;
      node.properties.loading ??= "lazy";
      node.properties.decoding ??= "async";
      const { src, width, height } = node.properties;
      if (/^\/(?!\/)/.test(String(src ?? "")) && width == null && height == null) local.push(node);
    });
    await Promise.all(local.map(async (node) => Object.assign(node.properties, await imageSize(node.properties.src))));
  };
}
