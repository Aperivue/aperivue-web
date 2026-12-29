"use client";

import type { ReactNode } from "react";
import { useRadsText } from "../useRadsText";
import type { RadsReports, RadsResultView } from "./types";

export const REPORT_FORMATS = ["line", "impression", "full"] as const;
export type ReportFormat = (typeof REPORT_FORMATS)[number];
const FORMAT_LABEL: Record<ReportFormat, string> = { line: "One line", impression: "Impression", full: "Full report" };

/** The phone bar is far from the format choice, so its button names the format. */
export const COPY_LABEL: Record<ReportFormat, string> = {
  line: "Copy one line",
  impression: "Copy impression",
  full: "Copy full report",
};

const CHOICE = "min-h-11 flex-1 rounded-lg border border-border px-2 text-sm font-medium hover:bg-muted lg:min-h-9";

export default function ResultPanel({
  result,
  pending,
  aside,
  reports,
  format,
  onFormat,
  notice,
  staleImpression,
  copyButton,
}: {
  result: RadsResultView | null;
  /** What to enter next, already translated. */
  pending: string;
  aside?: ReactNode;
  reports: RadsReports;
  format: ReportFormat;
  onFormat: (format: ReportFormat) => void;
  /** Already translated: why there is no report text yet. */
  notice?: string;
  /** Set when the findings changed after the impression was edited; the reader keeps or drops the text. */
  staleImpression?: (keep: boolean) => void;
  copyButton: ReactNode;
}) {
  const t = useRadsText();
  return (
    <section
      aria-label={t("Result")}
      className="flex flex-col gap-3 border-t border-border p-4 lg:sticky lg:top-20 lg:self-start xl:top-14 lg:border-t-0"
    >
      <div aria-live="polite">
        {result ? (
          <>
            <p className="text-3xl font-semibold tracking-tight">{result.category}</p>
            {(result.level || result.risk) && (
              <p className="text-sm text-foreground/80">
                {[result.level && t(result.level), result.risk && `${t("Risk")} ${t(result.risk)}`].filter(Boolean).join(", ")}
              </p>
            )}
            {result.advice.filter(Boolean).map((text) => (
              <p key={text} className="mt-1 break-keep text-sm font-medium">{t(text)}</p>
            ))}
          </>
        ) : (
          <p className="break-keep text-sm text-foreground/80">{pending}</p>
        )}
      </div>

      {result?.why && (
        <div className="border-t border-border pt-3 text-sm">
          <h3 className="mb-1 font-semibold">{t(result.whyLabel ?? "Why this category")}</h3>
          {typeof result.why === "string" ? (
            <p className="break-keep text-foreground/80">{t(result.why)}</p>
          ) : (
            <ul>
              {result.why.map((line) => (
                <li key={line.label} className="flex justify-between gap-3">
                  <span className="text-foreground/80">{t(line.label)}</span>
                  <span className="shrink-0 font-medium">{line.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {aside}

      <div className="space-y-2 border-t border-border pt-3">
        <h3 className="text-sm font-semibold">{t("Report")}</h3>
        <div role="group" aria-label={t("Copy format")} className="flex">
          {REPORT_FORMATS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === format}
              onClick={() => onFormat(f)}
              className={`-ml-px min-h-11 flex-1 border px-1 text-sm first:ml-0 lg:min-h-9 ${
                f === format
                  ? "border-primary bg-primary text-white dark:border-primary-dark dark:bg-primary-dark"
                  : "border-border hover:bg-muted"
              }`}
            >
              {t(FORMAT_LABEL[f])}
            </button>
          ))}
        </div>
        <pre
          tabIndex={0}
          aria-label={t("Report")}
          className="max-h-56 overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed text-foreground/80"
        >
          {reports[format] || notice || t(staleImpression ? "The findings changed after you edited the impression." : "The report text appears here.")}
        </pre>
        {staleImpression && (
          <div role="group" aria-label={t("Impression")} className="flex gap-2">
            <button type="button" onClick={() => staleImpression(false)} className={CHOICE}>{t("Use generated text")}</button>
            <button type="button" onClick={() => staleImpression(true)} className={CHOICE}>{t("Keep my text")}</button>
          </div>
        )}
        {copyButton}
      </div>
    </section>
  );
}
