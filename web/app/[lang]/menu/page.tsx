import { notFound } from "next/navigation";
import { bakery, type Route } from "@/lib/site";
import { pageMetadata } from "@/lib/publication";
import Salon from "./salon";
import "./salon.css";

export async function generateMetadata({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  const meta = pageMetadata(lang, true, bakery.name, bakery.town);
  const title =
    (lang === "es" ? "Carta de salón" : "Café menu") + " · San Cayetano";
  const description =
    lang === "es"
      ? "Consultá la carta y los precios de la cafetería San Cayetano en Gobernador Gregores."
      : "Browse the café menu and prices at San Cayetano in Gobernador Gregores.";
  return {
    ...meta,
    title,
    description,
    openGraph: { ...meta.openGraph, title, description },
    twitter: { ...meta.twitter, title, description },
  };
}

export default async function MenuPage({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  return <Salon lang={lang} />;
}
