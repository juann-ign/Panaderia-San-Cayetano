import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { galleries } from "../lib/galleries.ts";
import { languages } from "../lib/site.ts";

for (const [kind, photos] of Object.entries(galleries)) {
  test(`Fotos de ${kind} disponibles y sin repetir`, () => {
    assert.ok(photos.length);
    assert.equal(new Set(photos.map((p) => p.src)).size, photos.length);
    for (const { src } of photos) {
      assert.match(src, /^\/[a-z0-9/-]+\.webp$/);
      assert.ok(existsSync("public" + src), src);
    }
  });
  for (const lang of languages) {
    test(`Textos accesibles de ${kind} en ${lang}`, () => {
      for (const { alt, caption, src } of photos) {
        assert.ok(alt[lang].trim(), src);
        if (kind === "story") assert.ok(caption?.[lang].trim(), src);
      }
    });
  }
}
