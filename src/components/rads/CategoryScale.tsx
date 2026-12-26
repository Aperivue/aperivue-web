import type { RadsListing } from "@/lib/rads/listing";

/** Every category a calculator can return, as a strip whose colour strengthens towards the highest one. */
export default function CategoryScale({ scale, label }: { scale: RadsListing["scale"]; label: string }) {
  const { ordered, other } = scale;
  return (
    <ul aria-label={label} className="flex max-w-md gap-1 font-mono text-[11px] leading-none text-foreground/80">
      {ordered.map((c, i) => (
        <li key={c} className="min-w-0 flex-1">
          <span
            aria-hidden
            className="mb-1.5 block h-2"
            style={{
              backgroundColor: `color-mix(in oklab, var(--primary) ${Math.round(14 + (86 * i) / (ordered.length - 1))}%, var(--background))`,
            }}
          />
          {c}
        </li>
      ))}
      {other.map((c, i) => (
        <li key={c} className={`min-w-0 flex-1 ${i === 0 ? "ml-3" : ""}`}>
          <span aria-hidden className="mb-1.5 block h-2 border border-foreground/40" />
          {c}
        </li>
      ))}
    </ul>
  );
}
