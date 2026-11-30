// Suffix-based gender hints for German nouns.
// genderHint(word) → { text, exception } | null. Only fires for nouns with an article.

const rule = (art, suffixes, strength = "usually") => suffixes.map((s) => ({ art, suffix: s, strength }));

// Longer suffixes first so "-ment" wins over "-ent", "-schaft" over nothing, etc.
const RULES = [
  ...rule("die", ["ung", "heit", "keit", "schaft"], "always"),
  ...rule("die", ["ion", "tät", "ik", "ei", "ie", "ur", "enz", "anz"]),
  ...rule("das", ["chen", "lein", "tum"], "always"),
  ...rule("das", ["ment", "um", "ma"]),
  ...rule("der", ["ling", "ismus"], "always"),
  ...rule("der", ["or"]),
  // People-only suffixes (der Student, der Polizist): never flag things like "das Restaurant" as exceptions.
  ...rule("der", ["ist", "ant", "ent"]).map((r) => ({ ...r, people: true })),
].sort((a, b) => b.suffix.length - a.suffix.length);

const DER_TIME = [
  "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonnabend", "sonntag",
  "januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember",
  "frühling", "sommer", "herbst", "winter",
];

const MIN_STEM = 3; // "Tor", "Ei", "Tanz", "Raum" are too short to carry a suffix rule

export function genderHint(word) {
  if (!word || word.type !== "noun" || !word.art || word.plOnly) return null;
  const de = word.de.toLowerCase();
  const art = word.art;
  const name = `${art} ${word.de}`;

  if (DER_TIME.includes(de)) {
    if (art === "der") return { text: "Days, months and seasons are always der", exception: false };
    return { text: `Exception: days, months and seasons are der, but it's ${name}`, exception: true };
  }

  const hit = RULES.find((r) => de.endsWith(r.suffix) && de.length >= r.suffix.length + MIN_STEM && !(r.suffix === "um" && de.endsWith("aum")));
  if (hit) {
    if (hit.people) return hit.art === art ? { text: `-${hit.suffix} nouns for people are usually der`, exception: false } : null;
    if (hit.art === art) return { text: `-${hit.suffix} nouns are ${hit.strength} ${hit.art}`, exception: false };
    return { text: `Exception: -${hit.suffix} nouns are usually ${hit.art}, but it's ${name}`, exception: true };
  }

  // The weak "-e → die" rule is only worth showing when it flags an exception.
  // Skip nominalised adjectives/participles (der Studierende, der Deutsche), where the article follows the person.
  if (de.endsWith("e") && de.length >= 4 && art !== "die" && !/(nde|sche|te)$/.test(de)) {
    return { text: `Exception: most -e nouns are die, but it's ${name}`, exception: true };
  }
  return null;
}
