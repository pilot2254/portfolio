import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const fontDir = (pkg: string) => join(process.cwd(), "node_modules/@fontsource", pkg, "files");
const load = (pkg: string, file: string) => readFileSync(join(fontDir(pkg), file));

const fonts = [
  { name: "Geist", data: load("geist", "geist-latin-600-normal.woff"), weight: 600 as const },
  { name: "GeistExt", data: load("geist", "geist-latin-ext-600-normal.woff"), weight: 600 as const },
  { name: "Geist", data: load("geist", "geist-latin-400-normal.woff"), weight: 400 as const },
  { name: "GeistExt", data: load("geist", "geist-latin-ext-400-normal.woff"), weight: 400 as const },
];

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

export async function renderOg({ title, kicker }: { title: string; kicker: string }) {
  const size = title.length > 60 ? 60 : title.length > 35 ? 72 : 84;
  const tree = h(
    "div",
    {
      width: "100%",
      height: "100%",
      boxSizing: "border-box", // keep the padding inside 1200×630, otherwise the right and bottom get cut off
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "72px 80px",
      background: "#0f0f0f",
      color: "#fafafa",
      fontFamily: "Geist, GeistExt",
    },
    [
      h("div", { display: "flex", fontSize: 30, fontWeight: 600, color: "#a3a3a3" }, "Michal Flaška"),
      h(
        "div",
        { display: "flex", fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.02em" },
        title,
      ),
      h("div", { display: "flex", fontSize: 28, color: "#737373" }, kicker),
    ],
  );

  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return new Resvg(svg).render().asPng();
}
