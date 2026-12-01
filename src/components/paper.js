// Paper objects for Die Reise: ink stamps, postcards, tickets and the documents you pick up.
// They are things lying on the page, set in the app's own type, inked in the der/die/das colours.
import React, { useId, useState } from "react";
import { CITIES, COUNTRIES, TRAINS } from "../data/journey/route";
import { speak, play } from "../lib/fx";
import { Icon } from "./ui";
import { T, useT } from "../lib/i18n";

/** Stable small number from a string, for tilts that never change between renders. */
export function seeded(str, span = 1) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return ((h % 1000) / 1000 - 0.5) * 2 * span;
}

export const INK = { DE: "var(--der)", AT: "var(--die)", CH: "var(--das)", IT: "var(--spk-b)", LI: "var(--gold-ink)", LU: "var(--spk-a)" };

/** A passport stamp: shape by country, city name, the journey day. */
export function InkStamp({ city, day, size = 116, fresh = false }) {
  const c = CITIES[city];
  const country = COUNTRIES[c.country];
  const fid = useId().replace(/:/g, "");
  const rot = seeded(city, 9);
  const name = c.de.toUpperCase();
  const label = `${c.de}, ${country.de}, Tag ${day}`;
  const common = { fill: "none", stroke: "currentColor" };
  let frame, text;
  if (country.shape === "circle") {
    frame = (
      <>
        <circle cx="60" cy="60" r="54" {...common} strokeWidth="3.2" />
        <circle cx="60" cy="60" r="47" {...common} strokeWidth="1.2" />
        <path id={`${fid}-arc`} d="M 18 60 A 42 42 0 0 1 102 60" fill="none" />
        <path id={`${fid}-arc2`} d="M 22 64 A 38 38 0 0 0 98 64" fill="none" />
      </>
    );
    text = (
      <>
        <text className="stamp-name" textAnchor="middle">
          <textPath href={`#${fid}-arc`} startOffset="50%">{name}</textPath>
        </text>
        <text className="stamp-small" textAnchor="middle">
          <textPath href={`#${fid}-arc2`} startOffset="50%">{country.de.toUpperCase()}</textPath>
        </text>
        <text className="stamp-day" x="60" y="68" textAnchor="middle">TAG {day}</text>
      </>
    );
  } else if (country.shape === "oval") {
    frame = (
      <>
        <ellipse cx="60" cy="60" rx="56" ry="38" {...common} strokeWidth="3.2" />
        <ellipse cx="60" cy="60" rx="49" ry="31" {...common} strokeWidth="1.2" />
        <line x1="20" y1="64" x2="100" y2="64" stroke="currentColor" strokeWidth="1.2" />
      </>
    );
    text = (
      <>
        <text className="stamp-name" x="60" y="56" textAnchor="middle">{name}</text>
        <text className="stamp-day" x="60" y="80" textAnchor="middle" style={{ fontSize: 13 }}>TAG {day}</text>
      </>
    );
  } else if (country.shape === "hex") {
    frame = <path d="M60 8 L106 34 L106 86 L60 112 L14 86 L14 34 Z" {...common} strokeWidth="3.2" strokeLinejoin="round" />;
    text = (
      <>
        <text className="stamp-small" x="60" y="40" textAnchor="middle">{country.de.toUpperCase()}</text>
        <text className="stamp-name" x="60" y="66" textAnchor="middle">{name}</text>
        <text className="stamp-day" x="60" y="88" textAnchor="middle">TAG {day}</text>
      </>
    );
  } else {
    frame = (
      <>
        <rect x="8" y="22" width="104" height="76" rx="6" {...common} strokeWidth="3.2" />
        <rect x="14" y="28" width="92" height="64" rx="3" {...common} strokeWidth="1.2" />
      </>
    );
    text = (
      <>
        <text className="stamp-small" x="60" y="44" textAnchor="middle">{country.de.toUpperCase()}</text>
        <text className="stamp-name" x="60" y="66" textAnchor="middle">{name}</text>
        <text className="stamp-day" x="60" y="84" textAnchor="middle">TAG {day}</text>
      </>
    );
  }
  return (
    <svg className={`ink-stamp ${fresh ? "fresh" : ""}`} viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={label} style={{ color: INK[c.country], "--rot": `${rot}deg` }}>
      <defs>
        {/* uneven ink: a little grain knocked out of the strokes */}
        <filter id={`${fid}-ink`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.abs(Math.round(rot * 10))} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.45" result="mask" />
          <feComposite in="SourceGraphic" in2="mask" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${fid}-ink)`}>
        {frame}
        <g fill="currentColor">{text}</g>
      </g>
    </svg>
  );
}

/** The rare stamp for a finished Wochenfahrplan: a gold star seal with the week's Monday. */
export function RareStamp({ week, size = 96 }) {
  const rot = seeded(week, 7);
  const [y, m, d] = week.split("-");
  const label = `Wochenfahrplan, ${d}.${m}.${y}`;
  const star = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 15 : 30, a = (i * Math.PI) / 5 - Math.PI / 2;
    return `${60 + r * Math.cos(a)},${52 + r * Math.sin(a)}`;
  }).join(" ");
  return (
    <svg className="ink-stamp rare-stamp" viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={label} style={{ color: "var(--gold-ink)", "--rot": `${rot}deg` }}>
      <g fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="55" strokeWidth="3.2" />
        <circle cx="60" cy="60" r="48" strokeWidth="1.2" strokeDasharray="2 3" />
      </g>
      <polygon points={star} fill="currentColor" />
      <g fill="currentColor" textAnchor="middle">
        <text className="stamp-small" x="60" y="98">FAHRPLAN</text>
        <text className="stamp-small" x="60" y="22">{`${d}.${m}.${y.slice(2)}`}</text>
      </g>
    </svg>
  );
}

/** Cities with a baked painting in public/postcards/<city>.webp (from paint-generator's studio, docs/journey.md). */
export const PAINTED = ["berlin", "hamburg", "leipzig"];

/** Front of a city postcard: the painting where one exists (with a scrim so the greeting stays readable), else a field of the country's ink. */
export function PostcardFront({ city }) {
  const c = CITIES[city];
  const [failed, setFailed] = useState(false);
  const painted = PAINTED.includes(city) && !failed;
  return (
    <div className={`pc-front${painted ? " pc-painted" : ""}`} style={{ "--ink": INK[c.country] }}>
      {painted ? (
        <img className="pc-art" src={`/postcards/${city}.webp`} alt="" width="900" height="600" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        <>
          <div className="pc-sky" />
          <div className="pc-hills" />
        </>
      )}
      <span className="pc-greet">Grüße aus</span>
      <span className="pc-city">{c.de}</span>
    </div>
  );
}

/** Back of a postcard: your message on the left, stamp and Hedda's address on the right. */
export function PostcardBack({ city, lines, day, pending = 0 }) {
  const c = CITIES[city];
  return (
    <div className="pc-back">
      <div className="pc-msg">
        {lines.map((l, i) => (
          <p key={i} className="pc-line">{l}</p>
        ))}
        {Array.from({ length: pending }, (_, i) => (
          <p key={`p${i}`} className="pc-line pc-blank" aria-hidden="true" />
        ))}
      </div>
      <div className="pc-side">
        <div className="pc-postage" style={{ "--ink": INK[c.country] }}>
          <span>{c.de}</span>
        </div>
        {day != null && (
          <div className="pc-postmark">
            <InkStamp city={city} day={day} size={64} />
          </div>
        )}
        <div className="pc-address">
          <span>Hedda Lorenz</span>
          <span>Seestraße 4</span>
          <span>78462 Konstanz</span>
        </div>
      </div>
    </div>
  );
}

/** A rail ticket for a leg. */
export function Ticket({ from, to, train, price, day }) {
  const t = useT();
  const tr = TRAINS[train];
  return (
    <div className="ticket" role="group" aria-label={t("journey.ticketLabel", { from: CITIES[from].de, to: CITIES[to].de })}>
      <div className="ticket-top">
        <span className="ticket-kind">Fahrkarte</span>
        <span className="ticket-train">{tr.label}</span>
      </div>
      <div className="ticket-route">
        <div>
          <small>von</small>
          <b>{CITIES[from].de}</b>
        </div>
        <span className="ticket-arrow" aria-hidden="true">→</span>
        <div>
          <small>nach</small>
          <b>{CITIES[to].de}</b>
        </div>
      </div>
      <div className="ticket-foot">
        <span>{tr.de}</span>
        <span>Tag {day}</span>
        <b>{price},00 €</b>
      </div>
    </div>
  );
}

const KIND_DE = { receipt: "Kassenbon", menu: "Speisekarte", ticket: "Fahrkarte", announcement: "Durchsage", newspaper: "Zeitung", lyrics: "Liedtext", letter: "Brief", sign: "Schild" };

/** One of the documents from the suitcase. Tap a line for English. An announcement is heard before it is read. */
export function ItemDoc({ item }) {
  const t = useT();
  const [open, setOpen] = useState(() => new Set());
  const [heard, setHeard] = useState(item.kind !== "announcement");
  const toggle = (i) =>
    setOpen((o) => {
      const n = new Set(o);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  function listen() {
    speak(item.lines.map((l) => l.de).join(" "));
  }
  return (
    <article className={`doc doc-${item.kind}`} style={{ "--rot": `${seeded(item.title, 1.2)}deg` }}>
      <header className="doc-head">
        <span className="doc-kind">{KIND_DE[item.kind]}</span>
        <h3 className="doc-title">{item.title}</h3>
      </header>
      {item.kind === "announcement" && (
        <div className="doc-actions">
          <button type="button" className="doc-listen" onClick={listen}>
            <Icon name="volume" size={20} /> <T k="journey.listen" />
          </button>
          {!heard && (
            <button type="button" className="doc-reveal" onClick={() => setHeard(true)}>
              <T k="journey.showText" />
            </button>
          )}
        </div>
      )}
      {heard && (
        <ul className="doc-lines">
          {item.lines.map((l, i) => (
            <li key={i} className={l.total ? "doc-total" : undefined}>
              <button type="button" className="doc-line" onClick={() => toggle(i)} aria-expanded={open.has(i)}>
                <span className="doc-de">{l.de}</span>
                {l.price && <span className="doc-price">{l.price} €</span>}
                {open.has(i) && <span className="doc-en">{l.en}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {item.from && <footer className="doc-from">{item.kind === "receipt" ? item.from : `— ${item.from}`}</footer>}
      <p className="doc-hint muted small">{t("journey.tapLine")}</p>
    </article>
  );
}

/** Paper sound for handing an item over; kept here so every pick-up sounds the same. */
export const pickUp = () => play("paper");
