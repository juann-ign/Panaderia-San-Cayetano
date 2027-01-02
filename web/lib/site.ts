export const languages = ["es", "en"] as const;
export type Lang = (typeof languages)[number];
export type Route = { params: Promise<{ lang: string }> };
export const isReference = (photo?: string) => photo?.startsWith("ref-") ?? false;
export const menuThumbnail = (photo: string) =>
  (process.env.NEXT_PUBLIC_MENU_THUMBS || "/menu/") + photo + ".webp";
export const categories = {
  sweet: { es: "Pastelería", en: "Pastries" },
  bread: { es: "Salado y pan", en: "Savoury & bread" },
  lunch: { es: "Almuerzo", en: "Lunch" },
  coffee: { es: "Cafetería", en: "Hot drinks" },
  cold: { es: "Bebidas frías", en: "Cold drinks" },
};
const placeId = "ChIJVeaB8bqJv70RIwOK_fNb3fM";
const name = "Panadería San Cayetano";
const street = "Antártida Argentina 25";
const town = "Gobernador Gregores";
const address = [street, town, "Santa Cruz", "Argentina"].join(", ");
const destination = encodeURIComponent(name + ", " + address);
export const bakery = {
  name, street, town, address,
  instagram: "https://www.instagram.com/panaderiasancayetano25/",
  facebook: "https://www.facebook.com/profile.php?id=61561064978610",
  maps: "https://www.google.com/maps/search/?api=1&query=" + destination + "&query_place_id=" + placeId,
  directions: "https://www.google.com/maps/dir/?api=1&destination=" + destination + "&destination_place_id=" + placeId,
  review: "https://search.google.com/local/writereview?placeid=" + placeId,
};
