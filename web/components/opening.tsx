"use client";
import { useState, useEffect } from "react";
import { localHours } from "@/lib/hours";
import type { Lang } from "@/lib/site";

export function Opening({ lang }: { lang: Lang }) {
  const [value, setValue] = useState<ReturnType<typeof localHours.status>>();
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    function tick() {
      clearTimeout(id);
      if (document.hidden) return;
      try {
        setValue(localHours.status());
      } catch {
        return;
      }
      id = setTimeout(tick, 60050 - (Date.now() % 60000));
    }
    tick();
    window.addEventListener("pageshow", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(id);
      window.removeEventListener("pageshow", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return (
    <strong
      className={value?.state === "open" ? "text-[#295e42]" : ""}
      aria-live="polite"
    >
      {value
        ? localHours.label(value, lang)
        : lang === "es"
          ? "Horario local"
          : "Local hours"}
    </strong>
  );
}
