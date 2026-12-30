import products from "./menu.json" with { type: "json" };

export type Product = (typeof products)[number];
export type Line = { id: string; option: string; quantity: number };
export type Service = "here" | "away" | "";
export type Selection = { lines: Line[]; service: Service };
type Choice = { es: string; en: string };

const choices: Record<string, Choice> = {
  maicena: { es: "Maicena", en: "Cornstarch" },
  chocolate: { es: "Chocolate", en: "Chocolate" },
  blanco: { es: "Baño blanco", en: "White coating" },
  frutas: { es: "Frutas", en: "Fruit" },
  membrillo: { es: "Membrillo", en: "Quince" },
  batata: { es: "Batata", en: "Sweet potato" },
  coco: { es: "Coco y dulce de leche", en: "Coconut & dulce de leche" },
  secos: { es: "Frutos secos", en: "Mixed nuts" },
  "dulce-blanco": { es: "Chocolate blanco", en: "White chocolate" },
  "dulce-negro": { es: "Chocolate negro", en: "Dark chocolate" },
  jyq: { es: "Jamón y queso", en: "Ham & cheese" },
  queso: { es: "Solo queso", en: "Cheese only" },
  pepas: { es: "Pepas de membrillo", en: "Quince cookies" },
  marmoladas: { es: "Marmoladas", en: "Marbled cookies" },
  dulce: { es: "Dulce", en: "Sweet" },
  salada: { es: "Salada", en: "Savoury" },
  vainilla: { es: "Vainilla", en: "Vanilla" },
  "dulce-de-leche": { es: "Dulce de leche", en: "Dulce de leche" },
  grande: { es: "1 L", en: "1 L" },
};
const juiceIds = new Set(["naranja", "manzana", "multifrutal"]);
const sizes = ["grande"];
const options: Record<string, string[]> = {
  medialunas: ["dulce", "salada"],
  "latte-saborizado": ["vainilla", "dulce-de-leche"],
  "alfajor-chico": ["maicena", "chocolate", "blanco", "frutas"],
  "alfajor-grande": ["maicena", "chocolate", "frutas"],
  "pasta-frola": ["membrillo", "batata"],
  "tarta-dulce-de-leche": ["dulce-blanco", "dulce-negro"],
  tartas: ["coco", "chocolate", "membrillo", "batata", "secos"],
  tostado: ["jyq", "queso"],
  galletas: ["chocolate", "pepas", "marmoladas"],
  naranja: sizes,
  manzana: sizes,
  multifrutal: sizes,
};

const askAmount = new Set(["galletas", "chipa", "bizcochos", "pizzetas", "agua-mate", "palitos-azucarados"]);
export const canCount = (id: string) => !askAmount.has(id);
export const productFor = (id: string) => products.find((p) => p.id === id);
export const choicesFor = (id: string) => Object.hasOwn(options, id) ? options[id] : [];
export const choiceLabel = (key: string, lang: "es" | "en") =>
  Object.hasOwn(choices, key) ? choices[key][lang] : "";

// A flavour shared by several products can have a different photo for each size.
export const photoOption = (id: string, photo: string) =>
  choicesFor(id).find((key) => photo === key || photo === id + "-" + key) || "";

export function photoFor(product: Product, option: string) {
  const first = product.photos[0];
  if (!option || !first) return first;
  return product.photos.find((key) => photoOption(product.id, key) === option)
    ?? product.photos.find((key) => !photoOption(product.id, key));
}

export function makeLine(id: string, option = "", quantity = 1): Line {
  const available = choicesFor(id);
  return {
    id,
    option: available.length === 1 ? available[0] : available.includes(option) ? option : "",
    quantity: canCount(id) && Number.isSafeInteger(quantity)
      ? Math.max(1, Math.min(99, quantity)) : 1,
  };
}
export const lineKey = (line: Line) => line.id + "/" + line.option;

