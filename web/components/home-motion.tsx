"use client";
import { useEffect } from "react";

// Class changes only on entry. Content stays visible without hydration or motion.
export function HomeMotion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("arrived");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    const elements = document.querySelectorAll("main [data-reveal]");
    elements.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      elements.forEach((node) => node.classList.remove("arrived"));
    };
  }, []);
  return null;
}
