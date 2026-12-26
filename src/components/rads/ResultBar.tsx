"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { trackRadsReportCopied } from "@/lib/analytics";

const TEXT = {
  en: {
    region: "Result",
    empty: "Enter the findings to see the category here.",
    incomplete: "Some findings are still missing.",
    copy: "Copy report",
    copied: "Copied",
    failed: "Copy failed",
  },
  ko: {
    region: "Result",
    empty: "소견을 입력하면 여기에 카테고리가 나옵니다.",
    incomplete: "아직 입력하지 않은 소견이 있습니다.",
    copy: "Copy report",
    copied: "Copied",
    failed: "Copy failed",
  },
} as const;

/**
 * Category, recommendation and copy button, kept at the bottom of the screen while the
 * calculator is in view. Render it as the last child of the calculator.
 */
export default function ResultBar({
  slug,
  state,
  itemLabel,
  category,
  level,
  advice,
  getReport,
}: {
  slug: string;
  /** Reducer state. Its first value marks the untouched form. */
  state: object;
  /** Name of the lesion the result belongs to; pass it when there is more than one. */
  itemLabel?: string;
  category?: string;
  level?: string;
  advice?: string;
  getReport: () => string;
}) {
  const { lang } = useParams<{ lang: string }>();
  const t = TEXT[lang === "ko" ? "ko" : "en"];
  const [initialState] = useState(state);
  const [copy, setCopy] = useState<{ state: object; ok: boolean } | null>(null);

  // An untouched form has no result, whatever its default values would score.
  const touched = state !== initialState;
  const result = touched && category ? category : null;
  // The message belongs to the report that was copied, so an edit clears it.
  const copyResult = copy?.state === state ? copy : null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getReport());
      trackRadsReportCopied(slug);
      setCopy({ state, ok: true });
    } catch {
      setCopy({ state, ok: false });
    }
  }

  return (
    <section
      aria-label={t.region}
      className="sticky bottom-0 z-40 -mx-4 flex items-center justify-between gap-4 border-t border-border bg-surface px-4 py-3 md:mx-0 md:rounded-t-xl md:border-x md:px-6"
    >
      <div aria-live="polite" className="min-w-0">
        {result ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <strong className="text-xl font-bold tracking-tight">{result}</strong>
              {level && <span className="text-sm text-foreground/80">{level}</span>}
              {itemLabel && <span className="text-xs text-foreground/70">{itemLabel}</span>}
            </p>
            {advice && (
              <p className="mt-0.5 line-clamp-2 text-sm text-foreground/80">{advice}</p>
            )}
          </>
        ) : (
          <p className="break-keep text-sm text-foreground/80">
            {touched ? t.incomplete : t.empty}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={handleCopy}
        disabled={!touched}
        className="min-h-11 shrink-0 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground/70"
      >
        <span aria-live="polite">
          {copyResult ? (copyResult.ok ? t.copied : t.failed) : t.copy}
        </span>
      </button>
    </section>
  );
}
