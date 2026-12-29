import Link from "next/link";
import { RADS_REGISTRY } from "@/lib/rads/registry";

/**
 * Buttons for the calculators used last in this browser, for the first screen of the home page.
 * Takes no space until there is one, see lib/rads/recent.ts.
 */
export default function RecentRads({ lang, label }: { lang: string; label: string }) {
  return (
    <nav aria-label={label} data-recent-box className="mt-8 flex-col gap-y-2">
      <p className="text-sm text-foreground/70">{label}</p>
      <ul className="flex flex-wrap gap-2 sm:gap-3">
        {RADS_REGISTRY.map((r) => (
          <li key={r.slug} data-recent={r.slug}>
            <Link
              href={`/${lang}/rads/${r.slug}`}
              className="flex min-h-12 items-center whitespace-nowrap rounded-md bg-primary px-3.5 font-semibold text-white transition-colors hover:bg-primary-dark sm:px-6"
            >
              {r.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
