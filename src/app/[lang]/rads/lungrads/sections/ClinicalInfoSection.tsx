"use client";

import { useLungReport } from "../report/ReportContext";
import { LUNG_INDICATIONS } from "../report/types";
import { LabeledInput, LabeledSelect } from "@/components/rads/LabeledField";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function ClinicalInfoSection() {
  const t = useRadsText();
  const { state, dispatch } = useLungReport();
  const { indication, customIndication, comparison, packYears, smokingStatus } = state.clinicalInfo;

  const set = (payload: Partial<typeof state.clinicalInfo>) =>
    dispatch({ type: "SET_CLINICAL_INFO", payload });

  return (
    <CollapsibleSection title={t("Clinical Information")} defaultOpen={false}>
      <div className="space-y-3">
        <div>
          <LabeledSelect
            label={t("Indication")}
            value={indication}
            onChange={(e) => set({ indication: e.target.value })}
          >
            <option value="">{t("Select indication...")}</option>
            {LUNG_INDICATIONS.map((i) => (
              <option key={i.value} value={i.value}>{t(i.label)}</option>
            ))}
          </LabeledSelect>
          {indication === "other" && (
            <input
              type="text"
              aria-label={t("Custom indication")}
              placeholder={t("Specify indication...")}
              value={customIndication}
              onChange={(e) => set({ customIndication: e.target.value })}
              className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <LabeledSelect
            label={t("Smoking status")}
            value={smokingStatus}
            onChange={(e) => set({ smokingStatus: e.target.value as typeof smokingStatus })}
          >
            <option value="">--</option>
            <option value="current">{t("Current smoker")}</option>
            <option value="former">{t("Former smoker")}</option>
            <option value="never">{t("Never smoker")}</option>
          </LabeledSelect>
          <LabeledInput
            label={t("Pack-years")}
            type="number"
            step="1"
            min="0"
            placeholder={t("e.g. 30")}
            value={packYears}
            onChange={(e) => set({ packYears: e.target.value })}
          />
        </div>

        <LabeledInput
          label={t("Comparison")}
          type="text"
          placeholder={t("e.g. Prior LDCT dated 2025-04-01")}
          value={comparison}
          onChange={(e) => set({ comparison: e.target.value })}
        />
      </div>
    </CollapsibleSection>
  );
}
