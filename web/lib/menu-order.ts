import products from "./menu.json" with { type: "json" };

// In the two-column grid each line is a pair. Keep the same reading order in list view.
const highlights = [
  "medialunas", "capuccino",
  "pasta-frola", "chipa",
  "canoncitos", "alfajor-chico",
  "empanada-carne", "facturas",
  "sandwich-milanesa", "americano-frio",
  "tostado", "submarino",
];

const picks: Record<string, string[]> = {
  sweet: ["medialunas", "facturas", "pasta-frola", "canoncitos", "alfajor-chico",
    "profiterol", "tarta-dulce-de-leche", "tartas", "alfajor-grande", "rogel", "chocotorta"],
  bread: ["chipa", "empanada-carne", "tostado", "sacramento", "empanada-jyq",
    "empanada-pollo", "torta-frita", "bizcochos", "pizzetas", "pebete"],
  lunch: ["sandwich-milanesa", "lomito", "pizza-de-campo", "focaccia",
    "hamburguesa-simple", "hamburguesa-doble", "pizza-napolitana", "pizza-especial",
    "pizza-muzzarella", "tarta-jyq", "pancho"],
  coffee: ["capuccino", "cortado", "cafe-con-leche", "latte", "submarino",
    "flat-white", "cafe-simple", "cafe-doble", "cafe-para-llevar"],
  cold: ["americano-frio", "naranja"],
};

// A stable sort leaves all unranked items (including new products) in catalogue order.
function promote(items: typeof products, ids: string[]) {
  const ranks = new Map(ids.map((id, index) => [id, index]));
  return [...items].sort((a, b) => (ranks.get(a.id) ?? ids.length) - (ranks.get(b.id) ?? ids.length));
}

export const categoryMenu = [...new Set(products.map(p => p.category))].flatMap(category =>
  promote(products.filter(p => p.category === category), picks[category] ?? [])
);
export const featuredMenu = promote(categoryMenu, highlights);
