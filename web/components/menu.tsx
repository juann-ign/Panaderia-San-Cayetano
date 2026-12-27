"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Bookmark, ChevronDown, Search } from "lucide-react";
import { categories, type Lang } from "@/lib/site";
import products from "@/lib/menu.json";

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
const storage = "sc-saved-products-v1";
const names: Record<string, { es: string; en: string }> = {
  maicena: { es: "Maicena", en: "Cornstarch" },
  chocolate: { es: "Chocolate", en: "Chocolate coating" },
  blanco: { es: "Baño blanco", en: "White coating" },
};
function Gallery({ p, lang }: { p: (typeof products)[number]; lang: Lang }) {
  const [photo, select] = useState(p.photos[0]);
  return (
    <div className="mt-4">
      <Image
        src={"/menu/" + photo + ".webp"}
        width={960}
        height={720}
        sizes="(min-width:800px) 640px,90vw"
        className="rounded-lg"
        alt={p.name + (names[photo] ? " · " + names[photo][lang] : "")}
      />
      {p.photos.length > 1 && (
        <div className="flex flex-wrap gap-2 my-3">
          {p.photos.map((s) => (
            <button
              key={s}
              className="chip"
              aria-pressed={photo === s}
              onClick={() => select(s)}
            >
              {names[s]?.[lang] || s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Menu({
  lang,
  first,
  section,
}: {
  lang: Lang;
  first: string;
  section: string;
}) {
  const es = lang === "es";
  const initial = products.find((p) => p.id === first);
  const [category, setCategory] = useState(
    initial?.category || (Object.hasOwn(categories, section) ? section : "all"),
  );
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(initial?.id || "");
  const [saved, setSaved] = useState<string[]>([]);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(storage) || "[]");
      if (Array.isArray(ids))
        setSaved(products.filter((p) => ids.includes(p.id)).map((p) => p.id));
    } catch {
      setTemporary(true);
    }
  }, []);
  useEffect(() => {
    if (initial)
      document.getElementById(initial.id)?.scrollIntoView({ block: "start" });
  }, [initial]);
  function save(id: string) {
    const next = saved.includes(id)
      ? saved.filter((s) => s !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
  }
  const options = [
    ["all", es ? "Todo" : "All"],
    ...Object.entries(categories).map(([key, val]) => [key, val[lang]]),
    ["saved", (es ? "Guardados" : "Saved") + " (" + saved.length + ")"],
  ];
  const rows = products.filter(
    (p) =>
      (category === "all" ||
        category === p.category ||
        (category === "saved" && saved.includes(p.id))) &&
      normalize([p.name, p.es, p.en].join(" ")).includes(normalize(query)),
  );
  return (
    <div className="shell block-space max-w-3xl min-h-[75vh]">
      <p className="eyebrow">San Cayetano · Gobernador Gregores</p>
      <h1>{es ? "Menú" : "Menu"}</h1>
      <p className="mt-3">
        {es
          ? "Guardá tus favoritos para mostrarlos en el mostrador. La selección cambia durante el día."
          : "Save your favourites to show us at the counter. Selection varies throughout the day."}
      </p>
      <label className="flex items-center gap-3 border rounded-lg my-5 px-4 bg-white/50">
        <Search size={19} />
        <input
          value={query}
          type="search"
          onChange={(e) => setQuery(e.target.value)}
          placeholder={es ? "Buscar un producto" : "Search the menu"}
          aria-label={es ? "Buscar un producto" : "Search the menu"}
          className="w-full min-w-0 py-3"
        />
      </label>
      <div className="flex flex-wrap gap-2 mb-6">
        {options.map(([key, label]) => (
          <button
            className="chip"
            key={key}
            aria-pressed={key === category}
            onClick={() => {
              setCategory(key);
              setOpen("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {temporary && (
        <p role="status">
          {es
            ? "Los guardados solo duran mientras esta página esté abierta."
            : "Saved items will only last while this page is open."}
        </p>
      )}
      {!rows.length && (
        <div className="grid gap-5 justify-items-start">
          <p role="status">
            {category === "saved" && !saved.length
              ? es
                ? "Tocá el marcador junto a un producto para guardarlo."
                : "Tap the bookmark next to a product to save it."
              : es
                ? "No hay coincidencias."
                : "No matching items."}
          </p>
          <button
            className="btn"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
          >
            {es ? "Ver todo" : "View all"}
          </button>
        </div>
      )}
      {rows.map((p) => {
        const expanded = open === p.id,
          selected = saved.includes(p.id);
        const details = (
          <>
            <span className="block font-display text-xl leading-tight font-semibold">
              {p.name}
            </span>
            <span className="block mt-1 text-sm font-medium text-[#54433b]">
              {p[lang]}
            </span>
          </>
        );
        return (
          <article key={p.id} id={p.id} className="item">
            <div className="flex items-center gap-1">
              {p.photos.length ? (
                <button
                  className="flex items-center text-left flex-1 gap-3 min-h-14"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? "" : p.id)}
                >
                  {!expanded && (
                    <Image
                      alt=""
                      width={74}
                      height={74}
                      className="size-16 object-cover rounded-lg"
                      src={"/menu/" + p.photos[0] + ".webp"}
                    />
                  )}
                  <span className="flex-1">{details}</span>
                  <ChevronDown
                    size={18}
                    className={expanded ? "rotate-180" : ""}
                  />
                </button>
              ) : (
                <div className="flex-1">{details}</div>
              )}
              <button
                className="size-11 grid place-items-center shrink-0"
                aria-pressed={selected}
                aria-label={(es ? "Guardar " : "Save ") + p.name}
                onClick={() => save(p.id)}
              >
                <Bookmark size={21} fill={selected ? "currentColor" : "none"} />
              </button>
            </div>
            {expanded && p.photos.length > 0 && <Gallery p={p} lang={lang} />}
          </article>
        );
      })}
    </div>
  );
}
