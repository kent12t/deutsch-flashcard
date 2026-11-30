// Die Reise: the illustrated route map. An inline SVG with a plain equirectangular projection of the
// cities' real lon/lat, the legs as rail lines, the cities as stations and the path taken drawn over
// it in ink. The coast and lakes are hand-simplified (no map data). See docs/journey.md.
import React from "react";
import { CITIES, LEGS, COUNTRIES } from "../data/journey/route";
import { INK } from "./paper";
import { levelOk } from "../lib/journey";
import { useT } from "../lib/i18n";

const LON0 = 5.4, LON1 = 17.4, LAT0 = 46.2, LAT1 = 54.4;
const K = 50; // px per degree of latitude
const KX = K * Math.cos((50 * Math.PI) / 180); // px per degree of longitude, at the map's middle
const PAD = 22;
const W = Math.round((LON1 - LON0) * KX + PAD * 2);
const H = Math.round((LAT1 - LAT0) * K + PAD * 2);
const px = (lon, lat) => [PAD + (lon - LON0) * KX, PAD + (LAT1 - lat) * K];
const pts = (list) => list.map(([lo, la]) => px(lo, la).map((n) => n.toFixed(1)).join(",")).join(" ");

// Hand-simplified North Sea and Baltic coast, and the lakes.
const COAST = [
  [[6.7, 54.4], [6.95, 53.4], [7.8, 53.7], [8.5, 53.95], [8.9, 54.35], [8.7, 54.4]],
  [[9.7, 54.4], [10.15, 54.35], [10.8, 54.1], [11.3, 54.0], [12.1, 54.18], [12.9, 54.4], [13.6, 54.4]],
];
const LAKES = [
  { name: "Bodensee", c: [9.35, 47.6], rx: 0.5, ry: 0.1, rot: -25 },
  { name: "Zürichsee", c: [8.74, 47.25], rx: 0.2, ry: 0.05, rot: -35 },
];

// Where each city's name sits: [dx, dy, anchor, leader?]. Crowded Switzerland needs hand placing.
const LABEL = {
  zuerich: [-20, -30, "end", true], konstanz: [8, -7, "start"], luzern: [-2, 19, "middle"], bern: [-8, 4, "end"], basel: [-8, -4, "end"],
  vaduz: [8, 14, "start"], innsbruck: [9, 16, "start"], bozen: [8, 4, "start"], luxemburg: [8, 4, "start"], koeln: [-8, 4, "end"],
  frankfurt: [8, 4, "start"], hamburg: [0, -10, "middle"], berlin: [0, -10, "middle"], leipzig: [8, 4, "start"],
  muenchen: [8, 4, "start"], salzburg: [8, 4, "start"], wien: [0, -10, "middle"], graz: [8, 4, "start"],
};

const ids = Object.keys(CITIES);

/** Plain-text route so far: "Berlin (Tag 1) → Hamburg (Tag 4) …". Also the map's text alternative. */
export function routeText(path) {
  return path.map((p) => `${CITIES[p.city].de} (${p.day})`).join(" → ");
}

/**
 * @param {{ journey: object, level: string, onPick?: (city: string) => void }} props
 * `onPick` is called for a station you can reach from where you are; omit it for a read-only map.
 */
export default function RouteMap({ journey: j, level, onPick }) {
  const t = useT();
  const visited = new Set(j.stamps.map((s) => s.city));
  const reach = new Set();
  if (!j.ride && !j.finished) for (const l of LEGS) (l.a === j.city ? reach.add(l.b) : l.b === j.city && reach.add(l.a));

  const status = (c) => (c === j.city ? "here" : visited.has(c) ? "seen" : !levelOk(CITIES[c].level, level) ? "locked" : "open");
  const alt = t("journey.mapAlt", { n: visited.size, total: ids.length, city: CITIES[j.city].de });

  return (
    <figure className="jr-map">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={alt} className="jr-map-svg">
        <g aria-hidden="true" className="jr-map-land">
          {COAST.map((c, i) => (
            <polyline key={i} points={pts(c)} />
          ))}
          {LAKES.map((l) => {
            const [x, y] = px(...l.c);
            return <ellipse key={l.name} cx={x} cy={y} rx={l.rx * KX} ry={l.ry * K} transform={`rotate(${l.rot} ${x} ${y})`} className="jr-map-lake" />;
          })}
        </g>

        <g aria-hidden="true" className="jr-map-rails">
          {LEGS.map((l) => {
            const [x1, y1] = px(CITIES[l.a].lon, CITIES[l.a].lat);
            const [x2, y2] = px(CITIES[l.b].lon, CITIES[l.b].lat);
            return <line key={`${l.a}-${l.b}`} x1={x1} y1={y1} x2={x2} y2={y2} className={!j.ride && !j.finished && (j.city === l.a || j.city === l.b) ? "near" : ""} />;
          })}
        </g>

        <g aria-hidden="true" className="jr-map-path">
          {j.path.slice(1).map((p, i) => {
            const [x1, y1] = px(CITIES[j.path[i].city].lon, CITIES[j.path[i].city].lat);
            const [x2, y2] = px(CITIES[p.city].lon, CITIES[p.city].lat);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
        </g>

        {ids.map((c) => {
          const city = CITIES[c];
          const [x, y] = px(city.lon, city.lat);
          const st = status(c);
          const go = onPick && reach.has(c);
          const [dx, dy, anchor, leader] = LABEL[c] || [8, 4, "start"];
          const label = `${city.de}, ${COUNTRIES[city.country].de}, ${t(`journey.map.${st}`, { level: city.level })}${go ? `, ${t("journey.mapOpen")}` : ""}`;
          const props = go
            ? { role: "button", tabIndex: 0, "aria-label": label, onClick: () => onPick(c), onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(c)) }
            : { role: "img", "aria-label": label };
          return (
            <g key={c} className={`jr-st ${st} ${go ? "go" : ""}`} style={{ "--ink-c": INK[city.country] }} {...props}>
              {go && <circle cx={x} cy={y} r="16" className="jr-st-hit" />}
              {st === "here" && <circle cx={x} cy={y} r="11" className="jr-st-ring" />}
              <circle cx={x} cy={y} r={st === "here" ? 6.5 : 5} className="jr-st-dot" />
              {st === "seen" && <path d={`M${x - 2.4} ${y} l1.7 1.8 l3.2 -3.6`} className="jr-st-tick" />}
              {leader && <line x1={x} y1={y} x2={x + dx + (anchor === "end" ? 3 : -3)} y2={y + dy + 3} className="jr-st-leader" />}
              <text x={x + dx} y={y + dy} textAnchor={anchor} className="jr-st-name" aria-hidden="true">{city.de}</text>
            </g>
          );
        })}
      </svg>

      <figcaption className="jr-map-cap">
        <ul className="jr-map-key" aria-hidden="true">
          <li className="seen"><i /> <span>{t("journey.map.seen")}</span></li>
          <li className="here"><i /> <span>{t("journey.map.here")}</span></li>
          <li className="locked"><i /> <span>{t("journey.map.lockedKey")}</span></li>
        </ul>
        <details className="jr-map-route">
          <summary>{t("journey.mapRoute")}</summary>
          <p>{routeText(j.path)}</p>
        </details>
      </figcaption>
    </figure>
  );
}
