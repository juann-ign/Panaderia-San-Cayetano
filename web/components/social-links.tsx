import { bakery, type Lang } from "@/lib/site";

export function SocialLinks({ lang }: { lang: Lang }) {
  return (
    <div role="group" aria-label={lang === "es" ? "Redes sociales" : "Social media"}
      className="mt-2 flex gap-5 text-sm font-bold">
      <a className="inline-flex min-h-11 items-center" href={bakery.instagram} rel="me">
        Instagram ↗
      </a>
      <a className="inline-flex min-h-11 items-center" href={bakery.facebook} rel="me">
        Facebook ↗
      </a>
    </div>
  );
}
