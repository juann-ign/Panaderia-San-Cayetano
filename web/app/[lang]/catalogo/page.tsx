import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Menu, MenuRoute } from "@/components/menu";
import { bakery, type Route } from "@/lib/site";
import { origin, pageMetadata } from "@/lib/publication";
export async function generateMetadata({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  const meta = pageMetadata(lang, true, bakery.name, bakery.town);
  if (!origin) return meta;
  const languages = {
    es: origin + "/es/catalogo/",
    en: origin + "/en/catalogo/",
  };
  const canonical = languages[lang];
  return {
    ...meta,
    alternates: { canonical, languages },
    openGraph: { ...meta.openGraph, url: canonical },
  };
}
export default async function MenuPage({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  return (
    <Suspense fallback={<Menu lang={lang} />}>
      <MenuRoute lang={lang} />
    </Suspense>
  );
}
