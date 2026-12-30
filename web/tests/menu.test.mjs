import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import products from "../lib/menu.json" with { type: "json" };
import { categoryMenu, featuredMenu } from "../lib/menu-order.ts";
import { categories } from "../lib/site.ts";
import { choicesFor, matches, productFor } from "../lib/selection.ts";
test("cafetería, almuerzo y mostrador tienen imágenes y se buscan en ambos idiomas", () => {
  for (const product of products) assert.ok(product.photos.length, product.id);
  for (const [id, query] of [
    ["americano", "cafe caliente"], ["americano-frio", "iced coffee"],
    ["latte-saborizado", "dulce de leche"], ["cafe-para-llevar", "take away"],
    ["empanada-pollo", "chicken empanadas"], ["sandwich-milanesa", "mila"],
    ["hamburguesa-doble", "double burger"], ["tostadas", "jam butter"],
    ["trufa", "truffle"], ["tarta-ricota", "ricotta"], ["chipa", "chipá"],
    ["pasta-frola", "pasta frola"], ["pan-dulce", "fiestas"],
  ]) assert.ok(matches(productFor(id), query), id);
  assert.deepEqual(choicesFor("latte-saborizado"), ["vainilla", "dulce-de-leche"]);
  assert.equal(productFor("americano-frio").category, "cold");
  assert.equal(productFor("croissant-xl"), undefined);
  assert.ok(!products.some(p => /waffle/i.test(p.name)));
});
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

test("la selección de Todo y los filtros conservan cada producto una sola vez", () => {
  const ids = list => list.map(p => p.id);
  for (const menu of [categoryMenu, featuredMenu]) {
    assert.deepEqual(ids(menu).sort(), ids(products).sort());
  }
  assert.deepEqual(ids(featuredMenu.slice(0, 6)), [
    "medialunas", "capuccino", "pasta-frola", "chipa", "canoncitos", "alfajor-chico",
  ]);
  assert.deepEqual(new Set(featuredMenu.slice(0, 12).map(p => p.category)), new Set(Object.keys(categories)));
  const section = category => ids(categoryMenu.filter(p => p.category === category));
  assert.deepEqual(section("sweet").slice(0, 2), ["medialunas", "facturas"]);
  assert.deepEqual(section("bread").slice(0, 2), ["chipa", "empanada-carne"]);
  assert.deepEqual(section("coffee").slice(0, 2), ["capuccino", "cortado"]);
  assert.deepEqual(section("lunch").slice(-2), ["ensalada", "papas-fritas"]);
});
