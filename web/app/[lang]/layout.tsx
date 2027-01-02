import "@fontsource/norican/latin-400.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/fraunces";
import "../globals.css";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { pageMetadata } from "@/lib/publication";
import { bakery, languages, type Route } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}
export async function generateMetadata({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  return pageMetadata(lang, "home");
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
              <nav aria-label={lang === "es" ? "Redes sociales" : "Social media"}
                className="mt-2 flex gap-5 text-sm font-bold">
                <a className="inline-flex min-h-11 items-center" href={bakery.instagram} rel="me">
                  Instagram ↗
                </a>
                <a className="inline-flex min-h-11 items-center" href={bakery.facebook} rel="me">
                  Facebook ↗
                </a>
              </nav>
            </div>
            <Link href={"/" + lang + "/catalogo"}>
              {lang === "es" ? "Menú" : "Menu"}
            </Link>
            <Link href={"/" + lang + "/menu"}>
              {lang === "es" ? "Carta de salón" : "Café menu"}
            </Link>
            <a href={bakery.directions}>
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
