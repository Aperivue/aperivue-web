"use client";

import { useMemo } from "react";
import { useLungReport } from "../report/ReportContext";
import { generateAutoImpression } from "../report/reportTextGenerator";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function ImpressionSection() {
  const t = useRadsText();
  const { state, dispatch, scoredNodules } = useLungReport();

  const autoImpression = useMemo(
    () => generateAutoImpression(state, scoredNodules),
    [state, scoredNodules],
  );

  const isOverridden = state.impressionOverride !== null;
  const displayText = state.impressionOverride ?? autoImpression;

  return (
    <CollapsibleSection title={t("Impression")} defaultOpen={true}>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs text-foreground/50">
            {isOverridden ? t("Manually edited") : t("Auto-generated from findings")}
          </p>
          {isOverridden && (
            <button
              type="button"
              onClick={() => dispatch({ type: "SET_IMPRESSION_OVERRIDE", value: null })}
              className="text-xs text-primary hover:underline"
            >
              {t("Reset to auto")}
            </button>
          )}
        </div>
        <textarea
          aria-label={t("Impression")}
          rows={5}
          value={displayText}
          placeholder={t("Appears when every nodule has a category.")}
          onChange={(e) => dispatch({ type: "SET_IMPRESSION_OVERRIDE", value: e.target.value })}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm font-mono leading-relaxed"
        />
      </div>
    </CollapsibleSection>
  );
}
