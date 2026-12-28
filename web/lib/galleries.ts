import type { Lang } from "./site";

type Photo = {
  src: string;
  focus: string;
  alt: Record<Lang, string>;
  caption?: Record<Lang, string>;
};

export const galleries: Record<"hero" | "story", Photo[]> = {
  hero: [
    {
      src: "/nevada-lg.webp",
      focus: "50% 54%",
      alt: { es: "San Cayetano bajo la nieve", en: "San Cayetano in the snow" },
    },
    {
      src: "/salon.webp",
      focus: "50% 55%",
      alt: {
        es: "El salón con las luces encendidas",
        en: "Warm lights in our café",
      },
    },
    {
      src: "/gallery/breakfast.webp",
      focus: "50% 48%",
      alt: {
        es: "Una bandeja de café y facturas",
        en: "A tray of coffee and pastries",
      },
    },
  ],
  story: [
    {
      src: "/gallery/early-days.webp",
      focus: "50% 50%",
      alt: {
        es: "El antiguo cartel de San Cayetano a la entrada",
        en: "The original San Cayetano sign outside the bakery",
      },
      caption: { es: "Los primeros años", en: "The early days" },
    },
    {
      src: "/gallery/kitchen.webp",
      focus: "50% 62%",
      alt: {
        es: "Dos de nosotros preparando la hornada",
        en: "Two of us getting a batch ready",
      },
      caption: { es: "En la cuadra", en: "In our kitchen" },
    },
    {
      src: "/mapa.webp",
      focus: "50% 46%",
      alt: {
        es: "El mapa del mundo sobre las mesas del salón",
        en: "The world map above the tables in our café",
      },
      caption: { es: "Un lugar para viajeros", en: "A stop for travellers" },
    },
  ],
};
