// Die Reise: the route map, drawn as an old folded railway map lying on the page.
// A plain equirectangular projection of the cities' real lon/lat. Countries, coast, lakes, rivers and
// the Alps are hand-simplified (no map data dependency). Legs are tracks with sleepers, the path taken is
// inked over them by hand, visited stations carry a small stamp. See docs/journey.md, "Route map".
import React, { useId } from "react";
import { CITIES, LEGS, COUNTRIES, FINISH } from "../data/journey/route";
import { INK, seeded } from "./paper";
import { levelOk } from "../lib/journey";
import { useT } from "../lib/i18n";

const LON0 = 5.4, LON1 = 17.4, LAT0 = 46.2, LAT1 = 54.4;
const K = 50; // px per degree of latitude
const KX = K * Math.cos((50 * Math.PI) / 180); // px per degree of longitude, at the map's middle
const PAD = 22;
const W = Math.round((LON1 - LON0) * KX + PAD * 2);
const H = Math.round((LAT1 - LAT0) * K + PAD * 2);
const px = (lon, lat) => [PAD + (lon - LON0) * KX, PAD + (LAT1 - lat) * K];
const f = (n) => n.toFixed(1);
const poly = (list) => list.map(([lo, la]) => px(lo, la).map(f).join(",")).join(" ");
/** A smooth path through the points (Catmull-Rom as cubic Béziers), for coasts and rivers. */
function smooth(list, close = false) {
  const p = list.map(([lo, la]) => px(lo, la));
  const at = (i) => p[close ? (i + p.length) % p.length : Math.max(0, Math.min(p.length - 1, i))];
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  const n = close ? p.length : p.length - 1;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return close ? `${d} Z` : d;
}

// ── Hand-simplified geography (lon, lat) ────────────────────────────
const LAND = {
  DE: [
    [6.9, 53.4], [7.1, 52.6], [6.7, 52.45], [6.0, 51.85], [6.2, 51.4], [5.95, 51.0], [6.05, 50.7], [6.4, 50.3], [6.1, 50.1], [6.5, 49.8],
    [6.36, 49.45], [6.7, 49.2], [7.6, 49.05], [8.2, 48.97], [7.8, 48.5], [7.55, 47.6], [8.2, 47.6], [8.6, 47.75], [9.0, 47.7], [9.7, 47.55],
    [10.2, 47.3], [10.98, 47.42], [12.2, 47.6], [13.0, 47.5], [12.8, 47.95], [12.9, 48.25], [13.45, 48.55], [13.8, 48.75], [12.6, 49.5],
    [12.1, 50.3], [12.6, 50.4], [13.5, 50.7], [14.3, 50.9], [14.8, 50.85], [15.0, 51.2], [14.6, 51.8], [14.7, 52.6], [14.15, 52.9], [14.4, 53.3],
    [14.2, 53.9], [13.8, 54.15], [13.4, 54.6], [12.4, 54.45], [11.0, 54.0], [10.8, 54.1], [10.15, 54.45], [10.0, 54.8], [8.7, 54.9],
    [8.9, 54.3], [8.9, 53.85], [8.4, 53.6], [8.1, 53.5], [7.5, 53.7],
  ],
  AT: [
    [9.55, 47.5], [9.6, 47.05], [10.2, 46.85], [10.45, 46.95], [11.0, 46.77], [12.2, 47.08], [12.4, 46.7], [13.7, 46.52], [14.6, 46.42],
    [15.6, 46.7], [16.1, 46.85], [16.5, 47.0], [16.45, 47.5], [17.1, 47.75], [16.95, 48.1], [16.95, 48.6], [16.0, 48.75], [15.0, 49.0],
    [14.7, 48.6], [13.8, 48.75], [13.45, 48.55], [12.9, 48.25], [12.8, 47.95], [13.0, 47.5], [12.2, 47.6], [10.98, 47.42], [10.2, 47.3], [9.7, 47.55],
  ],
  CH: [
    [7.55, 47.6], [8.2, 47.6], [8.6, 47.75], [9.0, 47.7], [9.55, 47.5], [9.47, 47.05], [9.9, 46.9], [10.45, 46.95], [10.1, 46.6], [10.05, 46.25],
    [9.0, 45.9], [8.4, 46.3], [7.9, 45.95], [7.0, 45.9], [6.8, 46.4], [6.1, 46.2], [6.1, 46.6], [6.95, 47.3], [7.0, 47.45],
  ],
  IT: [[10.45, 46.95], [11.0, 46.77], [12.2, 47.08], [12.4, 46.7], [11.9, 46.45], [11.6, 46.15], [11.0, 46.2], [10.4, 46.6]],
  LI: [[9.47, 47.05], [9.62, 47.06], [9.62, 47.27], [9.53, 47.27]],
  LU: [[5.8, 49.55], [6.37, 49.45], [6.5, 49.8], [6.1, 50.15], [5.75, 50.0]],
};
const SEAS = [
  // North Sea, following the coast from the Dutch side to Schleswig-Holstein
  [[5.0, 55.0], [5.0, 53.45], [6.0, 53.45], [6.9, 53.4], [7.5, 53.7], [8.1, 53.5], [8.4, 53.6], [8.9, 53.85], [8.9, 54.3], [8.7, 54.9], [8.6, 55.0]],
  // Baltic
  [[10.0, 55.0], [10.0, 54.8], [10.15, 54.45], [10.8, 54.1], [11.0, 54.0], [12.4, 54.45], [13.4, 54.6], [13.8, 54.15], [14.2, 53.9], [15.5, 54.15], [16.6, 54.5], [17.6, 54.7], [17.6, 55.0]],
];
const LAKES = [
  { c: [9.35, 47.6], rx: 0.5, ry: 0.1, rot: -25 },
  { c: [8.74, 47.25], rx: 0.2, ry: 0.045, rot: -35 },
  { c: [6.55, 46.42], rx: 0.4, ry: 0.07, rot: -12 },
];
const RIVERS = [
  // Rhein
  [[9.55, 47.48], [8.6, 47.62], [7.6, 47.57], [7.8, 48.5], [8.4, 49.3], [8.27, 50.0], [7.6, 50.35], [6.96, 50.94], [6.6, 51.5], [6.1, 51.85]],
  // Donau
  [[8.5, 47.95], [10.0, 48.4], [11.4, 48.75], [12.1, 49.02], [13.45, 48.57], [14.3, 48.3], [15.6, 48.4], [16.37, 48.22], [17.1, 48.12]],
  // Elbe
  [[14.3, 50.8], [13.7, 51.05], [12.6, 51.85], [11.7, 52.6], [10.9, 53.3], [10.0, 53.55], [8.9, 53.85]],
];
const COUNTRY_LABEL = { DE: [9.75, 52.1], AT: [14.35, 46.72], CH: [7.75, 46.4] };
const SEA_LABEL = [["Nordsee", 6.5, 54.05], ["Ostsee", 11.7, 54.27]];

