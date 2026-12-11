// Post images load only when scrolled near, without blocking the page.
import { visit } from "unist-util-visit";

export function rehypeLazyImages() {
  return (tree) => {
    visit(tree, "element", (node) => {
      if (node.tagName !== "img") return;
      node.properties.loading ??= "lazy";
      node.properties.decoding ??= "async";
    });
  };
}
