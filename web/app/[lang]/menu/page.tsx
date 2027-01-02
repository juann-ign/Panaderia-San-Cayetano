import { notFound } from "next/navigation";
import { bakery, type Route } from "@/lib/site";
import groups from "@/lib/salon.json";
import { origin, pageMetadata, pageUrls } from "@/lib/publication";
import Salon from "./salon";
import "./salon.css";

export async function generateMetadata({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  return pageMetadata(lang, "menu");
}

export default async function MenuPage({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  const sizes = lang === "es" ? ["Chico", "Grande"] : ["Small", "Large"];
  const menu = origin && {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": pageUrls(origin, "menu")[lang],
    name: (lang === "es" ? "Carta de salón" : "Café menu") + " · " + bakery.name,
    inLanguage: lang,
    hasMenuSection: groups.map(group => ({
      "@type": "MenuSection",
      name: group[lang],
      hasMenuItem: group.items.map(item => ({
        "@type": "MenuItem",
        name: item.name,
        description: item[lang] || undefined,
        offers: item.prices.length ? item.prices.map((price, index) => ({
          "@type": "Offer",
          name: item.prices.length > 1 ? sizes[index] : item.unit || undefined,
          price, priceCurrency: "ARS",
        })) : undefined,
      })),
    })),
  };
  return (
    <>
      {menu && <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(menu).replace(/</g, "\\u003c"),
      }} />}
      <Salon lang={lang} />
    </>
  );
}