// Where each city's name sits: [dx, dy, anchor, leader?]. Crowded Switzerland needs hand placing.
const LABEL = {
  zuerich: [-20, -30, "end", true], konstanz: [9, -8, "start"], luzern: [-2, 20, "middle"], bern: [-9, 4, "end"], basel: [-9, -4, "end"],
  vaduz: [9, 15, "start"], innsbruck: [10, 17, "start"], bozen: [10, 4, "start"], luxemburg: [10, 4, "start"], koeln: [-10, 4, "end"],
  frankfurt: [10, 4, "start"], hamburg: [0, -12, "middle"], berlin: [0, -12, "middle"], leipzig: [10, 4, "start"],
  muenchen: [10, 4, "start"], salzburg: [9, 5, "start"], wien: [0, -12, "middle"], graz: [9, 5, "start"],
};

const ids = Object.keys(CITIES);
const at = (c) => px(CITIES[c].lon, CITIES[c].lat);

function distToSeg([x, y], [x1, y1], [x2, y2]) {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x1 - t * dx, y - y1 - t * dy);
}

// Little peaks for the Alps, on a jittered grid, kept clear of stations and tracks. Fixed: computed once.
const PEAKS = (() => {
  const out = [];
  for (let lat = 46.35; lat < 47.5; lat += 0.27) {
    for (let lon = 6.9; lon < 15.2; lon += 0.48) {
      const lo = lon + seeded(`${lon}|${lat}`, 0.16), la = lat + seeded(`${lat}|${lon}`, 0.08);
      if (lon < 9.8 && la > 47.0) continue; // the Swiss plateau is not the Alps
      if (lon > 13.5 && la > 47.2) continue;
      const p = px(lo, la);
      if (ids.some((c) => Math.hypot(p[0] - at(c)[0], p[1] - at(c)[1]) < 20)) continue;
      if (LEGS.some((l) => distToSeg(p, at(l.a), at(l.b)) < 8)) continue;
      // keep the country names clear
      if (Object.values(COUNTRY_LABEL).some(([clo, cla]) => { const [x, y] = px(clo, cla); return Math.abs(p[0] - x) < 58 && p[1] > y - 16 && p[1] < y + 8; })) continue;
      out.push(p);
    }
  }
  return out;
})();

