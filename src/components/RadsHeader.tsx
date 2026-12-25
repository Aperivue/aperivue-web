"use client";

import { useEffect, useRef } from "react";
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
  tabs,
}: {
  lang: string;
  label: string;
  siteLabel: string;
  tabs: { slug: string; name: string }[];
}) {
  const pathname = usePathname();
  const rowRef = useRef<HTMLUListElement>(null);

  // On a phone the row is wider than the screen: bring the open calculator into view.
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !tab) return;
    const rowBox = row.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    row.scrollLeft += tabBox.left - rowBox.left - (rowBox.width - tabBox.width) / 2;
  }, [pathname]);

  return (
    <header className="z-50 border-b border-border bg-surface md:sticky md:top-0">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-6">
        <Link
          href={`/${lang}/rads`}
          aria-label="Aperivue RADS"
          className="flex min-h-12 items-center gap-1.5 transition-opacity hover:opacity-80"
        >
          <AperivueLogo variant="full" size="sm" />
          <span className="text-base font-bold tracking-tight">RADS</span>
        </Link>

        <nav aria-label={label} className="order-last -mx-6 min-w-0 basis-[calc(100%+3rem)] md:order-none md:mx-0 md:flex-1 md:basis-0">
          <ul ref={rowRef} className="scrollbar-hide flex gap-1 overflow-x-auto px-4 md:px-0">
            {tabs.map((tab) => {
              const href = `/${lang}/rads${tab.slug && `/${tab.slug}`}`;
              // The index tab is current only on the index itself.
              const active = tab.slug ? isCurrentSection(pathname, href) : pathname === href;
              return (
                <li key={tab.slug || "all"}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-12 items-center whitespace-nowrap border-b-2 px-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "border-primary text-primary"
                        : "border-transparent text-foreground/70 hover:text-foreground"
                    }`}
                  >
                    {tab.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-4">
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
  );
}
