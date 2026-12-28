"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { galleries } from "@/lib/galleries";
import type { Lang } from "@/lib/site";

export function PhotoRail({
  kind,
  lang,
}: {
  kind: keyof typeof galleries;
  lang: Lang;
}) {
  const photos = galleries[kind];
  const hero = kind === "hero";
  const es = lang === "es";
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const selected = photos[active];

  // Both ends have the same inset, so each snap is one equal step.
  function goTo(index: number) {
    const track = rail.current;
    if (!track || photos.length < 2) return;
    const step = (track.scrollWidth - track.clientWidth) / (photos.length - 1);
    track.scrollTo({ left: step * index });
  }

  useEffect(() => {
    const track = rail.current;
    if (!track || photos.length < 2) return;
    const frames = Array.from(track.querySelectorAll<HTMLElement>(".print"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = -1;
    function paint() {
      frame = 0;
      if (!track) return;
      const width = track.scrollWidth - track.clientWidth;
      if (!width) return;
      const progress =
        Math.max(0, Math.min(1, track.scrollLeft / width)) *
        (photos.length - 1);
      const nearest = Math.round(progress);
      if (nearest !== last) {
        setActive(nearest);
        last = nearest;
      }
      if (marker.current) {
        const position = motion.matches ? nearest : progress;
        marker.current.style.transform = `translateX(${position * 100}%)`;
      }
      frames.forEach((item, i) => {
        const offset = Math.min(1, Math.max(-1, i - progress));
        const distance = Math.abs(offset);
        item.style.transform = motion.matches
          ? ""
          : hero
            ? `translate3d(${-offset * 21}%,0,0) scale(${1 + distance * 0.09})`
            : `translateY(${distance * 10}px) rotate(${offset * 4}deg) scale(${1 - distance * 0.08})`;
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    track.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", schedule);
    paint();
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, [photos, hero]);

  const label = hero
    ? es
      ? "La panadería"
      : "The bakery"
    : es
      ? "Álbum familiar"
      : "Family album";
  return (
    <div
      role="group"
      aria-roledescription={es ? "galería de fotos" : "photo carousel"}
      aria-label={label}
      className={hero ? "landscape photo-rail" : "album photo-rail"}
      onKeyDown={(event) => {
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key))
          return;
        event.preventDefault();
        const target =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? photos.length - 1
              : Math.min(
                  photos.length - 1,
                  Math.max(0, active + (event.key === "ArrowRight" ? 1 : -1)),
                );
        goTo(target);
        event.currentTarget
          .querySelectorAll<HTMLButtonElement>(".filmstrip button")
          [target]?.focus({ preventScroll: true });
      }}
    >
      <div className="frames" ref={rail} tabIndex={-1}>
        {photos.map(({ src, caption, alt, focus }, i) => (
          <div key={src} className="slide" aria-hidden={i !== active}>
            <figure className="print">
              <div className="photo-window">
                <Image
                  fill
                  src={src}
                  style={{ objectPosition: focus }}
                  sizes={
                    !hero
                      ? "(min-width:768px) 40vw, 80vw"
                      : i === 0
                        ? "100vw"
                        : "(min-width:768px) 65vw, 100vw"
                  }
                  preload={hero && i === 0}
                  fetchPriority={hero && i === 0 ? undefined : "low"}
                  draggable={false}
                  alt={alt[lang]}
                />
              </div>
              {caption && <figcaption>{caption[lang]}</figcaption>}
            </figure>
            {!hero && i !== active && (
              <button
                type="button"
                tabIndex={-1}
                aria-label={(caption || alt)[lang]}
                className="album-peek"
                onClick={() => goTo(i)}
              />
            )}
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="rail-controls">
          {hero && (
            <button
              type="button"
              className="rail-step"
              aria-label={es ? "Foto anterior" : "Previous photo"}
              disabled={active === 0}
              onClick={() => goTo(active - 1)}
            >
              <ChevronLeft size={22} strokeWidth={1.75} />
            </button>
          )}
          <div className="filmstrip">
            {photos.map((p, i) => (
              <button
                key={p.src}
                type="button"
                aria-label={
                  (es ? "Ver foto " : "Show photo ") +
                  (i + 1) +
                  " · " +
                  (p.caption || p.alt)[lang]
                }
                aria-current={active === i ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
            <span
              ref={marker}
              className="film-cursor"
              style={{ width: 100 / photos.length + "%" }}
            />
          </div>
          {hero && (
            <button
              type="button"
              className="rail-step"
              aria-label={es ? "Foto siguiente" : "Next photo"}
              disabled={active === photos.length - 1}
              onClick={() => goTo(active + 1)}
            >
              <ChevronRight size={22} strokeWidth={1.75} />
            </button>
          )}
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {active + 1} {es ? "de" : "of"} {photos.length} ·{" "}
            {(selected.caption || selected.alt)[lang]}
          </span>
        </div>
      )}
    </div>
  );
}
