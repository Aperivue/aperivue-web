/** One case as the TI-RADS calculator scores and reports it (ACR TI-RADS 2017). */
const EXAMPLE = {
  findings: [
    ["Composition", "Solid or almost completely solid", 2],
    ["Echogenicity", "Hypoechoic", 2],
    ["Shape", "Wider-than-tall", 0],
    ["Margin", "Lobulated or irregular", 2],
    ["Echogenic foci", "None or large comet-tail artifacts", 0],
  ] as [string, string, number][],
  category: "TR4",
  sizeCm: 1.6,
  impression:
    "1. Nodule 1 (Right lobe — mid, 1.6 cm): TR4 (Moderately Suspicious). FNA recommended",
};

/** The point axis runs from -0.5 to 7.5, so that each whole number sits in the middle of its column. */
const pointAt = (points: number) => `${((points + 0.5) / 8) * 100}%`;

/** Point ranges of ACR TI-RADS 2017, as in scoreAcrTirads. The chart has no category at 1 point. */
const CATEGORIES: [string, number, number][] = [
  ["TR1", 0, 0],
  ["TR2", 2, 2],
  ["TR3", 3, 3],
  ["TR4", 4, 6],
  ["TR5", 7, 7],
];

/** Size thresholds for TR4 in cm, as in acrSizeRec, on an axis from 0 to 2.5 cm. */
const SIZE_MAX = 2.5;
const FOLLOW_UP_CM = 1.0;
const FNA_CM = 1.5;
const sizeAt = (cm: number) => `${(cm / SIZE_MAX) * 100}%`;

const TEXT = {
  en: {
    title: "Example: TI-RADS",
    nodule: "Right lobe, mid, 1.6 cm",
    total: "Total",
    size: "Size, TR4",
    none: "No follow-up",
    followUp: "Follow-up",
    fna: "FNA",
  },
  ko: {
    title: "입력 예시: TI-RADS",
    nodule: "우엽 중부, 1.6 cm",
    total: "합계",
    size: "크기 기준, TR4",
    none: "추적 불필요",
    followUp: "추적 초음파",
    fna: "FNA 권고",
  },
};

const ROW = "grid grid-cols-[minmax(0,1fr)_1.25rem_44%] gap-x-3 sm:grid-cols-[minmax(0,1fr)_1.5rem_48%] sm:gap-x-4";

function PointGrid() {
  return Array.from({ length: 8 }, (_, p) => (
    <span key={p} className="absolute inset-y-0 w-px bg-border" style={{ left: pointAt(p) }} />
  ));
}

/** The scored findings on a point axis, then the size against the TR4 thresholds, then the report line. */
export default function TiradsExample({ lang }: { lang: "en" | "ko" }) {
  const t = TEXT[lang];
  const rows = EXAMPLE.findings.map(([feature, finding, points], i) => {
    const from = EXAMPLE.findings.slice(0, i).reduce((sum, f) => sum + f[2], 0);
    return { feature, finding, points, from, to: from + points };
  });
  const total = rows[rows.length - 1].to;

  return (
    <figure className="text-[13px]">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-2 border-foreground/80 py-2.5">
        <span className="text-sm font-semibold">{t.title}</span>
        <span className="text-xs text-foreground/70">{t.nodule}</span>
      </figcaption>

      <dl className="border-t border-foreground/40">
        {rows.map(({ feature, finding, points, from, to }) => (
          <div key={feature} className={`${ROW} border-b border-border`}>
            <div className="py-2">
              <dt className="text-xs text-foreground/70">{feature}</dt>
              <dd className="leading-snug">{finding}</dd>
            </div>
            <dd className="self-center text-right font-mono">{points}</dd>
            <dd aria-hidden className="relative">
              <PointGrid />
              <span className="absolute top-0 h-1/2 w-px bg-primary" style={{ left: pointAt(from) }} />
              <span className="absolute bottom-0 h-1/2 w-px bg-primary" style={{ left: pointAt(to) }} />
              {points > 0 && (
                <span
                  className="absolute top-1/2 h-2.5 -translate-y-1/2 bg-primary"
                  style={{ left: pointAt(from), width: `${(points / 8) * 100}%` }}
                />
              )}
            </dd>
          </div>
        ))}
        <div className={ROW}>
          <dt className="pt-2 font-semibold">{t.total}</dt>
          <dd className="pt-2 text-right font-mono font-semibold text-primary">{total}</dd>
          <dd className="font-mono text-[11px] leading-none">
            <span aria-hidden className="relative block h-7 text-foreground/70">
              {Array.from({ length: 8 }, (_, p) => (
                <span
                  key={p}
                  className={`absolute top-2.5 -translate-x-1/2 ${p === total ? "font-semibold text-primary" : ""}`}
                  style={{ left: pointAt(p) }}
                >
                  {p === 7 ? "≥7" : p}
                </span>
              ))}
            </span>
            <span className="relative block h-7">
              {CATEGORIES.map(([category, from, to]) => {
                const current = category === EXAMPLE.category;
                return (
                  <span
                    key={category}
                    className={`absolute inset-y-0 flex items-center justify-center border ${
                      current
                        ? "border-primary bg-primary font-semibold text-white"
                        : "border-border bg-muted text-foreground/80"
                    }`}
                    style={{ left: `${(from / 8) * 100}%`, width: `calc(${((to - from + 1) / 8) * 100}% - 2px)` }}
                  >
                    <span className="hidden sm:inline">{category}</span>
                    <span className="sm:hidden">{current ? category : category.slice(2)}</span>
                  </span>
                );
              })}
            </span>
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <p className="flex justify-between text-xs">
          <span className="font-semibold">{t.size}</span>
          <span className="font-mono text-foreground/70">cm</span>
        </p>
        <div className="relative mt-6">
          <span
            className="absolute -top-5 -translate-x-1/2 font-mono text-xs font-semibold leading-none text-primary"
            style={{ left: sizeAt(EXAMPLE.sizeCm) }}
          >
            {EXAMPLE.sizeCm}
          </span>
          <span
            aria-hidden
            className="absolute -top-1.5 z-10 h-10 w-0.5 -translate-x-1/2 bg-foreground"
            style={{ left: sizeAt(EXAMPLE.sizeCm) }}
          />
          <div className="flex h-7 text-xs leading-none">
            <span className="flex items-center border border-border bg-muted px-2 text-foreground/80" style={{ width: sizeAt(FOLLOW_UP_CM) }}>
              {t.none}
            </span>
            <span
              className="flex items-center justify-center whitespace-nowrap border-y border-foreground/30 bg-primary/10"
              style={{ width: sizeAt(FNA_CM - FOLLOW_UP_CM) }}
            >
              {t.followUp}
            </span>
            <span className="flex flex-1 items-center justify-end bg-primary px-2 font-semibold text-white">{t.fna}</span>
          </div>
          <div aria-hidden className="relative h-5 font-mono text-[11px] leading-none text-foreground/70">
            {[0, 0.5, 1, 1.5, 2, 2.5].map((cm) => (
              <span
                key={cm}
                className={`absolute top-2 ${cm === 0 ? "" : cm === SIZE_MAX ? "-translate-x-full" : "-translate-x-1/2"}`}
                style={{ left: sizeAt(cm) }}
              >
                {cm.toFixed(1)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-5 border-t border-border pt-3 font-mono text-xs leading-relaxed text-foreground/80">
        IMPRESSION:
        <br />
        {EXAMPLE.impression}
      </p>
    </figure>
  );
}
