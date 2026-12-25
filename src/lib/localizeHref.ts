import type { Locale } from "@/app/[lang]/dictionaries";

const LOCALES: readonly Locale[] = ["en", "ko"];

/**
 * Adds the language of the page to an internal link that has none, so the reader is not sent
 * through the cookie redirect in proxy.ts. External links, anchors, relative links, links that
 * already carry a language, and file paths (a dot in the path) come back unchanged.
 */
export function localizeHref(href: string, lang: Locale): string {
  // "//host" is an external link without a scheme.
  if (!href.startsWith("/") || href.startsWith("//")) return href;

  // The rules look at the path only: a dot in a query or an anchor does not make it a file.
  const end = href.search(/[?#]/);
  const path = end === -1 ? href : href.slice(0, end);
  const rest = end === -1 ? "" : href.slice(end);

  if (path.includes(".")) return href;
  if (LOCALES.some((l) => path === `/${l}` || path.startsWith(`/${l}/`))) return href;

  return `/${lang}${path === "/" ? "" : path}${rest}`;
}
