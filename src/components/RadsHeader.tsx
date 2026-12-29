"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AperivueLogo from "./AperivueLogo";
import { LocaleSwitcher } from "./Header";
import { isCurrentSection } from "@/lib/nav";

/** Name of a group above its calculators. */
const GROUP = "hidden px-1.5 pt-2.5 text-[13px] leading-none text-white/75 lg:block xl:px-2";

/** Header of the RADS calculators: they read as one app inside the Aperivue site. */
export default function RadsHeader({
  lang,
  label,
  siteLabel,
  siteLinks,
  allLabel,
  recentLabel,
  recentShort,
  listLabel,
  regions,
}: {
  lang: string;
  label: string;
  siteLabel: string;
  /** The other sections of the main site. */
  siteLinks: { href: string; label: string }[];
  allLabel: string;
  recentLabel: string;
  /** The same for the narrow row on a phone. */
  recentShort: string;
  /** Stands above the link to the index, as the region names stand above theirs. */
  listLabel: string;
  /** The calculators by region, always in the same order. */
  regions: { id: string; name: string; tabs: { slug: string; name: string }[] }[];
}) {
  const pathname = usePathname();
  const tabs = regions.flatMap((region) => region.tabs);
  const rowRef = useRef<HTMLUListElement>(null);

  // On a phone the row does not wrap and is wider than the screen: bring the open calculator into view.
  useEffect(() => {
    const row = rowRef.current;
    // A recent calculator is in the row twice; the first link that is shown counts.
    const tab = [...(row?.querySelectorAll<HTMLElement>('[aria-current="page"]') ?? [])].find((el) => el.offsetWidth > 0);
    if (!row || !tab) return;
    // The recent ones stand at the start of the row: go back there, then move only as far as needed, so that
    // their label stays. The header is kept between pages, so the row may still be scrolled to its far end.
    if (tab.closest("[data-recent]")) {
      row.scrollLeft = 0;
      row.scrollLeft += Math.max(0, tab.getBoundingClientRect().right - row.getBoundingClientRect().right);
      return;
    }
    // Otherwise start the row at the calculator before it, so that no name is cut at the left edge.
    const links = [...row.querySelectorAll<HTMLElement>("a")].filter((el) => el.offsetWidth > 0);
    const first = links[Math.max(0, links.indexOf(tab) - 1)];
    row.scrollLeft += first.getBoundingClientRect().left - row.getBoundingClientRect().left;
  }, [pathname]);

  // The phone list belongs to the page it was opened on, so it closes when a link in it is followed.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      toggleRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenOn(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const root = `/${lang}/rads`;
  const tabLink = (slug: string, name: string) => {
    const href = slug ? `${root}/${slug}` : root;
    // The index tab is current only on the index itself.
    const active = slug ? isCurrentSection(pathname, href) : pathname === href;
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-12 items-center whitespace-nowrap border-b-2 px-2.5 text-sm font-medium transition-colors md:min-h-9 md:px-2 lg:px-1.5 xl:px-2 xl:text-[15px] ${
          active
            ? "border-primary text-primary md:border-white md:text-white"
            : "border-transparent text-foreground/70 hover:text-foreground md:text-white/85 md:hover:text-white"
        }`}
      >
        {name}
      </Link>
    );
  };

  const panelLink = (slug: string, name: string) => {
    const href = `${root}/${slug}`;
    const active = isCurrentSection(pathname, href);
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        onClick={() => setOpenOn(null)}
        className={`flex min-h-11 items-center font-semibold ${active ? "text-primary" : ""}`}
      >
        {name}
      </Link>
    );
  };

  return (
    <>
      <header className="bg-surface">
        <div className="mx-auto flex min-h-12 max-w-6xl items-center gap-x-6 px-6">
          <Link
            href={root}
            aria-label="Aperivue RADS"
            className="flex min-h-12 shrink-0 items-center gap-1.5 transition-opacity hover:opacity-80"
          >
            <AperivueLogo variant="full" size="sm" />
            <span className="text-base font-semibold tracking-tight">RADS</span>
          </Link>

          {/* On a phone the recent calculators are the first names in the row below. */}
          <div className="hidden md:block">
            <div data-recent-box className="items-center gap-x-1 border-l border-border pl-5">
              <span className="mr-2 whitespace-nowrap text-sm text-foreground/70">{recentLabel}</span>
              <ul className="flex">
                {tabs.map((tab) => {
                  const href = `${root}/${tab.slug}`;
                  const active = isCurrentSection(pathname, href);
                  return (
                    <li key={tab.slug} data-recent={tab.slug}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className="flex min-h-12 items-center whitespace-nowrap px-2 font-semibold text-primary hover:underline"
                      >
                        {tab.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <nav aria-label="Aperivue" className="ml-auto">
            <ul className="flex items-center gap-x-4 text-sm text-foreground/70 xl:text-xs">
              <li>
                <Link href={`/${lang}`} className="flex min-h-11 items-center whitespace-nowrap hover:text-primary">
                  {siteLabel}
                </Link>
              </li>
              {siteLinks.map((link) => (
                <li key={link.href} className="hidden xl:block">
                  <Link href={link.href} className="flex min-h-11 items-center whitespace-nowrap hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <LocaleSwitcher lang={lang} />
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <nav
        ref={navRef}
        aria-label={label}
        className="relative z-50 border-b border-border bg-surface md:sticky md:top-0 md:border-0 md:bg-primary-dark md:text-white md:dark:bg-muted"
      >
        <div className="mx-auto flex max-w-6xl md:px-4 xl:px-6">
          {/* Phone: every calculator is two taps away, wherever it stands in the row. */}
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            onClick={() => setOpenOn(open ? null : pathname)}
            className="flex min-h-12 shrink-0 items-center gap-1 border-r border-border pl-6 pr-3 text-sm font-semibold md:hidden"
          >
            {allLabel} {tabs.length}
            <svg aria-hidden className={`h-4 w-4 ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {open && (
            <div className="absolute inset-x-0 top-full border-y border-border bg-surface px-6 md:hidden">
              {regions.map((region) => (
                <div key={region.id} className="grid grid-cols-[6rem_1fr] border-b border-border py-1">
                  <p className="pt-3 text-sm text-foreground/70">{region.name}</p>
                  <ul className="grid grid-cols-2">
                    {region.tabs.map((tab) => (
                      <li key={tab.slug}>{panelLink(tab.slug, tab.name)}</li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link href={root} onClick={() => setOpenOn(null)} className="flex min-h-12 items-center text-sm font-medium text-primary">
                {allLabel} {label} &rarr;
              </Link>
            </div>
          )}
          <ul
            ref={rowRef}
            className="scrollbar-hide relative flex min-w-0 flex-1 overflow-x-auto px-1.5 md:flex-wrap md:px-0 lg:flex-nowrap lg:justify-between"
          >
            <li className="flex shrink-0 md:hidden">
              <div data-recent-box className="border-r border-border">
                <span className="flex items-center whitespace-nowrap pl-2.5 pr-1 text-xs text-foreground/70">{recentShort}</span>
                <ul className="flex">
                  {tabs.map((tab) => (
                    <li key={tab.slug} data-recent={tab.slug}>{tabLink(tab.slug, tab.name)}</li>
                  ))}
                </ul>
              </div>
            </li>
            <li className="hidden shrink-0 md:block">
              <p className={GROUP}>{listLabel}</p>
              {tabLink("", allLabel)}
            </li>
            {regions.map((region) => (
              <li key={region.id} className="shrink-0 md:mr-4 lg:mr-0 lg:border-l lg:border-white/25 lg:pl-1 xl:pl-2">
                <p className={GROUP}>{region.name}</p>
                <ul className="flex">
                  {region.tabs.map((tab) => (
                    <li key={tab.slug}>{tabLink(tab.slug, tab.name)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
