import { notFound } from "next/navigation";
import { Menu } from "@/components/menu";
import type { Route } from "@/lib/site";
export async function generateMetadata({ params }: Route) {
  return { title: (await params).lang === "es" ? "Menú" : "Menu" };
}
export default async function MenuPage({
  params,
  searchParams,
}: Route & { searchParams: Promise<{ item?: string; category?: string }> }) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  const { item, category } = await searchParams;
  return (
    <Menu
      lang={lang}
      first={typeof item === "string" ? item : ""}
      section={typeof category === "string" ? category : ""}
    />
  );
}
