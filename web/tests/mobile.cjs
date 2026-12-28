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
    await page.goto("http://127.0.0.1:4173/en/menu/");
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
    await tap("Take away");
    await fits();
    await tap("Show in Spanish");
    const ticket = page.locator(".counter-note");
    await ticket.waitFor();
    assert.equal(await ticket.getAttribute("lang"), "es");
    assert.match(await ticket.innerText(), /Para llevar/);
    assert.match(await ticket.innerText(), /2 ×/);
    assert.match(await ticket.innerText(), /Baño blanco/);
    assert.match(await ticket.innerText(), /Chocolate/);
    await fits();
    await page.goBack();
    await tap("Back to menu");
    await button("Remove Alfajor chico White coating").waitFor();
    await page.getByRole("link", { name: "Español", exact: true }).tap();
    await button("Quitar Alfajor chico Baño blanco").waitFor();
    await page.waitForURL(/\/es\/menu\//, { waitUntil: "domcontentloaded" });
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
    await tap("Cancelar");
    await button("Buscar").waitFor();
    assert.equal(await button("Dulce").getAttribute("aria-pressed"), "true");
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
