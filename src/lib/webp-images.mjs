// Runs at the end of `astro build`: makes a WebP copy of every image in dist/images and
// points the built pages at it. Nothing in public/ or src/ is touched, and the originals
// stay in dist too, so direct links to them keep working.
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const list = async (dir, ext) =>
  (await readdir(dir, { recursive: true })).map((f) => f.replaceAll("\\", "/")).filter((f) => ext.test(f));

/** whichever is smaller: lossless wins on screenshots of code, lossy on photos and game shots */
async function toWebp(png) {
  const [lossy, lossless] = await Promise.all([
    sharp(png).webp({ quality: 88 }).toBuffer(),
    sharp(png).webp({ lossless: true }).toBuffer(),
  ]);
  return lossless.length <= lossy.length ? lossless : lossy;
}

export function webpImages() {
  return {
    name: "webp-images",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const swaps = new Map();
        let before = 0;
        let after = 0;

        const images = await list(join(dist, "images"), /\.(png|jpe?g)$/i);
        await Promise.all(
          images.map(async (file) => {
            const original = await readFile(join(dist, "images", file));
            const webp = await toWebp(original);
            if (webp.length >= original.length) return;
            await writeFile(join(dist, "images", `${file}.webp`), webp);
            swaps.set(`/images/${file}`, `/images/${file}.webp`);
            before += original.length;
            after += webp.length;
          }),
        );

        for (const page of await list(dist, /\.html$/)) {
          const html = await readFile(join(dist, page), "utf8");
          const out = html.replace(/\b(src|href)="(\/images\/[^"]+)"/g, (all, attr, url) => {
            const webp = swaps.get(decodeURI(url));
            return webp ? `${attr}="${encodeURI(webp)}"` : all;
          });
          if (out !== html) await writeFile(join(dist, page), out);
        }
        logger.info(`${swaps.size} images, ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
      },
    },
  };
}
