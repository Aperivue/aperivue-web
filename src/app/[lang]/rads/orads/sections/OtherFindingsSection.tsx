"use client";

import { useOradsReport } from "../report/ReportContext";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function OtherFindingsSection() {
  const t = useRadsText();
  const { state, dispatch } = useOradsReport();

  return (
    <CollapsibleSection title={t("Other Findings")} defaultOpen={false}>
      <textarea
        aria-label={t("Other findings")}
        rows={3}
        placeholder={t("e.g. Uterus, free fluid, lymphadenopathy, other pelvic findings...")}
        value={state.otherFindings}
        onChange={(e) => dispatch({ type: "SET_OTHER_FINDINGS", value: e.target.value })}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
      />
    </CollapsibleSection>
  );
}
