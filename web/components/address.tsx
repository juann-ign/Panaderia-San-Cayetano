"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { bakery, type Lang } from "@/lib/site";

export function Address({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(bakery.address);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <div className="visit-address">
      <p className="select-all">{bakery.street}, {bakery.town}</p>
      <button onClick={copy} aria-live="polite">
        {status === "copied" ? <Check size={16} /> : <Copy size={16} />}
        {status === "copied" ? (es ? "Dirección copiada" : "Address copied")
          : (es ? "Copiar dirección" : "Copy address")}
      </button>
      {status === "manual" && (
        <p role="status">{es ? "Seleccioná la dirección para copiarla." : "Select the address to copy it."}</p>
      )}
    </div>
  );
}
