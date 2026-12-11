import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const fontDir = (pkg: string) => join(process.cwd(), "node_modules/@fontsource", pkg, "files");
const load = (pkg: string, file: string) => readFileSync(join(fontDir(pkg), file));

const fonts = [
  { name: "Plex", data: load("ibm-plex-sans", "ibm-plex-sans-latin-600-normal.woff"), weight: 600 as const },
  { name: "Plex", data: load("ibm-plex-sans", "ibm-plex-sans-latin-ext-600-normal.woff"), weight: 600 as const },
  { name: "Mono", data: load("jetbrains-mono", "jetbrains-mono-latin-400-normal.woff"), weight: 400 as const },
  { name: "Mono", data: load("jetbrains-mono", "jetbrains-mono-latin-ext-400-normal.woff"), weight: 400 as const },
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
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "72px 80px",
      background: "#0d0d0c",
      color: "#e6e3dc",
      borderLeft: "12px solid #e9a23b",
    },
    [
      h("div", { display: "flex", fontFamily: "Mono", fontSize: 28, color: "#6e6a62" }, [
        h("span", { color: "#e9a23b" }, "~/"),
        h("span", {}, "michal-flaska.cc"),
      ]),
      h(
        "div",
        { display: "flex", fontFamily: "Plex", fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.02em" },
        title,
      ),
      h("div", { display: "flex", fontFamily: "Mono", fontSize: 26, color: "#a19d93" }, kicker),
    ],
  );

  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return new Resvg(svg).render().asPng();
}