export function restoreSelection(raw: unknown): Selection {
  const lines: Line[] = [];
  let service: Service = "";
  // Version one stored only a list of product IDs.
  const items = Array.isArray(raw) ? raw
    : raw && typeof raw === "object" && "lines" in raw ? raw.lines : [];
  if (Array.isArray(items)) {
    for (const item of items) {
      const data = typeof item === "string" ? { id: item } : item;
      if (!data || !productFor(data.id)) continue;
      // A discontinued 200 ml juice must never turn into a litre on someone's list.
      if (data.option === "chico" && juiceIds.has(data.id)) continue;
      const line = makeLine(data.id, data.option, data.quantity);
      if (!lines.some((existing) => lineKey(existing) === lineKey(line))) lines.push(line);
    }
  }
  if (lines.length && raw && typeof raw === "object" && "service" in raw &&
      (raw.service === "here" || raw.service === "away")) service = raw.service;
  return { lines, service };
}

export function changeLine(list: Selection, old: Line, next?: Line): Selection {
  const key = lineKey(old);
  if (next && list.lines.some((l) => lineKey(l) !== key && lineKey(l) === lineKey(next))) {
    return list;
  }
  const lines = list.lines.flatMap((l) =>
    lineKey(l) === key ? (next ? [next] : []) : [l],
  );
  return { lines, service: lines.length ? list.service : "" };
}

export function toggleLine(list: Selection, line: Line): Selection {
  if (!productFor(line.id)) return list;
  const same = list.lines.find((l) => lineKey(l) === lineKey(line));
  if (same) return changeLine(list, same);
  const generic = list.lines.find((l) => l.id === line.id && !l.option);
  if (generic && line.option) {
    return changeLine(list, generic, { ...line, quantity: generic.quantity });
  }
  return { ...list, lines: [...list.lines, line] };
}

const aliases: Record<string, string> = {
  medialunas: "croissant croissants",
  "empanada-jyq": "empanadas jyq",
  "empanada-carne": "empanadas beef",
  "empanada-pollo": "empanadas chicken",
  "cafe-simple": "espresso single café simple",
  "americano-frio": "iced coffee café helado",
  "cafe-para-llevar": "take away to go vending machine",
  "latte-saborizado": "flavoured flavored",
  "sandwich-milanesa": "mila schnitzel",
  "hamburguesa-simple": "hamburguesas hamburger",
  "hamburguesa-doble": "hamburguesas hamburger",
  "cafe-doble": "double espresso café doble",
  capuccino: "capuccino cappuccino capuchino",
  tostado: "grilled cheese sandwich tostados jyq",
  sacramento: "ham and cheese croissant jyq",
  chipa: "chipas cheese bread",
  "tarta-jyq": "jyq",
  "papas-fritas": "chips french fries",
  "pizza-muzzarella": "muzza mozzarella",
  pancho: "hotdog",
  mocaccino: "mocha",
  "alfajor-chico": "alfajores",
  "alfajor-grande": "alfajores",
  "pasta-frola": "pasta frola",
};
const coffee = new Set([
  "cafe-simple", "cafe-doble", "capuccino", "mocaccino", "lagrima", "cortado",
  "americano", "americano-frio", "latte", "flat-white", "latte-saborizado",
  "cafe-con-leche", "cafe-para-llevar",
]);
const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function matches(product: Product, query: string) {
  if (!query.trim()) return true;
  const terms = [product.name, product.es, product.en, aliases[product.id],
    coffee.has(product.id) ? "café coffee" : "",
    ...choicesFor(product.id).map((key) => choiceLabel(key, "es") + " " + choiceLabel(key, "en"))];
  const words = normalize(terms.join(" ")).split(/[^a-z0-9]+/);
  const tokens = normalize(query).split(/[^a-z0-9]+/).filter(Boolean);
  // Short words like "té" should not match "chocolate" or "pastelería".
  return tokens.length > 0 && tokens.every((word) =>
    words.some((candidate) => word === "te" ? candidate === word : candidate.startsWith(word)),
  );
}
