// Die Reise: episodes by city. A city without an episode shows "Fortsetzung folgt".
import berlin from "./berlin";
import hamburg from "./hamburg";
import leipzig from "./leipzig";

export { ITEMS } from "./items";
export const EPISODES = Object.fromEntries([berlin, hamburg, leipzig].map((e) => [e.city, e]));
