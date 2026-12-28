import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import products from "../lib/menu.json" with { type: "json" };
import { categories } from "../lib/site.ts";
test("Identificadores de productos únicos", () =>
  assert.equal(new Set(products.map((p) => p.id)).size, products.length));
for (const p of products)
  test(p.id, () => {
    assert.match(p.id, /^[a-z0-9-]+$/);
    assert.ok(p.name.trim() && p.en.trim() && p.es.trim() && p.ask.trim());
    assert.ok(Object.hasOwn(categories, p.category));
    assert.ok(!("price" in p));
    for (const photo of p.photos)
      assert.ok(existsSync("public/menu/" + photo + ".webp"), photo);
  });
