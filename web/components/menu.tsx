"use client";
import {
  type ReactNode,
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Bookmark, ChevronRight, LayoutGrid, List, MessageCircleHeart, Search, X } from "lucide-react";
import { bakery, isReference, menuThumbnail, type Lang } from "@/lib/site";
import { categoryMenu, featuredMenu } from "@/lib/menu-order";

import { useSearchParams } from "next/navigation";
import { SavedList } from "./saved-list";
import { useSelection } from "./use-selection";
import { menuQuery, menuState, type MenuLocation } from "@/lib/menu-route";
import { choiceLabel, makeLine, matches, photoOption, toggleLine, type Product } from "@/lib/selection";

function Detail({
  product,
  lang,
  index,
  bookmark,
  activePhoto,
  restore = false,
  setPhoto,
  onClose,
}: {
  product: Product;
  lang: Lang;
  index?: number;
  bookmark?: ReactNode;
  activePhoto?: string;
  restore?: boolean;
  setPhoto?: (photo: string) => void;
  onClose: () => void;
}) {
  const photo = activePhoto || product.photos[0];
  const back = useRef<HTMLButtonElement>(null);
  const es = lang === "es";
  const option = photoOption(product.id, photo);
  const variant = choiceLabel(option, "es");
  const topping = option === "blanco" || product.id === "tarta-dulce-de-leche";
  const phrase =
    product.ask +
    (variant
      ? (topping ? " con " : " de ") + variant.toLowerCase()
      : "");
  const skipEntry = useRef(restore);
  useEffect(() => {
    const el = back.current;
    if (skipEntry.current) return;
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
      tabIndex={-1}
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
            alt={[product.name, choiceLabel(option, lang)]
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
              onClick={() => setPhoto?.(key)}
            >
              {choiceLabel(photoOption(product.id, key), lang) || key}
            </button>
          ))}
        </div>
      )}
      {photo && (
        <p className="detail-copy">
          {product.photos.length === 1 && variant && (
            <strong className="block">{es ? "En la foto" : "Pictured"} · {choiceLabel(option, lang)}</strong>
          )}
          {product[lang]}
        </p>
      )}
      <p className="order-line">
        <span>{es ? "Para pedirlo" : "At the counter"}</span>
        <span lang="es">
          «{phrase.charAt(0).toUpperCase() + phrase.slice(1)}, por favor»
        </span>
      </p>
    </section>
  );
}
const landing: MenuLocation = { category: "all", item: "", photo: "", view: "menu" };

export function MenuRoute({ lang }: { lang: Lang }) {
  const params = useSearchParams();
  return <Menu lang={lang} route={menuState(params)} />;
}

