import { copyFile, mkdir, writeFile } from "node:fs/promises";
import products from "../lib/menu.json" with { type: "json" };
import { isReference } from "../lib/site.ts";

// In a static export there is no Next.js image server to resize the originals.
if (process.env.SC_STATIC_PREVIEW === "1") {
  const { default: sharp } = await import("sharp");
  await copyFile("scripts/not-found.html", "out/404.html");
  await copyFile("scripts/not-found.html", "out/404/index.html");
  await writeFile("out/index.html", `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,follow"><title>San Cayetano</title>
<meta http-equiv="refresh" content="0; url=/en/"></head>
<body><a href="/en/">English</a> · <a lang="es" href="/es/">Español</a></body></html>\n`);
  const dir = "out/menu/thumbs";
  await mkdir(dir, { recursive: true });
  const photos = new Set(products.flatMap((p) => p.photos));
  for (const photo of photos) {
    await sharp(`public/menu/${photo}.webp`)
      .resize({ width: isReference(photo) ? 432 : 720, withoutEnlargement: true })
      .webp({ quality: 81 })
      .toFile(`${dir}/${photo}.webp`);
  }
}
