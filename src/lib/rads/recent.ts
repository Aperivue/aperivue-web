/**
 * The calculators used last in this browser: names only, never findings.
 *
 * The pages are prerendered and hold a hidden link to every calculator in each place for recent ones.
 * A script in the head copies the stored names to <html> before the first paint, and the style sheet
 * below shows the links named there, so nothing moves after the page appears.
 */
export const RECENT_KEY = "rads-recent";
export const RECENT_ATTRIBUTE = "data-rads-recent";
const RECENT_MAX = 3;

/** The stored text, newest first, after one more calculator was used. */
export function addRecent(stored: string | null, slug: string): string {
  const others = (stored ?? "").split(" ").filter((s) => s && s !== slug);
  return [slug, ...others].slice(0, RECENT_MAX).join(" ");
}

/** The stored names that are still calculators of this site. */
export function knownRecent(stored: string | null, slugs: string[]): string {
  return (stored ?? "").split(" ").filter((s) => slugs.includes(s)).join(" ");
}

/** The same as knownRecent, as text for the head script. */
export function recentScript(slugs: string[]): string {
  return `(function(){try{var k=${JSON.stringify(slugs)},r=(localStorage.getItem("${RECENT_KEY}")||"").split(" ").filter(function(s){return k.indexOf(s)>-1}).join(" ");if(r)document.documentElement.setAttribute("${RECENT_ATTRIBUTE}",r)}catch(e){}})()`;
}

/** [data-recent-box] is a place for recent calculators, [data-recent="slug"] one item in it. */
export function recentCss(slugs: string[]): string {
  const shown = slugs.map((s) => `[${RECENT_ATTRIBUTE}~="${s}"] [data-recent="${s}"]`).join(",");
  return `[data-recent-box],[data-recent]{display:none}[${RECENT_ATTRIBUTE}] [data-recent-box],${shown}{display:flex}`;
}
