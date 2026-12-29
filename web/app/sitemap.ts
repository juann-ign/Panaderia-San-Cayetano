import type { MetadataRoute } from "next";
import { origin, pageUrls } from "@/lib/publication";
import { languages } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = origin;
  if (!base) return [];
  return [false, true].flatMap((menu) => {
    const urls = pageUrls(base, menu);
    return languages.map((lang) => ({ url: urls[lang], alternates: { languages: urls } }));
  });
}
