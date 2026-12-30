"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Bookmark, Check, Minus, Plus, X } from "lucide-react";
import { menuThumbnail, type Lang } from "@/lib/site";
import {
  canCount, changeLine, choiceLabel, choicesFor, lineKey, makeLine, photoFor,
  productFor, type Selection,
} from "@/lib/selection";

type Props = {
  lang: Lang;
  selection: Selection;
  update: (next: Selection) => void;
  counter: boolean;
  back: () => void;
  show: () => void;
};

export function SavedList({ lang, selection, update, counter, back, show }: Props) {
  const es = lang === "es";
  const { lines, service } = selection;
  const ticket = counter && lines.length > 0;
  const backLabel = counter
    ? es ? "Editar lista" : "Edit list"
    : es ? "Volver al menú" : "Back to menu";

  return (
    <section className="saved-page" onKeyDown={(e) => {
      if (e.key === "Escape") back();
    }}>
      <button className="saved-back" id="saved-back" onClick={back}>
        <ArrowLeft size={18} /> {backLabel}
      </button>
      {ticket ? (
        <>
          {!es && <p className="counter-help">Show this screen at the counter.</p>}
          <div className="counter-note" lang="es">
            <h1>¡Hola! ¿Me das esto, por favor?</h1>
            {service && <p>{service === "away" ? "Para llevar" : "Para consumir acá"}</p>}
            <ul>
              {lines.map((line) => (
                <li key={lineKey(line)}>
                  <b>{canCount(line.id) ? line.quantity + " ×" : "•"}</b>
                  <div>
                    {productFor(line.id)?.name}
                    {line.option && <small>{choiceLabel(line.option, "es")}</small>}
                    {!line.option && !!choicesFor(line.id).length &&
                      <small>Variedad a elegir</small>}
                    {!canCount(line.id) && <small>Cantidad a definir</small>}
                  </div>
                </li>
              ))}
            </ul>
            <p>¡Muchas gracias!</p>
          </div>
        </>
      ) : (
        <>
          <h1>{es ? "Guardados" : "Saved"}</h1>
          {!lines.length ? (
            <div className="saved-empty">
              <Bookmark size={25} />
              <p>{es ? "Usá el marcador para guardar productos y mostrar tu lista en el mostrador."
                : "Tap a bookmark to save items and show your list in Spanish at the counter."}</p>
              <button className="btn primary" onClick={back}>
                {es ? "Explorar el menú" : "Explore the menu"}
              </button>
            </div>
          ) : (
            <>
              <p className="saved-intro">{es
                ? "Armá tu lista para mostrar en el local. No se envía ningún pedido."
                : "Make a list to show at the counter. This won’t place an order."}</p>
              <div role="group" className="service" aria-label={es ? "Dónde vas a comer" : "Dining preference"}>
                {(["here", "away"] as const).map((key) => (
                  <button key={key} aria-pressed={service === key}
                    onClick={() => update({ ...selection, service: service === key ? "" : key })}>
                    {service === key && <Check size={16} />}
                    {key === "here" ? es ? "En el salón" : "Eat in" : es ? "Para llevar" : "Take away"}
                  </button>
                ))}
              </div>
              <ul className="saved-lines">
                {lines.map((line) => {
                  const { id, option, quantity } = line;
                  const p = productFor(id);
                  if (!p) return null;
                  const choices = choicesFor(id);
                  const photo = photoFor(p, option);
                  const name = [p.name, choiceLabel(option, lang)].filter(Boolean).join(" ");
                  const adjust = (n: number) => update(changeLine(selection, line, makeLine(id, option, n)));
                  return (
                    <li key={lineKey(line)}>
                      {photo && <Image src={menuThumbnail(photo)} alt=""
                        width={96} height={80} sizes="96px" />}
                      <div className="line-content">
                        <div className="line-title">
                          <h2>{p.name}</h2>
                          <button className="remove-saved" aria-label={(es ? "Quitar " : "Remove ") + name}
                            onClick={() => update(changeLine(selection, line))}><X size={18} /></button>
                        </div>
                        {choices.length === 1 && <small>{choiceLabel(choices[0], lang)}</small>}
                        {choices.length > 1 && (
                          <select value={option}
                            aria-label={(es ? "Elegir opción para " : "Choose option for ") + name}
                            onChange={(e) => update(changeLine(selection, line, makeLine(id, e.target.value, quantity)))}>
                            {["", ...choices].map((key) => (
                              <option key={key} value={key}
                                disabled={key !== option && lines.some((l) => l.id === id && l.option === key)}>
                                {key ? choiceLabel(key, lang) : es ? "Elegir en el local" : "Choose later"}
                              </option>
                            ))}
                          </select>
                        )}
                        {canCount(id) ? (
                          <div className="quantity">
                            <button aria-label={(es ? "Uno menos de " : "One less ") + name}
                              disabled={quantity <= 1} onClick={() => adjust(quantity - 1)}><Minus size={16} /></button>
                            <output aria-label={(es ? "Cantidad de " : "Quantity of ") + name}>{quantity}</output>
                            <button aria-label={(es ? "Uno más de " : "One more ") + name}
                              disabled={quantity >= 99} onClick={() => adjust(quantity + 1)}><Plus size={16} /></button>
                          </div>
                        ) : (
                          <p className="amount-hint">{es ? "Acordá la cantidad en el mostrador."
                            : "Choose the amount at the counter."}</p>
                        )}
                        {option && lines.filter((l) => l.id === id).at(-1) === line &&
                          !lines.some((l) => l.id === id && !l.option) &&
                          lines.filter((l) => l.id === id).length < choices.length && (
                            <button className="extra-choice"
                              onClick={() => {
                                const next = [...lines];
                                next.splice(lines.indexOf(line) + 1, 0, makeLine(id));
                                update({ ...selection, lines: next });
                              }}>
                              <Plus size={14} /> {es ? "Otra opción" : "Add another option"}
                            </button>
                          )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="show-list">
                <button className="btn primary" onClick={show}>
                  {es ? "Mostrar en el mostrador" : "Show in Spanish"} <ArrowRight size={18} />
                </button>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
