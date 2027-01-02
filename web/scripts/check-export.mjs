import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, sep } from "node:path";
import sharp from "sharp";
import groups from "../lib/salon.json" with { type: "json" };
import { pageUrls, sections } from "../lib/publication.ts";
import { bakery, languages } from "../lib/site.ts";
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
  assert.equal((await read("_redirects")).trim(), `/ ${origin ?? ""}/es/ 301`);
  assert.ok((await read("index.html")).includes("url=/es/"));
  if (origin) assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
  else assert.ok(robots.includes("Disallow: /"));
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, origin ? sections.length * languages.length : 0);
  for (const lang of languages) {
    assert.ok((await read("404.html")).includes('href="/' + lang + '/catalogo/"'));
    for (const section of sections) {
      const path = lang + (section === "home" ? "/" : "/" + section + "/");
      const html = await read(path + "index.html");
      assert.ok(html.includes('<html lang="' + lang + '"'));
      assert.equal(html.includes('name="robots" content="noindex'), !origin);
      for (const account of [bakery.instagram, bakery.facebook]) {
        assert.ok(html.includes('href="' + account + '"'), path + " social link");
      }
      if (origin) {
        const image = "social/" + section + ".jpg";
        const meta = await sharp(join(dir, image)).metadata();
        assert.deepEqual([meta.width, meta.height, meta.format], [1200, 630, "jpeg"]);
        assert.ok(html.includes('property="og:image" content="' + origin + '/' + image + '"'));
        assert.ok(html.includes('name="twitter:image" content="' + origin + '/' + image + '"'));
        const blocks = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)]
          .map(match => JSON.parse(match[1]));
        if (section === "home") {
          assert.ok(files.has("social/logo.png"));
          assert.deepEqual(blocks[0].sameAs, [bakery.instagram, bakery.facebook]);
          assert.equal(blocks[1]["@type"], "WebSite");
        }
        if (section === "menu") {
          const items = blocks[0].hasMenuSection.flatMap(group => group.hasMenuItem);
          assert.deepEqual(items.map(item => (item.offers ?? []).map(o => o.price)),
            groups.flatMap(group => group.items.map(item => item.prices)));
        }
        const url = pageUrls(origin, section, true)[lang];
        assert.ok(html.includes('rel="canonical" href="' + url + '"'), url);
        assert.ok(sitemap.includes("<loc>" + url + "</loc>"), url);
      }
      for (const [, link] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
        const target = decodeURIComponent(link.split(/[?#]/)[0].slice(1));
        const entry = !target || target.endsWith("/") ? target + "index.html" : target;
        assert.ok(files.has(entry), path + " → " + link);
      }
      if (section !== "menu") continue;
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
