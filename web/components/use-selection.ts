"use client";
import { useEffect, useRef, useState } from "react";
import { restoreSelection, type Selection } from "@/lib/selection";

const storage = "sc-saved-products-v2";
const legacy = "sc-saved-products-v1";

function read() {
  for (const key of [storage, legacy]) {
    const value = localStorage.getItem(key);
    if (value !== null) {
      try {
        return restoreSelection(JSON.parse(value));
      } catch {
        // A damaged entry should not prevent recovery from the older format.
      }
    }
  }
  return restoreSelection(null);
}

export function useSelection() {
  const [selection, setSelection] = useState<Selection>({ lines: [], service: "" });
  const [temporary, setTemporary] = useState(false);
  const [ready, setReady] = useState(false);
  const dirty = useRef(false);
  useEffect(() => {
    function refresh() {
      if (dirty.current) return;
      try {
        setSelection(read());
      } catch {
        setTemporary(true);
      }
      setReady(true);
    }
    function sync(event: StorageEvent) {
      if (!event.key || event.key === storage || event.key === legacy) refresh();
    }
    refresh();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  function update(next: Selection) {
    setSelection(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      dirty.current = false;
      setTemporary(false);
    } catch {
      dirty.current = true;
      setTemporary(true);
    }
  }
  return { selection, update, ready, temporary };
}
