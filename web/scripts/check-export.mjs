import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, sep } from "node:path";
import { pageUrls } from "../lib/publication.ts";
import { languages } from "../lib/site.ts";
import products from "../lib/menu.json" with { type: "json" };

// Validate the artifact itself, including assets copied by Next from public/.
export async function checkExport(dir, origin) {
  const files = new Set();
  let bytes = 0;
  for (const name of await readdir(dir, { recursive: true })) {
    const info = await stat(join(dir, name));
    if (!info.isFile()) continue;
    const key = name.split(sep).join("/");
    assert.doesNotMatch(key, /(^|\/)(fotos|\.env[^/]*|\.git|admin|gestion)(\/|$)|\.(csv|sql|php|zip|xlsx|heic|bak)$/i);
    assert.ok(info.size <= 25 * 1024 * 1024, "Archivo demasiado grande: " + key);
    bytes += info.size;
    files.add(key);
  }
  assert.ok(files.size <= 20000, "Demasiados archivos para Pages Free");
  const read = (name) => readFile(join(dir, name), "utf8");
  const robots = await read("robots.txt");
  const sitemap = await read("sitemap.xml");
  assert.equal((await read("_redirects")).trim(), "/ /en/ 302");
  assert.ok((await read("index.html")).includes("url=/en/"));
  if (origin) assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
  else assert.ok(robots.includes("Disallow: /"));
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, origin ? 4 : 0);
  for (const lang of languages) {
    assert.ok((await read("404.html")).includes('href="/' + lang + '/catalogo/"'));
    for (const menu of [false, true]) {
      const path = lang + (menu ? "/menu/" : "/");
      const html = await read(path + "index.html");
      assert.ok(html.includes('<html lang="' + lang + '"'));
      assert.equal(html.includes('name="robots" content="noindex'), !origin);
      if (origin) {
        const url = pageUrls(origin, menu, true)[lang];
        assert.ok(html.includes('rel="canonical" href="' + url + '"'), url);
        assert.ok(sitemap.includes("<loc>" + url + "</loc>"), url);
      }
      for (const [, link] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
        const target = decodeURIComponent(link.split(/[?#]/)[0].slice(1));
        const entry = !target || target.endsWith("/") ? target + "index.html" : target;
        assert.ok(files.has(entry), path + " → " + link);
      }
      if (!menu) continue;
      assert.ok(html.includes('data-salon'), "Falta la carta en " + path);
      assert.ok(html.includes('href="/' + lang + '/catalogo/"'));
      assert.ok(html.includes("writereview?placeid="));
      const catalog = await read(lang + "/catalogo/index.html");
      for (const product of products) {
        assert.ok(catalog.includes('id="open-' + product.id + '"'), product.id);
        for (const photo of product.photos) {
          assert.ok(files.has("menu/" + photo + ".webp"), photo);
          assert.ok(files.has("menu/thumbs/" + photo + ".webp"), photo);
        }
      }
    }
  }
  console.log(`Pages OK · ${files.size} archivos · ${(bytes / 1048576).toFixed(2)} MiB · ${products.length} productos`);
}
