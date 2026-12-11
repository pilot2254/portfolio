// Code block file names. Both of these work:
//   ```cpp:main.cpp            (old site syntax)
//   ```cpp title="main.cpp"
import { visit } from "unist-util-visit";

/** remark: split `lang:file` into lang + meta, so Shiki still highlights it */
export function remarkCodeTitles() {
  return (tree) => {
    visit(tree, "code", (node) => {
      const m = node.lang?.match(/^([^:]+):(.+)$/);
      if (!m) return;
      node.lang = m[1];
      node.meta = `title="${m[2].replace(/"/g, "")}" ${node.meta ?? ""}`.trim();
    });
  };
}

/** shiki: copy the title from the meta string onto <pre data-title> */
export const shikiTitle = {
  name: "code-title",
  pre(node) {
    const raw = this.options.meta?.__raw ?? "";
    const m = raw.match(/title="([^"]+)"/);
    if (m) node.properties["data-title"] = m[1];
  },
};
