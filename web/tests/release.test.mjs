import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import products from "../lib/menu.json" with { type: "json" };
import { bakery, isReference } from "../lib/site.ts";
import { publicOrigin, pageUrls } from "../lib/publication.ts";
import { choicesFor, matches, productFor } from "../lib/selection.ts";
import { menuState, menuQuery } from "../lib/menu-route.ts";

test("preview has no public origin and public alternates keep the menu route", () => {
  assert.equal(publicOrigin(), null);
  assert.equal(publicOrigin(" "), null);
  for (const value of ["https://localhost", "http://example.org", "https://example.org/menu", "https://example.org/?q=1"]) {
    assert.throws(() => publicOrigin(value));
  }
  const origin = publicOrigin("https://example.org/");
  assert.equal(pageUrls(origin, "home", false).es, "https://example.org/es");
  assert.deepEqual(pageUrls(origin, "menu", true), {
    en: "https://example.org/en/menu/", es: "https://example.org/es/menu/", "x-default": "https://example.org/es/menu/",
  });
});

test("directions, the Maps listing and reviews all point to the same bakery", () => {
  const id = new URL(bakery.review).searchParams.get("placeid");
  assert.ok(id);
  const route = new URL(bakery.directions);
  assert.equal(route.pathname, "/maps/dir/");
  assert.equal(route.searchParams.get("destination"), bakery.name + ", " + bakery.address);
  assert.equal(route.searchParams.get("destination_place_id"), id);
  assert.equal(new URL(bakery.maps).searchParams.get("query_place_id"), id);
});

test("compact lunch list survives sharing or switching languages", () => {
  const state = menuState(new URLSearchParams("layout=list&category=lunch&item=lomito"));
  assert.equal(state.category, "lunch");
  assert.equal(state.layout, "list");
  assert.equal(state.item, "lomito");
  assert.deepEqual(menuState(new URLSearchParams(menuQuery(state))), state);
  assert.equal(menuQuery(menuState(new URLSearchParams("layout=unknown"))), "");
});

test("lunch search accepts local shorthand, English and accented names", () => {
  for (const [id, query] of [["pancho", "hotdog"], ["lomito", "steak"], ["tarta-jyq", "tarta jyq"],
    ["papas-fritas", "chips"], ["tostado", "ham & cheese"], ["capuccino", "capuccino"]]) {
    assert.ok(matches(productFor(id), query), query);
  }
  assert.deepEqual(products.filter((p) => matches(p, "té")).map((p) => p.id), ["te"]);
});

test("catalog has one unique code per product or option and excludes prices", () => {
  const run = (...args) => execFileSync(process.execPath, ["scripts/catalog.mjs", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const [header, ...records] = run().trim().split("\r\n");
  assert.doesNotMatch(header, /precio|costo|stock/i);
  const codes = records.map((s) => s.split(";")[0].slice(1, -1));
  assert.equal(new Set(codes).size, records.length);
  assert.deepEqual(codes, products.flatMap((p) => choicesFor(p.id).length
    ? choicesFor(p.id).map((key) => p.id + "/" + key) : [p.id]));
  const report = run("--fotos");
  assert.match(header, /foto_web;origen_foto$/);
  for (const p of products) {
    assert.equal(report.includes("(" + p.id + ")"), !p.photos.length || isReference(p.photos[0]));
    if (isReference(p.photos[0])) {
      assert.equal(p.photos[0], "ref-" + p.id);
      assert.ok(records.some(line => line.includes('"/menu/' + p.photos[0] + '.webp";"referencia_ia"')));
    }
  }
});

test("private shooting list uses the current catalog and needs no remote scripts", () => {
  const html = execFileSync(process.execPath, ["scripts/catalog.mjs", "--sesion"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  assert.doesNotMatch(html, /TASKS|<script src/);
  const tasks = JSON.parse(html.match(/const tasks=(\[.*\]);/)[1]);
  assert.equal(new Set(tasks.map((t) => t.key)).size, tasks.length);
  for (const p of products) {
    assert.equal(tasks.some((t) => t.key === p.id), !p.photos.length || isReference(p.photos[0]));
  }
});
