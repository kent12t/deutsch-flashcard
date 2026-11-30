// Die Reise: episodes by city. A city without an episode shows "Fortsetzung folgt".
import berlin from "./berlin";
import hamburg from "./hamburg";
import leipzig from "./leipzig";
import koeln from "./koeln";
import frankfurt from "./frankfurt";
import muenchen from "./muenchen";

export { ITEMS } from "./items";
export const EPISODES = Object.fromEntries([berlin, hamburg, leipzig, koeln, frankfurt, muenchen].map((e) => [e.city, e]));
