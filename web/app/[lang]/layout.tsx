import "@fontsource/norican/latin-400.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/fraunces";
import "../globals.css";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { bakery, languages, type Route } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}
export async function generateMetadata({ params }: Route) {
  const { lang } = await params;
  return {
    title: {
      default: bakery.name + " · " + bakery.town,
      template: "%s | " + bakery.name,
    },
    description:
      lang === "es"
        ? "Panadería familiar y cafetería en Gobernador Gregores, Santa Cruz. Conocé nuestra carta, horarios y ubicación."
        : "Family bakery and café in Gobernador Gregores, Patagonia. Explore Argentine pastries, coffee, opening hours and directions.",
  };
}
export default async function Layout({
  children,
  params,
}: Route & { children: React.ReactNode }) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  return (
    <html lang={lang}>
      <body>
        <a className="sr-only focus:not-sr-only" href="#main">
          {lang === "es" ? "Ir al contenido" : "Skip to content"}
        </a>
        <Header lang={lang} />
        <main id="main">{children}</main>
        <footer className="dark-section">
          <div className="shell flex flex-wrap justify-between items-center gap-5 py-10">
            <div>
              <Link href={"/" + lang} className="logo">
                San Cayetano
              </Link>
              <p className="mt-2 text-sm">
                {bakery.street} · {bakery.town}
                <br />
                Santa Cruz, Patagonia Argentina
              </p>
            </div>
            <Link href={"/" + lang + "/menu"}>
              {lang === "es" ? "Menú" : "Menu"}
            </Link>
            <a href={bakery.maps}>
              {lang === "es" ? "Cómo llegar" : "Directions"} ↗
            </a>
            <a href={bakery.review}>
              {lang === "es" ? "Dejar una reseña" : "Review us on Google"} ↗
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
