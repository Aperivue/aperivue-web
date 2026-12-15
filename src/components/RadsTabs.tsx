"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrentSection } from "@/lib/nav";

export default function RadsTabs({
  lang,
  label,
  tabs,
}: {
  lang: string;
  label: string;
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
    <nav aria-label={label} className="border-b border-border bg-surface">
      <ul ref={rowRef} className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-6 py-2">
        {tabs.map((tab) => {
          const href = `/${lang}/rads${tab.slug && `/${tab.slug}`}`;
          // The index tab is current only on the index itself.
          const active = tab.slug ? isCurrentSection(pathname, href) : pathname === href;
          return (
            <li key={tab.slug || "all"}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
              >
                {tab.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
