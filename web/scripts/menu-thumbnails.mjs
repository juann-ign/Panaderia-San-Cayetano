import { mkdir } from "node:fs/promises";
import products from "../lib/menu.json" with { type: "json" };

// In a static export there is no Next.js image server to resize the originals.
if (process.env.SC_STATIC_PREVIEW === "1") {
  const { default: sharp } = await import("sharp");
  const dir = "out/menu/thumbs";
  await mkdir(dir, { recursive: true });
  const photos = new Set(products.flatMap((p) => p.photos));
  for (const photo of photos) {
    await sharp(`public/menu/${photo}.webp`)
      .resize({ width: 720, withoutEnlargement: true })
      .webp({ quality: 81 })
      .toFile(`${dir}/${photo}.webp`);
  }
}
