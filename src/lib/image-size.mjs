// Real pixel size of an image in public/, so the page can reserve its space before it loads.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { imageMetadata } from "astro/assets/utils";

/** @param {string} src path under public/, e.g. "/images/dagoose/1.png" */
export async function imageSize(src) {
  const { width, height } = await imageMetadata(await readFile(join(process.cwd(), "public", decodeURI(src))), src);
  return { width, height };
}
