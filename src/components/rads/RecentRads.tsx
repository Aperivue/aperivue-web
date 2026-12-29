import Link from "next/link";
import { RADS_REGISTRY } from "@/lib/rads/registry";

/** Links to the calculators used last in this browser. Takes no space until there is one, see lib/rads/recent.ts. */
export default function RecentRads({ lang, label, className = "" }: { lang: string; label: string; className?: string }) {
  return (
    <nav aria-label={label} data-recent-box className={`flex-wrap items-center gap-x-6 border-y border-border ${className}`}>
      <span className="text-sm text-foreground/70">{label}</span>
      <ul className="flex flex-wrap gap-x-6">
        {RADS_REGISTRY.map((r) => (
          <li key={r.slug} data-recent={r.slug}>
            <Link href={`/${lang}/rads/${r.slug}`} className="flex min-h-12 items-center font-semibold text-primary hover:underline">
              {r.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
