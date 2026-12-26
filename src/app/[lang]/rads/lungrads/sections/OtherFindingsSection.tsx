"use client";

import { useLungReport } from "../report/ReportContext";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function OtherFindingsSection() {
  const t = useRadsText();
  const { state, dispatch } = useLungReport();

  return (
    <CollapsibleSection title={t("Other / Incidental Findings")} defaultOpen={false}>
      <textarea
        aria-label={t("Other findings")}
        rows={3}
        placeholder={t("e.g. Emphysema, interstitial lung disease, pleural abnormality, bone lesion, coronary calcification...")}
        value={state.otherFindings}
        onChange={(e) => dispatch({ type: "SET_OTHER_FINDINGS", value: e.target.value })}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
      />
      <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm transition-colors hover:bg-muted">
        <input
          type="checkbox"
          checked={state.significantFinding}
          onChange={() => dispatch({ type: "SET_SIGNIFICANT_FINDING", value: !state.significantFinding })}
          className="accent-primary"
        />
        <div>
          <span className="font-medium">{t("S modifier")}</span>
          <p className="text-xs text-foreground/60">
            {t("Clinically significant or potentially significant finding unrelated to lung cancer")}
          </p>
        </div>
      </label>
    </CollapsibleSection>
  );
}
