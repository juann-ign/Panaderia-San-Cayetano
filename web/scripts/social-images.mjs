import { mkdir } from "node:fs/promises";
import sharp from "sharp";

// Render locally at build time. Sharing a link never requires a screenshot service.
const paper = "#f6efe4";
const dest = "public/social";
await mkdir(dest, { recursive: true });
const mark = sharp("public/estampa.webp");
await mark.clone().resize(512, 512, { fit: "contain", background: paper, withoutEnlargement: true })
  .flatten({ background: paper }).png({ palette: true }).toFile(dest + "/logo.png");
const stamp = await mark.resize(170, 222, { fit: "contain", background: paper }).png().toBuffer();
const photos = {
  home: "gallery/front",
  menu: "gallery/breakfast",
  catalogo: "menu/frola",
};
for (const [section, src] of Object.entries(photos)) {
  const source = sharp("public/" + src + ".webp");
  // Keep the sign and entrance together when cropping the wide storefront.
  if (section === "home") {
    const { width, height } = await source.metadata();
    source.extract({ top: 0, left: Math.round(width * 0.375), width: Math.round(width * 0.44), height });
  }
  const photo = await source.resize(600, 630).png().toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: paper } })
    .composite([
      { input: photo, left: 600, top: 0 },
      { input: stamp, left: 215, top: 54 },
      { input: "scripts/signature.svg", left: 0, top: 0 },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(dest + "/" + section + ".jpg");
}
