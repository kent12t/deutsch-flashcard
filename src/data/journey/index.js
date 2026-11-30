// Die Reise: episodes by city. A city without an episode shows "Fortsetzung folgt".
import berlin from "./berlin";
import hamburg from "./hamburg";
import leipzig from "./leipzig";
import koeln from "./koeln";
import frankfurt from "./frankfurt";
import muenchen from "./muenchen";
import salzburg from "./salzburg";
import wien from "./wien";
import innsbruck from "./innsbruck";
import graz from "./graz";
import zuerich from "./zuerich";
import basel from "./basel";
import bern from "./bern";
import luzern from "./luzern";
import bozen from "./bozen";
import vaduz from "./vaduz";
import luxemburg from "./luxemburg";
import konstanz from "./konstanz";

export { ITEMS } from "./items";
export const EPISODES = Object.fromEntries([berlin, hamburg, leipzig, koeln, frankfurt, muenchen, salzburg, wien, innsbruck, graz, zuerich, basel, bern, luzern, bozen, vaduz, luxemburg, konstanz].map((e) => [e.city, e]));
