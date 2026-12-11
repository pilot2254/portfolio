// Gives h2–h4 an id and appends an empty link to it. The "#" is drawn with CSS,
// so the heading text (and Astro's heading list for the table of contents) stays clean.
import { visit } from "unist-util-visit";
import { toString } from "hast-util-to-string";
import Slugger from "github-slugger";

export function rehypeHeadingAnchors() {
  return (tree) => {
    const slugger = new Slugger();
    visit(tree, "element", (node) => {
      if (!/^h[2-4]$/.test(node.tagName)) return;
      node.properties ||= {};
      if (typeof node.properties.id !== "string") node.properties.id = slugger.slug(toString(node));
      node.children.push({
        type: "element",
        tagName: "a",
        properties: { className: ["anchor"], href: `#${node.properties.id}`, ariaLabel: "Link to this section" },
        children: [],
      });
    });
  };
}
