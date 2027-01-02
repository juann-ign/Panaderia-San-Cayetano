"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronRight,
  MessageCircleHeart,
  Search,
} from "lucide-react";
import { bakery, languages, type Lang } from "@/lib/site";
import { SocialLinks } from "@/components/social-links";
import groups from "@/lib/salon.json";

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const motion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "smooth";
type Item = (typeof groups)[number]["items"][number];

function Price({ item, es }: { item: Item; es: boolean }) {
  if (!item.prices.length)
    return <div className="price">{es ? "Consultar" : "Ask us"}</div>;
  return (
    <div className="price">
      {item.prices.map((amount, i) => (
        <span key={i} className={i ? "alt" : undefined}>
          {item.prices.length > 1 && (
            <span className="size">
              {(es ? ["Chico", "Grande"] : ["Small", "Large"])[i]}{" "}
            </span>
          )}
          <span className="sign">$</span>
          {String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
        </span>
      ))}
      {item.unit && (
        <small>
          {item.unit === "100 g" && (es ? "por " : "per ")}
          {item.unit}
        </small>
      )}
    </div>
  );
}

function Cup() {
  return (
    <svg
      viewBox="0 0 104 64"
      width="81"
      height="54"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 27q2 26 18 27h18q14-1 18-27M19 27c0-6 54-6 54 0s-54 6-54 0ZM73 29c22-8 16 15-5 15m-43 2c-35 4-16 14 22 14 41 0 59-11 22-14M33 19c-9-6 5-9 1-14m10 13c-6-7 9-9 3-16m8 17c-5-4 6-8 2-12M26 36q2 8 8 11M84 11v11m-5-5h10M13 15v6m-3-3h6" />
    </svg>
  );
}
function Wheat() {
  return (
    <svg aria-hidden="true" viewBox="0 0 54 20" fill="currentColor">
      <path d="M0 9.5h38v1H0zM12 8q-6-1-10-7 8 1 10 7zm9 0q-6-1-10-7 8 1 10 7zm9 0q-6-1-10-7 8 1 10 7zm9 0q-6-1-10-7 8 1 10 7zM12 12q-6 1-10 7 8-1 10-7zm9 0q-6 1-10 7 8-1 10-7zm9 0q-6 1-10 7 8-1 10-7zm9 0q-6 1-10 7 8-1 10-7zm0-2q7-5 15 0-8 5-15 0Z" />
    </svg>
  );
}

export default function Salon({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [category, setCategory] = useState(-1);
  const [query, setQuery] = useState("");
  const tabs = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const searchLabel = es ? "Buscar en la carta" : "Search the menu";

  useEffect(() => {
    // Shared product and saved-list URLs from before the table menu went live.
    const params = new URLSearchParams(window.location.search);
    if (
      ["layout", "category", "item", "photo", "view"].some((key) =>
        params.has(key),
      )
    ) {
      window.location.replace(
        "/" + lang + "/catalogo/" + location.search + location.hash,
      );
    }
  }, [lang]);

  useEffect(() => {
    const strip = tabs.current!;
    function update() {
      const limit = strip.scrollWidth - strip.clientWidth;
      strip.classList.toggle("scrolled", strip.scrollLeft > 3);
      setHasOverflow(limit > 1);
      setAtEnd(strip.scrollLeft >= limit - 2);
    }
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    for (const child of strip.children) observer.observe(child);
    strip.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      strip.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  function filter(index: number, text = "") {
    setCategory(index);
    setQuery(text);
    const top =
      window.scrollY +
      Math.min(0, heading.current!.getBoundingClientRect().bottom);
    requestAnimationFrame(() => {
      const strip = tabs.current;
      if (!strip) return;
      const active = strip.children[index + 1] as HTMLElement;
      strip.scrollTo({
        left:
          index === -1
            ? 0
            : active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2,
        behavior: motion(),
      });
      window.scrollTo(0, top);
    });
  }

  const term = fold(query);
  const results = groups.flatMap((group, i) => {
    if (category !== -1 && category !== i) return [];
    const items = group.items.filter(
      (item) =>
        !term ||
        fold(
          [item.name, item.es, item.en, group.es, group.en].join(" "),
        ).includes(term),
    );
    return items.length ? [{ ...group, items }] : [];
  });
  return (
    <div className="salon" data-salon="">
      <header>
        <a className="brand" href={"/" + lang + "/"}>
          <Image alt="" src="/estampa.webp" priority width={33} height={44} />
          San Cayetano
        </a>
        <div className="langs">
          {languages.map((l) => (
            <a
              key={l}
              lang={l}
              hrefLang={l}
              aria-label={l === "es" ? "Español" : "English"}
              aria-current={l === lang ? "page" : undefined}
              href={"/" + l + "/menu/"}
              className={"lang-" + l}
            >
              {l.toUpperCase()}
            </a>
          ))}
        </div>
      </header>
      <div ref={heading} className="title">
        <div>
          <h1>{es ? "Carta de salón" : "Café menu"}</h1>
          <div className="currency">
            <small>{es ? "Pesos argentinos" : "Argentine pesos"} · ARS</small>
            <a className="photos" href={"/" + lang + "/catalogo/"}>
              {es ? "Ver fotos" : "Photo menu"}
            </a>
          </div>
        </div>
        <Cup />
      </div>
      <nav aria-label={es ? "Explorar la carta" : "Browse the menu"}>
        <label className="finder">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(e) => filter(-1, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />
        </label>
        <div className="rail">
          <div
            className="salon-tabs"
            ref={tabs}
            role="group"
            aria-label={es ? "Categorías" : "Categories"}
          >
            {[es ? "Todo" : "All", ...groups.map((group) => group[lang])].map(
              (label, i) => (
                <button
                  key={label}
                  aria-pressed={category === i - 1}
                  onClick={() => filter(i - 1)}
                >
                  <span>{label}</span>
                </button>
              ),
            )}
          </div>
          <button
            className={"salon-more" + (atEnd ? " back" : "")}
            hidden={!hasOverflow}
            aria-label={
              atEnd
                ? es
                  ? "Primeras categorías"
                  : "First categories"
                : es
                  ? "Más categorías"
                  : "More categories"
            }
            onClick={() => {
              const strip = tabs.current!;
              strip.scrollTo({
                left: atEnd ? 0 : strip.scrollLeft + strip.clientWidth * 0.72,
                behavior: motion(),
              });
            }}
          >
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      </nav>
      <div className="list" key={category}>
        <span className="sr-only" role="status">
          {es ? "Productos" : "Items"} ·{" "}
          {results.reduce((n, g) => n + g.items.length, 0)}
        </span>
        {results.map((group) => (
          <section
            key={group.es}
            className={category === -1 ? undefined : "enter"}
          >
            <h2>
              {group[lang]}
              <Wheat />
            </h2>
            {group.items.map((item) => (
              <div className="row" key={item.name}>
                <h3 className="name" lang="es">
                  <span>{item.name}</span>
                </h3>
                {item[lang] && fold(item[lang]) !== fold(item.name) && (
                  <small className="desc">{item[lang]}</small>
                )}
                <Price item={item} es={es} />
              </div>
            ))}
          </section>
        ))}
        {!results.length && (
          <section>
            <p>{es ? "No encontramos coincidencias." : "No matches found."}</p>
            <button className="salon-reset" onClick={() => filter(-1)}>
              {es ? "Ver toda la carta" : "See the full menu"}
            </button>
          </section>
        )}
        <div className="mt-6 flex justify-center border-t border-current/20 print:hidden">
          <SocialLinks lang={lang} />
        </div>
      </div>
      <footer>
        <a href={bakery.review} target="_blank" rel="noopener noreferrer">
          <MessageCircleHeart
            size={27}
            color="#f6d9ac"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div>
            <small>{es ? "¿Cómo estuvo todo?" : "How was your visit?"}</small>
            <strong>
              {es ? "Dejá tu reseña en Google" : "Leave a Google review"}
            </strong>
          </div>
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
