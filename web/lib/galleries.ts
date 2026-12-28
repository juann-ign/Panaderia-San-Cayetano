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
      src: "/gallery/pastries.webp",
      focus: "44% 52%",
      alt: {
        es: "Bandeja de facturas rellenas y cubiertas de azúcar",
        en: "A tray of sugar-coated pastries with different fillings",
      },
    },
    {
      src: "/gallery/windows.webp",
      focus: "36% 50%",
      alt: {
        es: "Mesas junto a las ventanas del salón de San Cayetano",
        en: "Window seats in the San Cayetano café",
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
    {
      src: "/gallery/front.webp",
      focus: "72% 50%",
      alt: {
        es: "La entrada de San Cayetano sobre Antártida Argentina, bajo el cartel de panadería",
        en: "The San Cayetano entrance on Antártida Argentina, under the Panadería sign",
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
      src: "/gallery/bread.webp",
      focus: "50% 50%",
      alt: {
        es: "Panes redondos con cortes en la corteza dorada",
        en: "Round loaves with a golden, scored crust",
      },
      caption: { es: "El pan de cada día", en: "Our daily bread" },
    },
    {
      src: "/gallery/espresso.webp",
      focus: "46% 92%",
      alt: {
        es: "Un café servido junto al molino y la cafetera del local",
        en: "A coffee on the counter beside our grinder and espresso machine",
      },
      caption: { es: "Un café en la barra", en: "At the coffee bar" },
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
