"use client";

import { useId, useState } from "react";
import { useBiRadsReport } from "../report/ReportContext";
import {
  generateBiRadsReportText,
  generateAutoImpression,
  isImpressionOutdated,
} from "../report/reportTextGenerator";
import { CATEGORY_CONFLICT, hasCategoryConflict } from "@/lib/rads/birads";
import { trackRadsReportCopied } from "@/lib/analytics";
import { useRadsText } from "@/components/rads/useRadsText";

export default function BiRadsReportPreview() {
  const t = useRadsText();
  const { state, dispatch } = useBiRadsReport();
  const [copied, setCopied] = useState(false);
  const [impressionCopied, setImpressionCopied] = useState(false);
  const impressionId = useId();

  const reportText = generateBiRadsReportText(state);
  const impression = state.impressionOverride ?? generateAutoImpression(state);

  const conflicts = state.lesions.filter((l) =>
    hasCategoryConflict(l.findingType[state.modality], l.selectedCategory[state.modality]),
  );

  function copyReport() {
    navigator.clipboard.writeText(reportText).then(() => {
      trackRadsReportCopied("birads");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function copyImpression() {
    navigator.clipboard.writeText(impression).then(() => {
      trackRadsReportCopied("birads", "impression");
      setImpressionCopied(true);
      setTimeout(() => setImpressionCopied(false), 2000);
    });
  }

  return (
    <section className="rounded-xl border border-border p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{t("Report Preview")}</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={copyImpression}
            className="rounded-md border border-border px-2.5 py-1 text-xs text-foreground/60 transition-colors hover:border-primary/40 hover:text-primary"
          >
            {impressionCopied ? t("Copied!") : t("Copy Impression")}
          </button>
          <button
            type="button"
            onClick={copyReport}
            className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-white transition-opacity hover:opacity-90"
          >
            {copied ? t("Copied!") : t("Copy Full Report")}
          </button>
        </div>
      </div>

      {conflicts.length > 0 && (
        <p role="alert" className="mb-3 text-xs text-red-700 dark:text-red-400">
          {conflicts.map((l) => l.label).join(", ")}: {t(CATEGORY_CONFLICT)}
        </p>
      )}

      {/* Impression edit */}
      <div className="mb-3">
        <label htmlFor={impressionId} className="mb-1 block text-xs font-medium text-foreground/60">
          {t("Impression (editable — clear to auto-generate)")}
        </label>
        <textarea
          id={impressionId}
          value={state.impressionOverride ?? impression}
          onChange={(e) => {
            const val = e.target.value;
            // If user clears to auto-generated value or empties, set to null
            dispatch({
              type: "SET_IMPRESSION_OVERRIDE",
              value: val === impression ? null : val || null,
            });
          }}
          rows={4}
          className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none resize-y"
        />
        {isImpressionOutdated(state) && (
          <p role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
            {t("The findings changed after this impression was edited. Check it, or clear it to write it again.")}
          </p>
        )}
      </div>

      {/* Full report */}
      <pre className="max-h-80 overflow-y-auto rounded-lg bg-muted px-4 py-3 font-mono text-xs leading-relaxed text-foreground/80 whitespace-pre-wrap">
        {reportText}
      </pre>
    </section>
  );
}
