import products from "./menu.json" with { type: "json" };

export type View = "menu" | "saved" | "counter";
export type MenuLocation = {
  category: string; item: string; photo: string; view: View; layout?: "list";
};
const sections = new Set(products.map((p) => p.category));

export function menuState(params: { get(name: string): string | null }): MenuLocation {
  const product = products.find((p) => p.id === params.get("item"));
  const tab = params.get("category") || "";
  const photo = params.get("photo") || "";
  const view = params.get("view");
  return {
    ...(params.get("layout") === "list" && { layout: "list" }),
    category: tab === "all" ? "all" : product?.category || (sections.has(tab) ? tab : "all"),
    item: product?.id || "",
    photo: product?.photos.includes(photo) ? photo : "",
    view: view === "saved" || view === "counter" ? view : "menu",
  };
}

// Only the current screen belongs in links. Saved lines stay on the device.
export function menuQuery(state: MenuLocation) {
  const params = new URLSearchParams();
  if (state.layout === "list") params.set("layout", "list");
  if (state.category !== "all" || state.item) params.set("category", state.category);
  if (state.item) params.set("item", state.item);
  if (state.item && state.photo) params.set("photo", state.photo);
  if (state.view !== "menu") params.set("view", state.view);
  return params.size ? "?" + params.toString() : "";
}
