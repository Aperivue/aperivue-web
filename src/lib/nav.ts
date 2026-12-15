/** Site menu: one list for the header and the footer. */
export interface NavLabels {
  skills: string;
  rads: string;
  lectures: string;
  blog: string;
  about: string;
}

export function siteNav(lang: string, labels: NavLabels) {
  return [
    { href: `/${lang}/skills`, label: labels.skills },
    { href: `/${lang}/rads`, label: labels.rads },
    { href: `/${lang}/lectures`, label: labels.lectures },
    { href: `/${lang}/blog`, label: labels.blog },
    { href: `/${lang}/about`, label: labels.about },
  ];
}

/** A section's item stays current on the pages below it. */
export function isCurrentSection(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The old Tools page lives on as the tools section of the home page. */
export function retiredToolsPath(pathname: string, lang: string): string | null {
  return /^\/products\/?$/.test(pathname) ? `/${lang}#tools` : null;
}
