"use client";
import {
  type ReactNode,
  type CSSProperties,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { ArrowLeft, Bookmark, ChevronRight, Search, X } from "lucide-react";
import { categories, type Lang } from "@/lib/site";
import products from "@/lib/menu.json";

type Product = (typeof products)[number];
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const storage = "sc-saved-products-v1";
const photoNames: Record<string, Record<Lang, string>> = {
  maicena: { es: "Maicena", en: "Cornstarch" },
  chocolate: { es: "Chocolate", en: "Chocolate coating" },
  blanco: { es: "Baño blanco", en: "White coating" },
};
const featured = ["medialunas", "pasta-frola", "alfajor-chico", "profiterol"];
const rank = (p: Product) =>
  featured.includes(p.id) ? featured.indexOf(p.id) : featured.length;
const sorted = [...products].sort((a, b) => rank(a) - rank(b));

function Detail({
  product,
  lang,
  index,
  bookmark,
  onClose,
}: {
  product: Product;
  lang: Lang;
  index?: number;
  bookmark?: ReactNode;
  onClose: () => void;
}) {
  const [photo, setPhoto] = useState(product.photos[0]);
  const back = useRef<HTMLButtonElement>(null);
  const es = lang === "es";
  const variant = photoNames[photo]?.es;
  const phrase =
    product.ask +
    (variant
      ? (photo === "blanco" ? " con " : " de ") + variant.toLowerCase()
      : "");
  useEffect(() => {
    const el = back.current;
    el?.focus({ preventScroll: true });
    el?.closest("section")?.scrollIntoView({
      block: product.photos.length ? "start" : "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [product.id, product.photos.length]);
  return (
    <section
      className={photo ? "menu-detail" : "line-detail"}
      style={
        index === undefined
          ? undefined
          : ({
              "--mobile-row": Math.floor(index / 2) + 2,
              "--desktop-row": Math.floor(index / 4) + 2,
            } as CSSProperties)
      }
      id={"detail-" + product.id}
      aria-label={product.name}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="detail-bar">
        <button ref={back} onClick={onClose}>
          <ArrowLeft size={17} />
          {es ? "Volver a la lista" : "Back to list"}
        </button>
        {photo && <span>{product.name}</span>}
      </div>
      {photo && (
        <div className="detail-photo">
          {bookmark}
          <Image
            key={photo}
            loading="eager"
            fetchPriority="high"
            src={"/menu/" + photo + ".webp"}
            alt={[product.name, photoNames[photo]?.[lang]]
              .filter(Boolean)
              .join(" · ")}
            width={1440}
            height={1200}
            sizes="(min-width:900px) 440px,(min-width:620px) 560px,94vw"
          />
        </div>
      )}
      {product.photos.length > 1 && (
        <div className="photo-choices">
          {product.photos.map((key) => (
            <button
              key={key}
              aria-pressed={key === photo}
              onClick={() => setPhoto(key)}
            >
              {photoNames[key]?.[lang] || key}
            </button>
          ))}
        </div>
      )}
      {photo && <p className="detail-copy">{product[lang]}</p>}
      <p className="order-line">
        <span>{es ? "Para pedirlo" : "At the counter"}</span>
        <span lang="es">
          «{phrase.charAt(0).toUpperCase() + phrase.slice(1)}, por favor»
        </span>
      </p>
    </section>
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
  const es = lang === "es",
    initial = products.find((p) => p.id === first);
  const [category, setCategory] = useState(
    initial?.category || (Object.hasOwn(categories, section) ? section : "all"),
  );
  const [query, setQuery] = useState(""),
    [searching, setSearching] = useState(false),
    [open, setOpen] = useState(initial?.id || "");
  const [saved, setSaved] = useState<string[]>([]),
    [temporary, setTemporary] = useState(false);
  const triggerTop = useRef<number | null>(null),
    searchButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(storage) || "[]");
      if (Array.isArray(ids))
        setSaved(products.filter((p) => ids.includes(p.id)).map((p) => p.id));
    } catch {
      setTemporary(true);
    }
  }, []);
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
  function close() {
    const id = open,
      y = triggerTop.current;
    setOpen("");
    requestAnimationFrame(() => {
      const trigger = document.getElementById("open-" + id);
      trigger?.focus({ preventScroll: true });
      if (y !== null && trigger)
        window.scrollBy(0, trigger.getBoundingClientRect().top - y);
      else trigger?.scrollIntoView({ block: "center" });
    });
  }
  function toggle(id: string) {
    if (id === open) {
      close();
      return;
    }
    triggerTop.current =
      document.getElementById("open-" + id)?.getBoundingClientRect().top ??
      null;
    setOpen(id);
  }
  function exitSearch() {
    setOpen("");
    setSearching(false);
    setQuery("");
    searchButton.current?.focus();
  }
  const options = [
    ["all", es ? "Todo" : "All"],
    ["sweet", es ? "Dulce" : "Pastries"],
    ["bread", es ? "Salado" : "Savoury"],
    ["coffee", es ? "Cafetería" : "Hot drinks"],
    ["cold", es ? "Frías" : "Cold drinks"],
  ];
  const rows = sorted.filter(
    (p) =>
      (category === "all" ||
        category === p.category ||
        (category === "saved" && saved.includes(p.id))) &&
      normalize(p.name + " " + p.en + " " + p.es).includes(normalize(query)),
  );
  const pictured = rows.filter((p) => p.photos.length),
    plain = rows.filter((p) => !p.photos.length);
  const index = pictured.findIndex((p) => p.id === open);
  function filter(key: string) {
    setCategory(key);
    setOpen("");
    window.scrollTo(0, 0);
  }
  function bookmark(p: Product) {
    const selected = saved.includes(p.id);
    return (
      <button
        className="save-item"
        aria-label={(es ? "Guardar " : "Save ") + p.name}
        aria-pressed={selected}
        onClick={() => {
          if (category === "saved" && open === p.id) setOpen("");
          save(p.id);
        }}
      >
        <Bookmark size={17} fill={selected ? "currentColor" : "none"} />
      </button>
    );
  }
  function card(p: Product) {
    return (
      <article
        id={p.id}
        className={p.photos.length ? "menu-card" : "menu-line"}
        key={p.id}
      >
        <button
          className="item-trigger"
          aria-expanded={open === p.id}
          aria-controls={open === p.id ? "detail-" + p.id : undefined}
          id={"open-" + p.id}
          onClick={() => toggle(p.id)}
        >
          {p.photos.length > 0 && (
            <Image
              width={480}
              height={400}
              sizes="(min-width:900px) 250px,45vw"
              className="card-photo"
              src={"/menu/" + p.photos[0] + ".webp"}
              alt=""
            />
          )}
          <span className="item-name">{p.name}</span>
          <span className="item-description">{p[lang]}</span>
          {!p.photos.length && <ChevronRight size={15} />}
        </button>
        {bookmark(p)}
      </article>
    );
  }

  return (
    <div className="menu-shell">
      <div className="menu-toolbar">
        <h1 className={searching ? "sr-only" : undefined}>
          {es ? "Menú" : "Menu"}
        </h1>
        {!searching && (
          <button
            className="saved-filter"
            aria-pressed={category === "saved"}
            onClick={() => filter(category === "saved" ? "all" : "saved")}
          >
            <Bookmark
              size={17}
              fill={category === "saved" ? "currentColor" : "none"}
            />
            {es ? "Guardados" : "Saved"} {saved.length}
          </button>
        )}
        {searching && (
          <input
            autoFocus
            type="search"
            aria-label={es ? "Buscar un producto" : "Search the menu"}
            placeholder={es ? "Buscar un producto" : "Search the menu"}
            value={query}
            onKeyDown={(e) => {
              if (e.key === "Escape") exitSearch();
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen("");
            }}
          />
        )}
        <button
          ref={searchButton}
          aria-expanded={searching}
          aria-label={
            searching
              ? es
                ? "Cerrar búsqueda"
                : "Close search"
              : es
                ? "Buscar"
                : "Search"
          }
          onClick={() => (searching ? exitSearch() : setSearching(true))}
        >
          {searching ? <X size={20} /> : <Search size={20} />}
        </button>
      </div>
      <div
        className="menu-tabs"
        role="group"
        aria-label={es ? "Categorías" : "Categories"}
      >
        {options.map(([key, label]) => (
          <button
            key={key}
            aria-pressed={category === key}
            onClick={() => filter(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {temporary && (
        <p role="status">
          {es
            ? "Los guardados duran mientras esta página esté abierta."
            : "Saved items last while this page is open."}
        </p>
      )}
      {!rows.length && (
        <div className="py-8">
          <p>
            {category === "saved" && !saved.length
              ? es
                ? "Guardá productos con el marcador."
                : "Tap a bookmark to save a product."
              : es
                ? "No hay coincidencias."
                : "No matching items."}
          </p>
          <button
            className="chip mt-4"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
          >
            {es ? "Ver todo" : "View all"}
          </button>
        </div>
      )}
      <div className="menu-photos">
        {pictured.map(card)}
        {index >= 0 && (
          <Detail
            key={open}
            product={pictured[index]}
            index={index}
            bookmark={bookmark(pictured[index])}
            lang={lang}
            onClose={close}
          />
        )}
      </div>
      <div className="menu-lines">
        {plain.map((p) => (
          <div className="line-entry" key={p.id}>
            {card(p)}
            {open === p.id && (
              <Detail product={p} lang={lang} onClose={close} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
