import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Clock3,
  CreditCard,
  Wifi,
  Car,
  ShoppingBag,
  Users,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import { Opening } from "@/components/opening";
import products from "@/lib/menu.json";
import { localHours } from "@/lib/hours";
import { bakery, type Route } from "@/lib/site";

const schema = {
  "@context": "https://schema.org",
  "@type": ["Bakery", "CafeOrCoffeeShop"],
  name: bakery.name,
  address: {
    "@type": "PostalAddress",
    streetAddress: bakery.street,
    addressLocality: bakery.town,
    addressRegion: "Santa Cruz",
    addressCountry: "AR",
  },
  hasMap: bakery.maps,
  openingHoursSpecification: localHours.ranges.map((range, i) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: i
      ? ["Saturday", "Sunday"]
      : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: range.split("–")[0],
    closes: range.split("–")[1],
  })),
};

export default async function Home({ params }: Route) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "en") notFound();
  const es = lang === "es";
  const menu = "/" + lang + "/menu";
  const mapLink = (
    <a className="btn" href={bakery.maps}>
      <MapPin size={18} />
      {es ? "Cómo llegar" : "Directions"}
    </a>
  );
  const times = [es ? "Lun a vie" : "Mon–Fri", es ? "Sáb y dom" : "Sat–Sun"];
  const amenities = [
    [
      CreditCard,
      es ? "Tarjetas internacionales" : "International cards accepted",
    ],
    [Wifi, es ? "Wi-Fi disponible" : "Wi-Fi available"],
    [Users, es ? "Baños para clientes" : "Customer restrooms"],
    [Car, es ? "Estacionamiento cercano" : "Nearby parking"],
    [ShoppingBag, es ? "Comida para llevar" : "Takeaway available"],
  ] as const;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <section className="hero">
        <div className="landscape">
          <Image
            src="/nevada-lg.webp"
            fill
            sizes="100vw"
            preload
            alt={es ? "La panadería bajo la nieve" : "Our bakery in the snow"}
          />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Gobernador Gregores · Santa Cruz</p>
          <h1>
            <span className="md:hidden">
              {es ? "Café y medialunas" : "Coffee & medialunas"}
            </span>
            <span className="hidden md:block">
              {es ? "Una pausa en la Patagonia" : "A break in Patagonia"}
            </span>
          </h1>
          <p className="intro">
            {es
              ? "Desde 2002, nuestra familia te espera con café, pan y facturas en Gobernador Gregores."
              : "Stop for coffee and Argentine pastries at our family bakery in Gobernador Gregores. Here since 2002."}
          </p>
          <div className="actions">
            <Link className="btn primary" href={menu}>
              {es ? "Ver menú" : "View menu"}
            </Link>
            {mapLink}
          </div>
        </div>
      </section>
      <a href="#visit" className="shell hours-row">
        <Clock3 size={21} />
        <div className="grid gap-0.5 md:flex md:gap-6 md:items-center">
          <Opening lang={lang} />
          <span>{bakery.street}</span>
          {times.map((day, i) => (
            <div key={day} className="flex gap-3 justify-between">
              <span>{day}</span>
              <b>{localHours.ranges[i]}</b>
            </div>
          ))}
        </div>
        <ChevronRight size={20} className="ml-auto md:ml-0" />
      </a>
      <section className="feature dark-section">
        <div className="feature-copy">
          <p className="eyebrow">
            {es ? "Panadería y cafetería" : "Bakery & café"}
          </p>
          <h2>{es ? "Desayuno en el salón" : "Breakfast at our café"}</h2>
          <p className="intro">
            {es
              ? "Acompañá una medialuna con un cortado o derretí la barra de chocolate en la leche caliente de un submarino."
              : "Try a medialuna with your cortado. Or order a submarino and stir a bar of chocolate into hot milk."}
          </p>
          <Link className="btn" href={menu + "?category=coffee"}>
            {es ? "Ver cafetería" : "Explore hot drinks"}
          </Link>
        </div>
        <div className="scene">
          <Image
            fill
            sizes="(min-width:768px) 50vw,100vw"
            src="/salon.webp"
            alt={es ? "El salón de San Cayetano" : "Seating at San Cayetano"}
          />
        </div>
      </section>
      <section className="shell block-space">
        <div className="flex justify-between items-center gap-3 mb-6">
          <h2>{es ? "Del mostrador" : "From the bakery"}</h2>
          <Link className="underline underline-offset-4 text-sm" href={menu}>
            {es ? "Menú completo" : "Full menu"}
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {products
            .filter((p) =>
              ["medialunas", "pasta-frola", "profiterol"].includes(p.id),
            )
            .map((p) => (
              <Link
                key={p.id}
                href={menu + "?item=" + p.id}
                className="product"
              >
                <Image
                  width={800}
                  height={600}
                  src={"/menu/" + p.photos[0] + ".webp"}
                  sizes="(min-width:640px) 30vw,90vw"
                  alt={p.name}
                />
                <h3 className="mt-3">{p.name}</h3>
                <p className="font-medium">{p[lang]}</p>
              </Link>
            ))}
        </div>
      </section>
      <section className="feature" id="story">
        <div className="scene">
          <Image
            fill
            sizes="(min-width:768px) 50vw,100vw"
            src="/mapa.webp"
            alt={
              es
                ? "Mapa del mundo en el salón"
                : "The world map on our café wall"
            }
          />
        </div>
        <div className="feature-copy">
          <p className="eyebrow">{es ? "Nuestra historia" : "Our story"}</p>
          <h2>
            {es
              ? "Una panadería familiar desde 2002"
              : "A family bakery since 2002"}
          </h2>
          <p className="intro">
            {es
              ? "Abrimos en Gobernador Gregores y elegimos el nombre de San Cayetano, patrono del pan y del trabajo. Hoy compartimos el salón con vecinos y viajeros rumbo a El Calafate."
              : "We opened in Gobernador Gregores and named our bakery after San Cayetano, the patron saint of bread and work. Today, locals and travellers heading to El Calafate share our tables."}
          </p>
        </div>
      </section>
      <section
        className="shell block-space grid md:grid-cols-2 gap-10 border-t border-[#cdb9a1]"
        id="visit"
      >
        <div>
          <h2>{es ? "Horarios y ubicación" : "Hours & location"}</h2>
          <p className="mt-5 mb-2">
            {bakery.street}, {bakery.town}
          </p>
          <Opening lang={lang} />
          <dl className="my-4 max-w-md">
            {times.map((day, i) => (
              <div
                key={day}
                className="flex justify-between border-b border-[#cdb9a1] py-2"
              >
                <dt>{day}</dt>
                <dd>{localHours.ranges[i]}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm mb-5">
            {es
              ? "La panadería y la cafetería abren en el horario habitual incluso los feriados."
              : "The bakery and café keep regular hours on public holidays."}
          </p>
          {mapLink}
        </div>
        <div>
          <h2>{es ? "Para tu visita" : "Good to know"}</h2>
          <ul className="grid mt-6 gap-5">
            {amenities.map(([Icon, name]) => (
              <li key={name} className="flex items-center gap-3">
                <Icon size={21} />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="review" className="bg-[#ecdec9]">
        <div className="shell flex items-center justify-between gap-6 py-12">
          <div>
            <p className="eyebrow">
              {es ? "Gracias por pasar" : "Thanks for stopping by"}
            </p>
            <h2>{es ? "¿Cómo fue tu visita?" : "How was your visit?"}</h2>
            <p className="my-4 max-w-lg">
              {es
                ? "Tu reseña nos ayuda a mejorar y a otros viajeros a elegir dónde parar."
                : "Your review helps our family improve and other travellers choose where to stop."}
            </p>
            <a className="btn primary" href={bakery.review}>
              {es ? "Dejar una reseña en Google" : "Review us on Google"}
              <ArrowUpRight size={18} />
            </a>
          </div>
          <Image
            src="/review.svg"
            width={155}
            height={155}
            unoptimized
            className="hidden md:block"
            alt={es ? "QR de reseñas en Google" : "Scan to review on Google"}
          />
        </div>
      </section>
    </>
  );
}
