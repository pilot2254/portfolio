// Turns GitHub-style alerts into callout boxes:
//   > [!NOTE]
//   > text
import { visit } from "unist-util-visit";

const TYPES = { NOTE: "Note", TIP: "Tip", IMPORTANT: "Important", WARNING: "Warning", CAUTION: "Caution" };

export function remarkCallouts() {
  return (tree) => {
    visit(tree, "blockquote", (node) => {
      const first = node.children[0];
      if (!first || first.type !== "paragraph") return;
      const text = first.children[0];
      if (!text || text.type !== "text") return;
      const match = text.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\n?/);
      if (!match) return;

      const type = match[1];
      text.value = text.value.slice(match[0].length);
      if (!text.value) first.children.shift();
      if (first.children[0]?.type === "break") first.children.shift();
      if (first.children.length === 0) node.children.shift();

      node.data = { hName: "aside", hProperties: { className: ["callout", `callout-${type.toLowerCase()}`] } };
      node.children.unshift({
        type: "paragraph",
        data: { hProperties: { className: ["callout-title"] } },
        children: [{ type: "text", value: TYPES[type] }],
      });
    });
  };
}
