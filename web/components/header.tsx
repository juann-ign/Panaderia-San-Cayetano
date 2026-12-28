"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Image from "next/image";
import { Menu, X, MapPin } from "lucide-react";
import { bakery, languages, type Lang } from "@/lib/site";

import { menuQuery, menuState } from "@/lib/menu-route";

type SwitchProps = { lang: Lang; current: string; close: () => void };

function LanguageLinks({ lang, current, close, query = "" }: SwitchProps & { query?: string }) {
  return (
    <div className="flex">
      {languages.map((l) => (
        <Link
          key={l}
          prefetch={false}
          href={"/" + l + current.slice(3) + query}
          hrefLang={l}
          lang={l}
          aria-label={l === "es" ? "Español" : "English"}
          className="language"
          aria-current={l === lang ? "true" : undefined}
          onClick={close}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}

function MenuLanguages(props: SwitchProps) {
  const params = useSearchParams();
  return <LanguageLinks {...props} query={menuQuery(menuState(params))} />;
}

export function Header({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [expanded, setExpanded] = useState(false);
  const current = usePathname().replace(/\/$/, "");
  const base = "/" + lang;
  const close = () => setExpanded(false);
  const links = { lang, current, close };
  return (
    <header
      className="site-head"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div className="shell flex items-center gap-3 md:gap-6">
        <Link
          href={base}
          onClick={close}
          className="logo mr-auto flex items-center gap-2"
        >
          <Image src="/estampa.webp" width={38} height={49} alt="" priority />
          San Cayetano
        </Link>
        <nav
          id="navigation"
          aria-label={es ? "Principal" : "Main"}
          className={expanded ? "expanded" : ""}
        >
          {[
            [base, es ? "Inicio" : "Home"],
            [base + "/menu", es ? "Menú" : "Menu"],
            [base + "#visit", es ? "Horarios y ubicación" : "Hours & location"],
            [base + "#story", es ? "Historia" : "Our story"],
          ].map(([href, name]) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              aria-current={current === href ? "page" : undefined}
            >
              {name}
            </Link>
          ))}
        </nav>
        {current !== base + "/menu" && (
          <Link
            className="quick-menu lg:hidden"
            href={base + "/menu"}
            onClick={close}
          >
            {es ? "Menú" : "Menu"}
          </Link>
        )}
        {current === base + "/menu" ? (
          <Suspense fallback={<LanguageLinks {...links} />}>
            <MenuLanguages {...links} />
          </Suspense>
        ) : <LanguageLinks {...links} />}
        <a className="btn primary hidden xl:flex" href={bakery.maps}>
          <MapPin size={18} />
          {es ? "Cómo llegar" : "Directions"}
        </a>
        <button
          className="lg:hidden grid place-items-center min-h-11 w-10"
          aria-label={es ? "Navegación" : "Navigation"}
          aria-expanded={expanded}
          aria-controls="navigation"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
