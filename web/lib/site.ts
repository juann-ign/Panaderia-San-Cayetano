export const languages = ["es", "en"] as const;
export type Lang = (typeof languages)[number];
export type Route = { params: Promise<{ lang: string }> };
export const menuThumbnail = (photo: string) =>
  (process.env.NEXT_PUBLIC_MENU_THUMBS || "/menu/") + photo + ".webp";
export const categories = {
  sweet: { es: "Pastelería", en: "Pastries" },
  bread: { es: "Salado y pan", en: "Savoury & bread" },
  coffee: { es: "Cafetería", en: "Hot drinks" },
  cold: { es: "Bebidas frías", en: "Cold drinks" },
};
const placeId = "ChIJVeaB8bqJv70RIwOK_fNb3fM";
export const bakery = {
  name: "Panadería San Cayetano",
  street: "Antártida Argentina 25",
  town: "Gobernador Gregores",
  maps:
    "https://www.google.com/maps/search/?api=1&query=Panader%C3%ADa+San+Cayetano%2C+Gobernador+Gregores%2C+Santa+Cruz%2C+Argentina&query_place_id=" +
    placeId,
  review: "https://search.google.com/local/writereview?placeid=" + placeId,
};
