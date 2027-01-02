// Run after the static build, with Playwright and a local server as in san-cayetano-web.yml.
const { webkit } = require("playwright");
const assert = require("node:assert/strict");

async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: width === 320 ? 640 : 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: width === 320 ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(30000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const tap = (name) => button(name).tap();
  const fits = async () => {
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    assert.ok(overflow <= 1, "Unexpected horizontal overflow of " + overflow + " pixels");
    const tabs = page.locator(".menu-tabs");
    if (await tabs.count()) {
      assert.ok(await tabs.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        "A menu category is clipped");
    }
  };
  const search = page.getByRole("searchbox");
  const checkSearchLayout = async () => {
    const field = page.locator(".menu-search-field");
    const box = await field.boundingBox();
    const tabs = await page.locator(".menu-tabs").boundingBox();
    const header = await page.locator(".site-head").boundingBox();
    assert.ok(box.y >= header.y + header.height, "Header covers search");
    assert.ok(box.x >= 0 && box.x + box.width <= width, "Search outside viewport");
    assert.ok(tabs.y - box.y - box.height >= 8, "Filters too close to search");
    assert.ok(await field.evaluate((el) => {
      const { left, width, bottom } = el.getBoundingClientRect();
      return document.elementFromPoint(left + width / 2, bottom - 1) === el;
    }), "Search border is obscured");
    assert.ok(await search.evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 16));
    await fits();
  };
  try {
    await page.goto("http://127.0.0.1:4173/es/menu/");
    await page.locator("[data-salon]").waitFor();
    assert.ok(await page.getByText("Espresso simple", { exact: true }).isVisible());
    assert.match(await page.locator("[data-salon] .price").first().innerText(), /\$[\d.]+/);
    await fits();
    assert.equal(await page.locator('[data-salon] a[rel="me"]:visible').count(), 2);
    await search.fill("budin");
    await page.getByText("Porción de budín", { exact: true }).waitFor();
    await search.clear();
    await page.getByRole("link", { name: "English", exact: true }).tap();
    await page.getByRole("link", { name: "Photo menu", exact: true }).tap();
    await page.locator("#open-medialunas").waitFor();
    const firstItems = () => page.locator(".item-trigger").evaluateAll(nodes => nodes.slice(0, 4).map(n => n.id));
    const opening = ["open-medialunas", "open-capuccino", "open-pasta-frola", "open-chipa"];
    assert.deepEqual(await firstItems(), opening);
    assert.equal(await page.locator(".reference-mark").count(), 0);
    await tap("Compact list");
    await button("Grid view").waitFor();
    assert.deepEqual(await firstItems(), opening);
    await page.locator(".menu-line #open-chipa").tap();
    await page.locator("#detail-chipa").waitFor();
    assert.match(page.url(), /layout=list/);
    await fits();
    await tap("Back to list");
    await page.locator("#detail-chipa").waitFor({ state: "detached" });
    await tap("Grid view");
    await button("Compact list").waitFor();
    await fits();
    await tap("Save Medialunas");
    await button("Saved 1").waitFor();
    await fits();
    await page.locator("#open-alfajor-chico").tap();
    await tap("Chocolate");
    await tap("Save Alfajor chico Chocolate");
    await button("Saved 2").waitFor();
    await tap("White coating");
    await tap("Save Alfajor chico White coating");
    await tap("Saved 3");
    await tap("One more Medialunas");
    await page.getByRole("combobox", { name: /Choose option for Medialunas/ }).selectOption("salada");
    await tap("Take away");
    await fits();
    await tap("Show in Spanish");
    const ticket = page.locator(".counter-note");
    await ticket.waitFor();
    assert.equal(await ticket.getAttribute("lang"), "es");
    assert.match(await ticket.innerText(), /Para llevar/);
    assert.match(await ticket.innerText(), /Salada/);
    assert.match(await ticket.innerText(), /2 ×/);
    assert.match(await ticket.innerText(), /Baño blanco/);
    assert.match(await ticket.innerText(), /Chocolate/);
    await fits();
    await page.goBack();
    await tap("Back to menu");
    await button("Remove Alfajor chico White coating").waitFor();
    await page.getByRole("link", { name: "Español", exact: true }).tap();
    await button("Quitar Alfajor chico Baño blanco").waitFor();
    await page.waitForURL(/\/es\/catalogo\//, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    await page.reload({ waitUntil: "domcontentloaded" });
    await button("Quitar Alfajor chico Baño blanco").waitFor();
    await tap("Guardados 3");
    await tap("Mostrar en el mostrador");
    await ticket.waitFor();
    assert.match(await ticket.innerText(), /2 ×/);
    assert.match(await ticket.innerText(), /Para llevar/);
    await tap("Editar lista");
    await tap("Quitar Alfajor chico Chocolate");
    await tap("Volver al menú");
    await button("Guardados 2").waitFor();
    await tap("Volver a la lista");
    await page.locator("#detail-alfajor-chico").waitFor({ state: "detached" });
    await tap("Buscar");
    await search.waitFor();
    await checkSearchLayout();
    await page.evaluate(() => window.scrollTo(0, 320));
    await page.waitForFunction(() => window.scrollY > 250);
    await checkSearchLayout();
    await search.fill("empanadas jyq");
    await page.locator("#open-empanada-jyq").waitFor();
    await checkSearchLayout();
    await search.press("Enter");
    assert.ok(await search.evaluate((el) => document.activeElement !== el));
    await tap("Borrar texto");
    assert.equal(await search.inputValue(), "");
    await page.locator("#open-medialunas").waitFor();
    await tap("Dulce");
    await checkSearchLayout();
    await search.fill("lomito");
    await tap("Ver resultados (1)");
    await page.locator("#open-lomito").waitFor();
    assert.equal(await search.inputValue(), "lomito");
    await tap("Borrar texto");
    await tap("Dulce");
    await tap("Cancelar");
    await button("Buscar").waitFor();
    assert.equal(await button("Dulce").getAttribute("aria-pressed"), "true");
    await tap("Salado");
    const chipa = page.locator("#open-chipa");
    const preview = chipa.locator("img");
    await preview.waitFor();
    assert.equal(await preview.getAttribute("src"), "/menu/thumbs/chipa.webp");
    await chipa.tap();
    const original = page.locator("#detail-chipa img");
    await original.waitFor();
    await original.evaluate((img) => img.decode());
    assert.equal(await original.getAttribute("src"), "/menu/chipa.webp");
    assert.equal(await original.evaluate((img) => img.naturalWidth), 1440);
    await fits();
    await tap("Volver a la lista");
    await page.locator("#detail-chipa").waitFor({ state: "detached" });
    assert.equal(await button("Salado").getAttribute("aria-pressed"), "true");
    await tap("Dulce");
    await page.locator("#open-tarta-dulce-de-leche").tap();
    const tart = page.locator("#detail-tarta-dulce-de-leche");
    await tart.waitFor();
    assert.match(await tart.innerText(), /En la foto · Chocolate blanco/);
    await fits();
    await tap("Guardar Tarta de dulce de leche Chocolate blanco");
    await tap("Guardados 3");
    const topping = page.getByRole("combobox", { name: /Elegir opción para Tarta de dulce de leche/ });
    await topping.waitFor();
    const savedPhoto = page.locator('.saved-lines img[src$="/dulce-blanco.webp"]');
    await savedPhoto.waitFor();
    await topping.selectOption("dulce-negro");
    await savedPhoto.waitFor({ state: "detached" });
    await tap("Mostrar en el mostrador");
    await ticket.waitFor();
    assert.match(await ticket.innerText(), /Chocolate negro/);
    await fits();
    await page.goto("http://127.0.0.1:4173/es/");
    await fits();
    await tap("Navegación");
    await page.locator('#navigation a[href$="#review"]').waitFor();
    await button("Navegación").press("Escape");
    await page.locator("#navigation").waitFor({ state: "hidden" });
    for (const name of ["Instagram", "Facebook"]) {
      const account = page.locator("footer").getByRole("link", { name: new RegExp(name) });
      assert.ok(await account.isVisible(), name + " link is hidden on mobile");
      assert.ok((await account.boundingBox()).height >= 44, name + " link is too small");
    }
    await page.locator('#visit a[href*="/maps/dir/"]').waitFor();
    await page.locator('#visit a[href*="/maps/search/"]').waitFor();
    await page.locator(".lunch-link").tap();
    await page.locator("#open-pizza-muzzarella").waitFor();
    assert.equal(await button("Almuerzo").getAttribute("aria-pressed"), "true");
    await fits();
    await page.locator("#open-hamburguesa-doble").tap();
    const burger = page.locator("#detail-hamburguesa-doble");
    await burger.locator("img").evaluate(img => img.decode());
    assert.doesNotMatch(await burger.innerText(), /generada con IA/);
    assert.equal(await page.locator(".reference-mark, .reference-caption").count(), 0);
    await fits();
    await tap("Volver a la lista");
    await page.goto("http://127.0.0.1:4173/en/menu/?category=coffee");
    await page.locator("#open-latte-saborizado").tap();
    const latte = page.locator("#detail-latte-saborizado");
    await latte.waitFor();
    assert.doesNotMatch(await latte.innerText(), /AI-generated/);
    assert.equal(await page.locator(".reference-mark, .reference-caption").count(), 0);
    await latte.getByRole("button", { name: "Save Latte saborizado", exact: true }).tap();
    await tap("Saved 4");
    await page.getByRole("combobox", { name: /Choose option for Latte saborizado/ }).selectOption("vainilla");
    await tap("Show in Spanish");
    await ticket.waitFor();
    assert.match(await ticket.innerText(), /Vainilla/);
    await fits();
    const missing = await page.goto("http://127.0.0.1:4173/404.html");
    assert.ok(missing.ok());
    await page.getByRole("link", { name: "View menu" }).tap();
    await page.locator("#open-medialunas").waitFor();
    await fits();
    assert.deepEqual(errors, []);
    console.log("Mobile smoke passed in WebKit at " + width + "px");
  } catch (error) {
    console.error("At", page.url(), "with page errors", errors);
    console.error((await page.locator("body").innerText({ timeout: 2000 }).catch(() => "")).slice(0, 450));
    throw error;
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await webkit.launch();
  try {
    for (const width of [390, 320]) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
