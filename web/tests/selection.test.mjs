import test from "node:test";
import assert from "node:assert/strict";
import products from "../lib/menu.json" with { type: "json" };
import {
  canCount, changeLine, choiceLabel, choicesFor, makeLine, matches,
  photoFor, photoOption, productFor, restoreSelection, toggleLine,
} from "../lib/selection.ts";
import { menuState, menuQuery } from "../lib/menu-route.ts";

test("legacy bookmarks keep order and skip unknown products and duplicates", () => {
  const list = restoreSelection(["cortado", "missing", "medialunas", "cortado"]);
  assert.deepEqual(list.lines, [makeLine("cortado"), makeLine("medialunas")]);
  assert.equal(list.service, "");
});

test("invalid stored values do not enter the counter list", () => {
  assert.deepEqual(restoreSelection(null), { lines: [], service: "" });
  assert.deepEqual(restoreSelection({ lines: [false, null, {}, { id: "constructor" }], service: "away" }),
    { lines: [], service: "" });
  assert.deepEqual(restoreSelection({ lines: [{ id: "cortado", option: "frutas", quantity: "4" }], service: "bad" }),
    { lines: [makeLine("cortado")], service: "" });
});

test("only countable items get a stepper, bounded from 1 to 99", () => {
  for (const id of ["chipa", "galletas", "bizcochos", "pizzetas", "agua-mate"]) {
    assert.equal(canCount(id), false);
    assert.equal(makeLine(id, "", 4).quantity, 1);
  }
  assert.equal(makeLine("cortado", "", -1).quantity, 1);
  assert.equal(makeLine("cortado", "", 100).quantity, 99);
});

test("an explicit flavour keeps the quantity from the original bookmark", () => {
  const generic = makeLine("alfajor-chico", "", 3);
  const list = toggleLine({ lines: [generic], service: "here" }, makeLine("alfajor-chico", "chocolate"));
  assert.deepEqual(list.lines, [makeLine("alfajor-chico", "chocolate", 3)]);
  assert.equal(list.service, "here");
});

test("two flavours remain independent when editing, reloading and removing", () => {
  const white = makeLine("alfajor-chico", "blanco");
  const dark = makeLine("alfajor-chico", "chocolate", 2);
  let list = toggleLine({ lines: [white], service: "away" }, dark);
  list = restoreSelection(JSON.parse(JSON.stringify(list)));
  assert.deepEqual(list, { lines: [white, dark], service: "away" });
  assert.deepEqual(changeLine(list, white, dark), list);
  assert.deepEqual(toggleLine(list, white), { lines: [dark], service: "away" });
  assert.deepEqual(changeLine(toggleLine(list, white), dark), { lines: [], service: "" });
});

test("a fruit alfajor does not display the cornstarch photo", () => {
  const product = productFor("alfajor-chico");
  assert.equal(photoFor(product, "blanco"), "blanco");
  assert.equal(photoFor(product, "frutas"), undefined);
  const cortado = productFor("cortado");
  assert.equal(photoFor(cortado, ""), cortado.photos[0]);
  assert.equal(photoFor({ ...cortado, photos: [] }, ""), undefined);
});

test("the nut tart is not shown when another tart filling is selected", () => {
  const tarts = productFor("tartas");
  assert.equal(photoFor(tarts, ""), "secos");
  assert.equal(photoFor(tarts, "secos"), "secos");
  assert.equal(photoFor(tarts, "chocolate"), undefined);
  assert.equal(photoFor(tarts, "coco"), undefined);
});

test("the large alfajor photo selects maicena without borrowing the small photo", () => {
  const p = productFor("alfajor-grande");
  assert.equal(photoOption(p.id, p.photos[0]), "maicena");
  assert.equal(photoFor(p, "maicena"), "alfajor-grande-maicena");
  assert.equal(photoFor(p, "chocolate"), undefined);
  assert.equal(photoFor(productFor("alfajor-chico"), "maicena"), "maicena");
});

test("the white chocolate tart photo belongs only to that topping", () => {
  const p = productFor("tarta-dulce-de-leche");
  assert.ok(matches(p, "dark chocolate"));
  assert.equal(photoFor(p, "dulce-blanco"), "dulce-blanco");
  assert.equal(photoFor(p, "dulce-negro"), undefined);
  assert.equal(photoOption(p.id, p.photos[0]), "dulce-blanco");
  assert.ok(!productFor("lemon-pie").photos.includes("dulce-blanco"));
});

test("choice labels work in both languages and juices have one format", () => {
  for (const p of products) {
    for (const option of choicesFor(p.id)) {
      assert.ok(choiceLabel(option, "es"));
      assert.ok(choiceLabel(option, "en"));
    }
  }
  for (const id of ["naranja", "manzana", "multifrutal"]) {
    assert.deepEqual(choicesFor(id).map((key) => choiceLabel(key, "en")), ["1 L"]);
    assert.equal(makeLine(id).option, "grande");
  }
  assert.deepEqual(choicesFor("pasta-frola"), ["membrillo", "batata"]);
});

test("discontinued items and sizes are removed without converting them to a new order", () => {
  const keep = makeLine("naranja", "grande", 2);
  const old = [{id: "naranja", option: "chico", quantity: 5}, {id: "croissant-xl"}, keep];
  assert.deepEqual(restoreSelection(old).lines, [keep]);
});

test("sweet and savoury medialunas coexist after changing a quantity", () => {
  const sweet = makeLine("medialunas", "dulce");
  const savoury = makeLine("medialunas", "salada");
  const next = changeLine({ lines: [sweet, savoury], service: "here" }, sweet, { ...sweet, quantity: 2 });
  assert.deepEqual(next.lines.map((l) => [l.option, l.quantity]), [["dulce", 2], ["salada", 1]]);
});

test("search accepts accents, English names, reordered words and local abbreviations", () => {
  for (const [id, query] of [
    ["medialunas", "croissant"], ["cortado", "coffee"], ["cafe-simple", "CAFE"],
    ["empanada-jyq", "jyq empanadas"], ["alfajor-chico", "alfajores baño blanco"],
    ["pasta-frola", "   pastafrola  "], ["chipa", "CHIPA"],
  ]) assert.ok(matches(productFor(id), query), query);
  assert.equal(matches(productFor("cortado"), "empanada"), false);
});

test("unknown categories, products and views have safe fallbacks", () => {
  assert.deepEqual(menuState(new URLSearchParams("item=x&category=toString&view=test&photo=x")),
    { item: "", category: "all", view: "menu", photo: "" });
  assert.equal(menuState(new URLSearchParams("item=cortado&category=cold")).category, "coffee");
  assert.equal(menuState(new URLSearchParams("item=cortado&photo=chocolate")).photo, "");
});

test("language links preserve the open product, category, photo and screen only", () => {
  for (const view of ["menu", "saved", "counter"]) {
    const route = { category: "all", item: "alfajor-chico", photo: "blanco", view };
    const url = menuQuery({ ...route, lines: [makeLine("medialunas")], service: "away" });
    assert.deepEqual(menuState(new URLSearchParams(url)), route);
    assert.equal(url.includes("medialunas"), false);
    assert.equal(url.includes("away"), false);
  }
});