export function Menu({ lang, route = landing }: { lang: Lang; route?: MenuLocation }) {
  const es = lang === "es";
  const { category, item: open, view } = route;
  const compact = route.layout === "list";
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const { selection, update, ready, temporary } = useSelection();
  const total = selection.lines.length;
  const searchInput = useRef<HTMLInputElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [floating, setFloating] = useState(false);
  const previous = useRef(route);
  const triggerTop = useRef<number | null>(null);
  const savedTop = useRef(0);

  useLayoutEffect(() => {
    const rail = tabs.current;
    const active = rail?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!rail || !active) return;
    const { left, right } = active.getBoundingClientRect();
    const bounds = rail.getBoundingClientRect();
    if (left < bounds.left || right > bounds.right) {
      rail.scrollLeft += (left + right - bounds.left - bounds.right) / 2;
    }
  }, [category, view, lang]);

  useEffect(() => {
    const target = toolbar.current;
    if (!target || !total || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      setFloating(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    }, { rootMargin: "-68px 0px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [view, total]);

  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = route;
    if (view !== "menu") {
      if (view !== old.view || !ready) window.scrollTo(0, 0);
      if (ready) document.getElementById("saved-back")?.focus({ preventScroll: true });
    } else if (old.view !== "menu") {
      window.scrollTo(0, savedTop.current);
      const target = open ? "detail-" + open : !searching && savedTop.current > 150 ? "saved-float" : "view-saved";
      document.getElementById(target)?.focus({ preventScroll: true });
    } else if (old.item && !open) {
      const trigger = document.getElementById("open-" + old.item);
      if (trigger && old.category === category && route.layout === old.layout && triggerTop.current !== null) {
        trigger.focus({ preventScroll: true });
        window.scrollBy(0, trigger.getBoundingClientRect().top - triggerTop.current);
      } else if (trigger && old.category === category && route.layout === old.layout && !searching) {
        trigger.focus({ preventScroll: true });
        trigger.scrollIntoView({ block: "center" });
      }
      triggerTop.current = null;
    }
  }, [route, view, category, open, ready, searching]);

  function navigate(next: MenuLocation, push = false) {
    const url = window.location.pathname + menuQuery(next);
    if (push) {
      window.history.pushState({ scReturn: view, scView: next.view }, "", url);
    } else {
      const preserve = view === next.view && (view !== "menu" || !!next.item);
      window.history.replaceState(preserve
        ? { scReturn: window.history.state?.scReturn, scView: view }
        : {}, "", url);
    }
  }
  function close() {
    const parent = view === "counter" ? "saved" : "menu";
    if (window.history.state?.scReturn === parent && window.history.state?.scView === view) {
      window.history.back();
      return;
    }
    navigate(view === "menu" ? { ...route, item: "", photo: "" } : { ...route, view: parent });
  }
  function showSaved() {
    savedTop.current = window.scrollY;
    navigate({ ...route, view: "saved" }, true);
  }
  function toggle(id: string) {
    if (id === open) return close();
    triggerTop.current = document.getElementById("open-" + id)?.getBoundingClientRect().top ?? null;
    navigate({ ...route, item: id, photo: "" }, !open);
  }
  function changeSearch(value: string) {
    triggerTop.current = null;
    setQuery(value);
    if (open) navigate({ ...route, item: "", photo: "" });
    window.scrollTo(0, 0);
  }
  function exitSearch() {
    changeSearch("");
    setSearching(false);
    searchButton.current?.focus({ preventScroll: true });
  }

  const options = [
    ["all", es ? "Todo" : "All"],
    ["sweet", es ? "Dulce" : "Pastries"],
    ["bread", es ? "Salado" : "Savoury"],
    ["lunch", es ? "Almuerzo" : "Lunch"],
    ["coffee", es ? "Cafetería" : "Hot drinks"],
    ["cold", es ? "Frías" : "Cold drinks"],
  ];
  const results = (category === "all" ? featuredMenu : categoryMenu).filter((p) => matches(p, query));
  const rows = category === "all" ? results : results.filter((p) => category === p.category);
  const pictured = compact ? [] : rows.filter((p) => p.photos.length);
  const plain = compact ? rows : rows.filter((p) => !p.photos.length);
  const index = pictured.findIndex((p) => p.id === open);
  function filter(key: string) {
    if (key === category && !open) {
      window.scrollTo(0, 0);
      return;
    }
    triggerTop.current = null;
    navigate({ ...landing, category: key, layout: route.layout });
    window.scrollTo(0, 0);
  }

  function detail(product: Product, position?: number) {
    return (
      <Detail
        key={product.id}
        product={product}
        index={position}
        restore={previous.current.view !== "menu" && savedTop.current > 0}
        activePhoto={route.photo}
        setPhoto={(photo) => navigate({ ...route, photo })}
        bookmark={bookmark(product, route.photo || product.photos[0])}
        lang={lang}
        onClose={close}
      />
    );
  }

  function bookmark(p: Product, photo = "") {
    const option = photoOption(p.id, photo);
    const lines = selection.lines.filter((line) => line.id === p.id);
    const existing = option ? lines.find((line) => line.option === option) : lines[0];
    const multiple = !option && lines.length > 1;
    const selected = !!existing;
    const action = multiple ? (es ? "Ver guardados" : "View saved")
      : selected ? (es ? "Quitar" : "Remove") : (es ? "Guardar" : "Save");
    return (
      <button
        className="save-item"
        disabled={!ready}
        aria-label={[action, p.name, choiceLabel(option, lang)].filter(Boolean).join(" ")}
        aria-pressed={multiple ? undefined : selected}
        onClick={() => multiple ? showSaved() : update(toggleLine(selection, existing || makeLine(p.id, option)))}
      >
        <Bookmark size={17} fill={selected ? "currentColor" : "none"} />
      </button>
    );
  }
  function card(p: Product) {
    return (
      <article
        id={p.id}
        className={p.photos.length ? (compact ? "menu-line with-photo" : "menu-card") : "menu-line"}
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
              sizes={compact ? "80px" : "(min-width:900px) 250px,45vw"}
              className="card-photo"
              src={menuThumbnail(p.photos[0])}
              alt=""
            />
          )}
          <span>
            <span className="item-name">{p.name}</span>
            <span className="item-description">{p[lang]}</span>
          </span>
          {!p.photos.length && <ChevronRight size={15} />}
        </button>
        {bookmark(p)}
      </article>
    );
  }

  const warning = temporary && (
    <p role="status">{es ? "Los guardados duran mientras esta página esté abierta."
      : "Saved items last while this page is open."}</p>
  );
  if (view !== "menu") {
    return (
      <div className="menu-shell" aria-busy={!ready}>
        {warning}
        {ready && <SavedList lang={lang} selection={selection} update={update}
          counter={view === "counter"} back={close}
          show={() => navigate({ ...route, view: "counter" }, true)} />}
      </div>
    );
  }

  const savedLabel = (es ? "Guardados" : "Saved") + " " + total;
  return (
    <div className="menu-shell">
      <div className={searching ? "menu-controls is-searching" : "menu-controls"}>
        <div className="menu-toolbar" ref={toolbar}>
          <h1 className={searching ? "sr-only" : undefined}>
            {es ? "Menú" : "Menu"}
          </h1>
          {searching && (
            <div className="menu-search-field">
              <Search size={18} aria-hidden="true" />
              <input
                ref={searchInput}
                autoFocus
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                aria-label={es ? "Buscar un producto" : "Search the menu"}
                placeholder={es ? "Buscar…" : "Search…"}
                value={query}
                onKeyDown={(e) => {
                  if (e.key === "Escape") exitSearch();
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                onChange={(e) => changeSearch(e.target.value)}
              />
              {query && (
                <button
                  aria-label={es ? "Borrar texto" : "Clear search"}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    changeSearch("");
                    searchInput.current?.focus({ preventScroll: true });
                  }}
                >
                  <X size={17} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          <button id="view-saved" className="saved-filter" onClick={showSaved} aria-label={savedLabel}>
            <Bookmark size={17} fill={total ? "currentColor" : "none"} />
            {searching ? total : savedLabel}
          </button>
          {!searching && (
            <button
              className="layout-toggle"
              aria-label={compact
                ? (es ? "Ver cuadrícula" : "Grid view")
                : (es ? "Ver lista compacta" : "Compact list")}
              onClick={() => {
                navigate({ ...landing, category, layout: compact ? undefined : "list" });
                window.scrollTo(0, 0);
              }}
            >
              {compact ? <LayoutGrid size={19} /> : <List size={21} />}
            </button>
          )}
          <button
            ref={searchButton}
            className="search-toggle"
            aria-expanded={searching}
            aria-label={searching ? undefined : es ? "Buscar" : "Search"}
            onClick={() => (searching ? exitSearch() : setSearching(true))}
          >
            {searching ? (es ? "Cancelar" : "Cancel") : <Search size={20} />}
          </button>
        </div>
        <div
          ref={tabs}
          className="menu-tabs"
          role="group"
          aria-label={es ? "Categorías" : "Categories"}
        >
          {options.map(([key, label]) => {
            const short = key === "coffee" ? (es ? "Café" : "Hot") : key === "cold" && !es ? "Cold" : "";
            return (
              <button
                key={key}
                aria-label={label}
                aria-pressed={category === key}
                onClick={() => filter(key)}
              >
                {short ? <><span className="max-[385px]:hidden">{label}</span>
                  <span className="min-[385px]:hidden">{short}</span></> : label}
              </button>
            );
          })}
        </div>
      </div>
      {!searching && (
        <div className="-mt-3 mb-2 flex min-h-11 flex-wrap items-center justify-between gap-x-2 text-xs sm:text-sm">
        <a className="inline-flex min-h-11 items-center font-display underline underline-offset-4" href={`/${lang}/menu/`}>
          {es ? "Carta con precios" : "Café menu & prices"}
        </a>
        <a
          href={bakery.review}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1"
        >
          <MessageCircleHeart size={17} aria-hidden="true" />
          <span className="inline-flex items-center gap-0.5 underline underline-offset-4">
            {es ? "Dejá tu reseña en Google" : "Review us on Google"}
            <ArrowUpRight size={15} aria-hidden="true" />
          </span>
          <span className="sr-only">{es ? " (abre otra pestaña)" : " (opens in a new tab)"}</span>
        </a>
        </div>
      )}
      {warning}
      {searching && (
        <span role="status" className="sr-only">
          {es ? "Productos encontrados" : "Matching items"} · {rows.length}
        </span>
      )}
      {!searching && floating && total > 0 && (
        <button id="saved-float" className="saved-float" onClick={showSaved}>
          <Bookmark size={16} fill="currentColor" />
          {es ? "Ver guardados" : "View saved"} · {total}
        </button>
      )}
      {!rows.length && (
        <div className="py-8">
          <p>
            {results.length
              ? (es ? "Hay coincidencias en otras categorías." : "There are matches in other categories.")
              : (es ? "No hay coincidencias." : "No matching items.")}
          </p>
          <button
            className="chip mt-4"
            onClick={() => {
              filter("all");
              if (!results.length) setQuery("");
            }}
          >
            {results.length
              ? (es ? "Ver resultados" : "Show matches") + " (" + results.length + ")"
              : (es ? "Ver todo" : "View all")}
          </button>
        </div>
      )}
      {pictured.length > 0 && (
        <div className="menu-photos">
          {pictured.map(card)}
          {index >= 0 && detail(pictured[index], index)}
        </div>
      )}
      <div className="menu-lines">
        {plain.map((p) => (
          <div className="line-entry" key={p.id}>
            {card(p)}
            {open === p.id && detail(p)}
          </div>
        ))}
      </div>
      {rows.some(p => p.photos.some(isReference)) && (
        <p className="mt-5 mb-2 text-center text-xs text-[#70513b]">
          {es ? "Algunas imágenes son ilustrativas. La presentación puede variar."
            : "Some images are illustrative. Presentation may vary."}
        </p>
      )}
    </div>
  );
}
