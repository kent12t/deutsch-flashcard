// Per-word extras keyed by wordKey: { p: priority 1–3, s: [[german, english], ...] }.
import classOne from "./a1-class-1";
import classTwo from "./a1-class-2";
import core from "./core";

export const EXTRAS = { ...classOne, ...classTwo, ...core };