/** A hand-inked segment: a gentle curve with a fixed wobble, so the route reads as drawn with a pen. */
function inked(a, b, key) {
  const [x1, y1] = at(a), [x2, y2] = at(b);
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const bend = seeded(key, Math.min(10, len * 0.09));
  const mx = (x1 + x2) / 2 - ((y2 - y1) / len) * bend, my = (y1 + y2) / 2 + ((x2 - x1) / len) * bend;
  return `M${f(x1)} ${f(y1)} Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}`;
}

/** Plain-text route so far: "Berlin (1) → Hamburg (4) …". Also the map's text alternative. */
export function routeText(path) {
  return path.map((p) => `${CITIES[p.city].de} (${p.day})`).join(" → ");
}

/**
 * @param {{ journey: object, level: string, onPick?: (city: string) => void }} props
 * `onPick` is called for a station you can reach from where you are; omit it for a read-only map.
 */
export default function RouteMap({ journey: j, level, onPick }) {
  const t = useT();
  const uid = useId().replace(/:/g, "");
  const visited = new Set(j.stamps.map((s) => s.city));
  const reach = new Set();
  const moving = !j.ride && !j.finished;
  if (moving) for (const l of LEGS) (l.a === j.city ? reach.add(l.b) : l.b === j.city && reach.add(l.a));

  const status = (c) => (c === j.city ? "here" : visited.has(c) ? "seen" : !levelOk(CITIES[c].level, level) ? "locked" : "open");
  const alt = t("journey.mapAlt", { n: visited.size, total: ids.length, city: CITIES[j.city].de });
  const [cx, cy] = px(16.55, 51.25); // compass, in the empty corner over Bohemia
  const km100 = (100 / 111) * K;

  return (
    <figure className="jr-map">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={alt} className="jr-map-svg">
        <defs>
          <pattern id={`${uid}-waves`} width="16" height="9" patternUnits="userSpaceOnUse">
            <path d="M1 6 q3.5 -3.2 7 0 t7 0" className="jr-map-wave" />
          </pattern>
          <clipPath id={`${uid}-clip`}>
            <rect x="8" y="8" width={W - 16} height={H - 16} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${uid}-clip)`} aria-hidden="true">
          {SEAS.map((s, i) => (
            <g key={i}>
              <polygon points={poly(s)} className="jr-map-sea" />
              <polygon points={poly(s)} fill={`url(#${uid}-waves)`} />
            </g>
          ))}
          {Object.entries(LAND).map(([c, pts]) => (
            <path key={c} d={smooth(pts, true)} className="jr-map-land" style={{ "--ink-c": INK[c] }} />
          ))}
          {RIVERS.map((r, i) => (
            <path key={i} d={smooth(r)} className="jr-map-river" />
          ))}
          {LAKES.map((l, i) => {
            const [x, y] = px(...l.c);
            return <ellipse key={i} cx={x} cy={y} rx={l.rx * KX} ry={l.ry * K} transform={`rotate(${l.rot} ${x} ${y})`} className="jr-map-lake" />;
          })}
          {PEAKS.map(([x, y], i) => (
            <path key={i} d={`M${f(x - 5)} ${f(y + 3)} L${f(x)} ${f(y - 4)} L${f(x + 5)} ${f(y + 3)} M${f(x - 1.6)} ${f(y - 1.6)} L${f(x)} ${f(y - 0.6)} L${f(x + 1.6)} ${f(y - 1.6)}`} className="jr-map-peak" />
          ))}
          {Object.entries(COUNTRY_LABEL).map(([c, ll]) => {
            const [x, y] = px(...ll);
            return <text key={c} x={x} y={y} className="jr-map-country" textAnchor="middle">{COUNTRIES[c].de.toUpperCase()}</text>;
          })}
          {SEA_LABEL.map(([name, lo, la]) => {
            const [x, y] = px(lo, la);
            return <text key={name} x={x} y={y} className="jr-map-seaname" textAnchor="middle">{name}</text>;
          })}
        </g>

        {/* the network: tracks with sleepers; the ones out of the current city darker */}
        <g aria-hidden="true" className="jr-map-rails">
          {LEGS.map((l) => {
            const [x1, y1] = at(l.a), [x2, y2] = at(l.b);
            const near = moving && (j.city === l.a || j.city === l.b);
            return (
              <g key={`${l.a}-${l.b}`} className={near ? "near" : ""}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="jr-rail-ties" />
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="jr-rail" />
              </g>
            );
          })}
        </g>

        {/* the route taken, inked by hand, and the leg being travelled */}
        <g aria-hidden="true" className="jr-map-path">
          {j.path.slice(1).map((p, i) => (
            <path key={i} d={inked(j.path[i].city, p.city, `${i}${p.city}`)} />
          ))}
          {j.ride && <path d={inked(j.city, j.ride.to, `ride${j.ride.to}`)} className="riding" />}
        </g>

        {ids.map((c) => {
          const city = CITIES[c];
          const [x, y] = at(c);
          const st = status(c);
          const go = onPick && reach.has(c);
          const [dx, dy, anchor, leader] = LABEL[c] || [10, 4, "start"];
          const label = `${city.de}, ${COUNTRIES[city.country].de}, ${t(`journey.map.${st}`, { level: city.level })}${go ? `, ${t("journey.mapOpen")}` : ""}`;
          const props = go
            ? { role: "button", tabIndex: 0, "aria-label": label, onClick: () => onPick(c), onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(c)) }
            : { role: "img", "aria-label": label };
          return (
            <g key={c} className={`jr-st ${st} ${go ? "go" : ""} ${c === FINISH ? "finish" : ""}`} style={{ "--ink-c": INK[city.country], "--rot": `${seeded(c, 20)}deg` }} {...props}>
              {go && <circle cx={x} cy={y} r="17" className="jr-st-hit" />}
              {leader && <line x1={x} y1={y} x2={x + dx + (anchor === "end" ? 3 : -3)} y2={y + dy + 3} className="jr-st-leader" />}
              {c === FINISH && <circle cx={x} cy={y} r="9.5" className="jr-st-goal" />}
              <circle cx={x} cy={y} r="5.6" className="jr-st-token" />
              <circle cx={x} cy={y} r="2.4" className="jr-st-core" />
              {st === "seen" && (
                <g className="jr-st-stamp" style={{ transformOrigin: `${f(x)}px ${f(y)}px` }}>
                  <circle cx={x} cy={y} r="9" />
                  <circle cx={x} cy={y} r="11.2" strokeDasharray="1.5 2.2" />
                </g>
              )}
              {go && <circle cx={x} cy={y} r="9" className="jr-st-reach" />}
              {st === "here" && (
                <>
                  <circle cx={x} cy={y} r="10" className="jr-st-ring" style={{ transformOrigin: `${f(x)}px ${f(y)}px` }} />
                  <path d={`M${f(x)} ${f(y - 3)} c-5.5 -7 -8.5 -10.5 -8.5 -14.5 a8.5 8.5 0 1 1 17 0 c0 4 -3 7.5 -8.5 14.5 z`} className="jr-st-pin" />
                  <circle cx={x} cy={y - 17.5} r="3.2" className="jr-st-pin-dot" />
                </>
              )}
              <text x={x + dx} y={y + dy} textAnchor={anchor} className="jr-st-name" aria-hidden="true">{city.de}</text>
            </g>
          );
        })}

        {/* cartouche, compass rose and scale */}
        <g aria-hidden="true" className="jr-map-furniture">
          <rect x="8" y="8" width={W - 16} height={H - 16} className="jr-map-neat" />
          <rect x="12" y="12" width={W - 24} height={H - 24} className="jr-map-neat thin" />
          <g transform={`translate(${W - 136} 22)`}>
            <rect width="116" height="40" className="jr-map-cartouche" />
            <rect x="3" y="3" width="110" height="34" className="jr-map-neat thin" />
            <text x="58" y="19" textAnchor="middle" className="jr-map-title">Heddas Route</text>
            <text x="58" y="31" textAnchor="middle" className="jr-map-sub">Berlin–Bodensee 1974</text>
          </g>
          <g transform={`translate(${f(cx)} ${f(cy)})`}>
            <circle r="17" className="jr-map-compass-ring" />
            <path d="M0 -15 L3.4 0 L0 15 L-3.4 0 Z" className="jr-map-compass-ns" />
            <path d="M0 -15 L3.4 0 L-3.4 0 Z" className="jr-map-compass-n" />
            <path d="M-12 0 L0 -2.6 L12 0 L0 2.6 Z" className="jr-map-compass-ew" />
            <text y="-20" textAnchor="middle" className="jr-map-sub">N</text>
          </g>
          <g transform={`translate(${f(cx - km100 / 2)} ${f(cy + 34)})`}>
            <rect width={km100 / 2} height="3.5" className="jr-map-scale dark" />
            <rect x={km100 / 2} width={km100 / 2} height="3.5" className="jr-map-scale" />
            <text x={km100 / 2} y="13" textAnchor="middle" className="jr-map-sub">100 km</text>
          </g>
        </g>
      </svg>

      <figcaption className="jr-map-cap">
        <ul className="jr-map-key" aria-hidden="true">
          <li className="route"><i /> <span>{t("journey.mapRouteKey")}</span></li>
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
