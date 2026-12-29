import type { Metadata } from "next";
import type { Lang } from "./site";

// Keep staging URLs out of canonical links, sitemaps and previews shared on social media.
export function publicOrigin(value?: string) {
  if (!value?.trim()) return null;
  const url = new URL(value.trim());
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" ||
      url.search || url.hash || url.hostname === "localhost") {
    throw Error("SITE_URL debe ser el origen HTTPS del sitio público, sin ruta ni parámetros.");
  }
  return url.origin;
}

export const origin = publicOrigin(process.env.SITE_URL);
export function pageUrls(base: string, menu: boolean, trailing = process.env.SC_STATIC_PREVIEW === "1") {
  const suffix = (menu ? "/menu" : "") + (trailing ? "/" : "");
  const en = base + "/en" + suffix;
  return { es: base + "/es" + suffix, en, "x-default": en };
}

export function pageMetadata(lang: Lang, menu: boolean, brand: string, town: string): Metadata {
  const es = lang === "es";
  const title = menu ? (es ? "Menú" : "Menu") + " · " + brand : brand + " · " + town;
  const description = menu
    ? (es
      ? "Explorá las facturas, empanadas y bebidas de San Cayetano en Gobernador Gregores. Guardá tus favoritos para mostrarlos en el local."
      : "Browse pastries, empanadas and drinks in Gobernador Gregores. Save your picks and show them in Spanish at the counter.")
    : (es
      ? "Panadería familiar y cafetería en Gobernador Gregores, Santa Cruz. Conocé nuestra carta, horarios y ubicación."
      : "Family bakery and café in Gobernador Gregores, Patagonia. Explore Argentine pastries, coffee, opening hours and directions.");
  if (!origin) return { title, description, robots: { index: false, follow: false } };
  const languages = pageUrls(origin, menu);
  const image = origin + (menu ? "/menu/medialuna.webp" : "/nevada-lg.webp");
  return {
    title, description,
    alternates: { canonical: languages[lang], languages },
    openGraph: {
      type: "website", siteName: brand, title, description,
      locale: es ? "es_AR" : "en_GB", url: languages[lang],
      images: [{ url: image, alt: menu ? "Medialuna · " + brand : brand + " · " + town }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
