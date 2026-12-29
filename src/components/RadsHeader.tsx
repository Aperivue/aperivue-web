"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AperivueLogo from "./AperivueLogo";
import { LocaleSwitcher } from "./Header";
import { isCurrentSection } from "@/lib/nav";

/** Header of the RADS calculators: they read as one app inside the Aperivue site. */
export default function RadsHeader({
  lang,
  label,
  siteLabel,
  siteLinks,
  allLabel,
  recentLabel,
  recentShort,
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
    const rowBox = row.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    // The recent ones stand at the start of the row: move only as far as needed, so that their label stays.
    row.scrollLeft += tab.closest("[data-recent]")
      ? Math.max(0, tabBox.right - rowBox.right)
      : tabBox.left - rowBox.left - (rowBox.width - tabBox.width) / 2;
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
        className={`flex min-h-12 items-center whitespace-nowrap border-b-2 px-2.5 text-sm font-medium transition-colors md:min-h-9 md:px-2 xl:px-1.5 ${
          active ? "border-primary text-primary" : "border-transparent text-foreground/70 hover:text-foreground"
        }`}
      >
        {name}
      </Link>
    );
  };

  return (
    <>
    {/* On a phone the main site is one link in the row below. */}
    <nav aria-label="Aperivue" className="hidden bg-primary-dark text-white dark:bg-muted md:block">
      <ul className="mx-auto flex max-w-6xl gap-x-6 px-6 text-xs">
        {[{ href: `/${lang}`, label: siteLabel }, ...siteLinks].map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="flex min-h-9 items-center hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
        <li className="ml-auto">
          <div data-recent-box className="items-center gap-x-4">
            <span className="text-white/80 dark:text-foreground/70">{recentLabel}</span>
            <ul className="flex gap-x-4">
              {tabs.map((tab) => (
                <li key={tab.slug} data-recent={tab.slug}>
                  <Link href={`${root}/${tab.slug}`} className="flex min-h-9 items-center font-semibold hover:underline">
                    {tab.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </li>
        <li>
          <LocaleSwitcher lang={lang} className="flex min-h-9 items-center hover:underline" />
        </li>
      </ul>
    </nav>
    <header className="relative z-50 border-b border-border bg-surface md:sticky md:top-0">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-6">
        <Link
          href={`/${lang}/rads`}
          aria-label="Aperivue RADS"
          className="flex min-h-12 items-center gap-1.5 transition-opacity hover:opacity-80"
        >
          <AperivueLogo variant="full" size="sm" />
          <span className="text-base font-semibold tracking-tight">RADS</span>
        </Link>

        <nav
          ref={navRef}
          aria-label={label}
          className="order-last -mx-6 flex min-w-0 basis-[calc(100%+3rem)] md:order-none md:mx-0 md:flex-1 md:basis-0"
        >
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
                    {region.tabs.map((tab) => {
                      const href = `${root}/${tab.slug}`;
                      const active = isCurrentSection(pathname, href);
                      return (
                        <li key={tab.slug}>
                          <Link
                            href={href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setOpenOn(null)}
                            className={`flex min-h-11 items-center font-semibold ${active ? "text-primary" : ""}`}
                          >
                            {tab.name}
                          </Link>
                        </li>
                      );
                    })}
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
            className="scrollbar-hide flex min-w-0 flex-1 overflow-x-auto px-1.5 md:flex-wrap md:items-end md:px-0 xl:flex-nowrap xl:justify-between"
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
            <li className="hidden shrink-0 md:block">{tabLink("", allLabel)}</li>
            {regions.map((region) => (
              <li key={region.id} className="shrink-0 xl:border-l xl:border-border xl:pl-1.5">
                <p className="hidden px-1.5 pt-2 text-xs leading-none text-foreground/70 xl:block">{region.name}</p>
                <ul className="flex">
                  {region.tabs.map((tab) => (
                    <li key={tab.slug}>{tabLink(tab.slug, tab.name)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-4 md:hidden">
          <Link
            href={`/${lang}`}
            className="flex min-h-11 items-center whitespace-nowrap text-sm text-foreground/70 hover:text-primary"
          >
            {siteLabel}
          </Link>
          <LocaleSwitcher lang={lang} />
        </div>
      </div>
    </header>
    </>
  );
}
