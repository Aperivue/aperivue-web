"use client";

import { useLiradsReport } from "../report/ReportContext";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function OtherFindingsSection() {
  const t = useRadsText();
  const { state, dispatch } = useLiradsReport();

  return (
    <CollapsibleSection title={t("Other / Incidental Findings")} defaultOpen={false}>
      <textarea
        aria-label={t("Other findings")}
        rows={3}
        placeholder={t("e.g. Portal hypertension, varices, ascites, biliary dilatation, extrahepatic findings...")}
        value={state.otherFindings}
        onChange={(e) => dispatch({ type: "SET_OTHER_FINDINGS", value: e.target.value })}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
      />
    </CollapsibleSection>
  );
}
