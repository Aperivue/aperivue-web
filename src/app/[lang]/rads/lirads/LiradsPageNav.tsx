import Link from "next/link";
import { LIRADS_PAGES } from "@/lib/rads/liradsPages";

/** Links between the LI-RADS calculators, under the heading of each. */
export default function LiradsPageNav({ lang, current }: { lang: string; current: string }) {
  return (
    <nav aria-label="LI-RADS" className="mt-2">
      <ul className="flex flex-wrap gap-x-5 text-sm">
        {LIRADS_PAGES.map(({ path, label }) => (
          <li key={path}>
            <Link
              href={`/${lang}${path}`}
              aria-current={path === current ? "page" : undefined}
              className={`flex min-h-11 items-center font-medium ${
                path === current ? "text-foreground underline underline-offset-4" : "text-primary hover:underline"
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
