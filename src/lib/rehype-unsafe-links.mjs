// Links marked as unsafe in markdown:
//   [sample on MalwareBazaar](https://bazaar.abuse.ch/... "unsafe")
//   [C2 panel](https://evil.example "unsafe: live C2 server, don't run anything from it")
// They get a warning style and open only after a confirmation dialog.
import { visit } from "unist-util-visit";

export function rehypeUnsafeLinks() {
  return (tree) => {
    visit(tree, "element", (node) => {
      if (node.tagName !== "a") return;
      const title = String(node.properties?.title ?? "");
      const m = title.match(/^unsafe(?::\s*(.*))?$/i);
      if (!m) return;
      delete node.properties.title;
      node.properties.className = [...(node.properties.className ?? []), "unsafe-link"];
      node.properties.dataUnsafe = m[1] ?? "";
      node.properties.rel = ["nofollow", "noopener", "noreferrer"];
      node.properties.target = "_blank";
      node.properties.referrerPolicy = "no-referrer";
      node.properties.dataAstroPrefetch = "false";
    });
  };
}
