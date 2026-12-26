"use client";

import { useBiRadsReport } from "../report/ReportContext";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function OtherFindingsSection() {
  const t = useRadsText();
  const { state, dispatch } = useBiRadsReport();

  return (
    <CollapsibleSection title={t("Other findings")} defaultOpen={false}>
      <textarea
        aria-label={t("Other findings")}
        rows={3}
        placeholder={t("Skin changes, axillary findings, etc.")}
        value={state.otherFindings}
        onChange={(e) => dispatch({ type: "SET_OTHER_FINDINGS", value: e.target.value })}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
      />
    </CollapsibleSection>
  );
}
