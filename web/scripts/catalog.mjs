import products from "../lib/menu.json" with { type: "json" };
import { categories, isReference } from "../lib/site.ts";
import { choicesFor, choiceLabel, photoFor } from "../lib/selection.ts";

// Same IDs as saved selections. Neither the URL nor a translated name is a key.
const rows = products.flatMap((p) => {
  const options = choicesFor(p.id);
  return (options.length ? options : [""]).map((option) => {
    const photo = photoFor(p, option);
    return {
      codigo: option ? p.id + "/" + option : p.id,
      producto_id: p.id,
      variante_id: option,
      categoria_id: p.category,
      categoria: categories[p.category].es,
      producto: p.name,
      variante: choiceLabel(option, "es"),
      variante_en: choiceLabel(option, "en"),
      descripcion: p.es,
      descripcion_en: p.en,
      foto_web: photo ? "/menu/" + photo + ".webp" : "",
      origen_foto: !photo ? "" : isReference(photo) ? "referencia_ia" : "local",
    };
  });
});

const pending = products.filter((p) => !p.photos.length || isReference(p.photos[0]));
const missingOptions = rows.filter((r) => !r.foto_web && !pending.some((p) => p.id === r.producto_id));

if (process.argv.includes("--sesion")) {
  const { readFile } = await import("node:fs/promises");
  const template = await readFile(new URL("photos.html", import.meta.url), "utf8");
  const tasks = [
    ...pending.map((p) => ({ key: p.id, title: p.name, group: categories[p.category].es })),
    ...missingOptions.map((r) => ({ key: r.codigo, title: r.producto + " · " + r.variante, group: "Otras variedades" })),
  ];
  process.stdout.write(template.replace("/*TASKS*/[]", () => JSON.stringify(tasks).replaceAll("<", "\\u003c")));
} else if (process.argv.includes("--fotos")) {
  console.log(`Sin foto propia · ${pending.length} de ${products.length} productos`);
  for (const [key, category] of Object.entries(categories)) {
    const group = pending.filter((p) => p.category === key);
    if (!group.length) continue;
    console.log("\n" + category.es);
    for (const p of group) console.log(`[ ] ${p.name} (${p.id})`);
  }
  console.log("\nProductos con foto, pero sin imagen para estas variantes");
  for (const row of missingOptions) {
    console.log(`[ ] ${row.producto} · ${row.variante} (${row.codigo})`);
  }
} else {
  // UTF-8 with BOM for Excel on Spanish-language Windows.
  const quote = (value) => '"' + value.replaceAll('"', '""') + '"';
  const lines = [Object.keys(rows[0]).join(";"), ...rows.map((r) => Object.values(r).map(quote).join(";"))];
  process.stdout.write("\uFEFF" + lines.join("\r\n") + "\r\n");
}
