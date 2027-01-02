import type { MetadataRoute } from "next";
import { origin, pageUrls, sections } from "@/lib/publication";
import { languages } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = origin;
  if (!base) return [];
  return sections.flatMap((section) => {
    const urls = pageUrls(base, section);
    return languages.map((lang) => ({ url: urls[lang], alternates: { languages: urls } }));
  });
}
