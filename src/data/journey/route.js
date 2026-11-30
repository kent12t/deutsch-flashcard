// Die Reise: the rail network. See docs/journey.md.
// A city links to a curriculum unit (its scene and train rides use that unit's words)
// and has a CEFR level: a leg into it needs the learner to be at that level.
// lon/lat are real, for the map; country picks the passport page and stamp shape.

export const START = "berlin";
export const FINISH = "konstanz";
export const DAYS = 80;
export const START_MONEY = 60;
/** Days spent in a city for its episode (choices can change it). */
export const STAY_DAYS = 3;
/** Days spent passing through a city whose episode is done. */
export const PASS_DAYS = 1;

export const COUNTRIES = {
  DE: { de: "Deutschland", en: "Germany", shape: "circle" },
  AT: { de: "Österreich", en: "Austria", shape: "oval" },
  CH: { de: "Schweiz", en: "Switzerland", shape: "rect" },
  IT: { de: "Südtirol", en: "South Tyrol", shape: "hex" },
  LI: { de: "Liechtenstein", en: "Liechtenstein", shape: "rect" },
  LU: { de: "Luxemburg", en: "Luxembourg", shape: "circle" },
};

export const CITIES = {
  berlin: { de: "Berlin", country: "DE", level: "A1", unit: "q3", lon: 13.4, lat: 52.52 },
  hamburg: { de: "Hamburg", country: "DE", level: "A1", unit: "family", lon: 10.0, lat: 53.55 },
  leipzig: { de: "Leipzig", country: "DE", level: "A1", unit: "q2", lon: 12.37, lat: 51.34 },
  koeln: { de: "Köln", country: "DE", level: "A1", unit: "home", lon: 6.96, lat: 50.94 },
  frankfurt: { de: "Frankfurt", country: "DE", level: "A2", unit: "travel", lon: 8.68, lat: 50.11 },
  muenchen: { de: "München", country: "DE", level: "A2", unit: "shopping", lon: 11.58, lat: 48.14 },
  salzburg: { de: "Salzburg", country: "AT", level: "A2", unit: "freetime", lon: 13.04, lat: 47.8 },
  wien: { de: "Wien", country: "AT", level: "A2", unit: "feelings", lon: 16.37, lat: 48.21 },
  innsbruck: { de: "Innsbruck", country: "AT", level: "A2", unit: "weather", lon: 11.4, lat: 47.27 },
  graz: { de: "Graz", country: "AT", level: "A2", unit: "career", lon: 15.44, lat: 47.07 },
  zuerich: { de: "Zürich", country: "CH", level: "B1", unit: "media", lon: 8.54, lat: 47.37 },
  basel: { de: "Basel", country: "CH", level: "B1", unit: "society", lon: 7.59, lat: 47.56 },
  bern: { de: "Bern", country: "CH", level: "B1", unit: "education", lon: 7.45, lat: 46.95 },
  luzern: { de: "Luzern", country: "CH", level: "B1", unit: "environment", lon: 8.31, lat: 47.05 },
  bozen: { de: "Bozen", country: "IT", level: "B1", unit: "relationships", lon: 11.35, lat: 46.5 },
  vaduz: { de: "Vaduz", country: "LI", level: "B1", unit: "society", lon: 9.52, lat: 47.14 },
  luxemburg: { de: "Luxemburg", country: "LU", level: "B1", unit: "career", lon: 6.13, lat: 49.61 },
  konstanz: { de: "Konstanz", country: "DE", level: "B1", unit: "environment", lon: 9.17, lat: 47.66 },
};

/**
 * Train types. `ride` is how the journey is spent: a practice session of `questions`
 * from the destination's unit, or a review of due words (`review: true`, the night train).
 */
export const TRAINS = {
  ICE: { label: "ICE", de: "Schnellzug", en: "high-speed train", days: 1, ride: { questions: 8 } },
  RJ: { label: "RJ", de: "Railjet", en: "high-speed train", days: 1, ride: { questions: 8 } },
  IC: { label: "IC", de: "Intercity", en: "intercity train", days: 2, ride: { questions: 12 } },
  RE: { label: "RE", de: "Regionalzug", en: "regional train", days: 2, ride: { questions: 12 } },
  NJ: { label: "NJ", de: "Nachtzug", en: "night train", days: 1, ride: { questions: 12, review: true } },
  BUS: { label: "Bus", de: "Fernbus", en: "long-distance coach", days: 2, ride: { questions: 10 } },
};

// [from, to, { train: price € }]. Legs run both ways.
const L = (a, b, trains) => ({ a, b, trains });
export const LEGS = [
  L("berlin", "hamburg", { ICE: 39, IC: 19, BUS: 9 }),
  L("berlin", "leipzig", { ICE: 29, RE: 12, BUS: 8 }),
  L("berlin", "wien", { NJ: 49 }),
  L("hamburg", "leipzig", { IC: 25, BUS: 12 }),
  L("hamburg", "koeln", { ICE: 45, IC: 24, BUS: 14 }),
  L("leipzig", "frankfurt", { ICE: 39, BUS: 14 }),
  L("leipzig", "muenchen", { ICE: 45, NJ: 35 }),
  L("koeln", "frankfurt", { ICE: 29, RE: 15 }),
  L("koeln", "luxemburg", { RE: 19, BUS: 10 }),
  L("frankfurt", "muenchen", { ICE: 45, BUS: 15 }),
  L("frankfurt", "basel", { ICE: 39, BUS: 18 }),
  L("luxemburg", "basel", { IC: 29, BUS: 16 }),
  L("muenchen", "salzburg", { RJ: 29, RE: 14 }),
  L("muenchen", "innsbruck", { RJ: 29, RE: 14 }),
  L("salzburg", "wien", { RJ: 29, BUS: 10 }),
  L("salzburg", "graz", { IC: 25, BUS: 12 }),
  L("wien", "graz", { RJ: 25, BUS: 9 }),
  L("salzburg", "innsbruck", { RJ: 25, BUS: 12 }),
  L("innsbruck", "bozen", { RE: 15, BUS: 10 }),
  L("innsbruck", "vaduz", { RJ: 25, BUS: 12 }),
  L("innsbruck", "zuerich", { RJ: 39, NJ: 35 }),
  L("vaduz", "zuerich", { RE: 15, BUS: 9 }),
  L("vaduz", "konstanz", { RE: 15, BUS: 9 }),
  L("zuerich", "basel", { IC: 25 }),
  L("zuerich", "luzern", { IC: 19 }),
  L("luzern", "bern", { IC: 19 }),
  L("bern", "basel", { IC: 25 }),
  L("zuerich", "konstanz", { RE: 15, BUS: 9 }),
];
