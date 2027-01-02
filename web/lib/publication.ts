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

export const sections = ["home", "menu", "catalogo"] as const;
type Section = (typeof sections)[number];

export function pageUrls(base: string, section: Section, trailing = process.env.SC_STATIC_PREVIEW === "1") {
  const suffix = (section === "home" ? "" : "/" + section) + (trailing ? "/" : "");
  const es = base + "/es" + suffix;
  return { es, en: base + "/en" + suffix, "x-default": es };
}

const copy = {
  home: {
    es: ["Panadería San Cayetano | Gobernador Gregores, Santa Cruz",
      "Panadería y cafetería familiar en Antártida Argentina 25, Gobernador Gregores. Desde 2002 hacemos pan y facturas. Mirá la carta, los horarios y cómo llegar.",
      "Panadería San Cayetano en Gobernador Gregores"],
    en: ["San Cayetano Bakery & Café | Gobernador Gregores, Patagonia",
      "Family bakery and café in Gobernador Gregores, Santa Cruz, Argentina. Stop for coffee and medialunas. See opening hours, directions and our café menu.",
      "San Cayetano bakery in Gobernador Gregores"],
  },
  menu: {
    es: ["Carta y precios | San Cayetano · Gobernador Gregores",
      "Consultá los precios en pesos argentinos de cafés, desayunos, almuerzos y pizzas en el salón de Panadería San Cayetano. Abierto todos los días.",
      "Desayuno en la cafetería San Cayetano"],
    en: ["Café menu and prices | San Cayetano · Gobernador Gregores",
      "Browse coffee, breakfast, lunch and pizzas at San Cayetano in Gobernador Gregores. Prices in Argentine pesos. Open daily, including public holidays.",
      "Breakfast at San Cayetano café"],
  },
  catalogo: {
    es: ["Pan, facturas y pastelería | Panadería San Cayetano",
      "Descubrí las medialunas, alfajores, tartas y salados de San Cayetano en Gobernador Gregores. Mirá las fotos y guardá tus favoritos para pedir en el mostrador.",
      "Pasta frola de Panadería San Cayetano"],
    en: ["Pastries, bread and savouries | San Cayetano Bakery",
      "Explore Argentine pastries, alfajores, savouries and drinks at San Cayetano in Gobernador Gregores. Browse photos and save favourites to show at the counter.",
      "Pasta frola at San Cayetano bakery"],
  },
};

export function pageMetadata(lang: Lang, section: Section): Metadata {
  const [title, description, alt] = copy[section][lang];
  if (!origin) return { title, description, robots: { index: false, follow: false } };
  const languages = pageUrls(origin, section);
  const image = { url: origin + "/social/" + section + ".jpg", alt };
  return {
    title, description,
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: { canonical: languages[lang], languages },
    openGraph: {
      type: "website", siteName: "Panadería San Cayetano", title, description,
      locale: lang === "es" ? "es_AR" : "en_GB",
      alternateLocale: lang === "es" ? "en_GB" : "es_AR",
      url: languages[lang],
      images: [{ ...image, width: 1200, height: 630, type: "image/jpeg" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
