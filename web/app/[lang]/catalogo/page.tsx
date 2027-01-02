import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Menu, MenuRoute } from "@/components/menu";
import type { Route } from "@/lib/site";
import { pageMetadata } from "@/lib/publication";
export async function generateMetadata({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  return pageMetadata(lang, "catalogo");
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
