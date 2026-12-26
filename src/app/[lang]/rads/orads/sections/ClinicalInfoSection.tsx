"use client";

import { useOradsReport } from "../report/ReportContext";
import { ORADS_INDICATIONS } from "../report/types";
import { MENOPAUSAL_OPTIONS, type Menopausal } from "@/lib/rads/orads";
import { LabeledInput, LabeledSelect } from "@/components/rads/LabeledField";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function ClinicalInfoSection() {
  const t = useRadsText();
  const { state, dispatch } = useOradsReport();
  const { indication, customIndication, comparison, menopausal } = state.clinicalInfo;
  const isUs = state.system === "us";

  const set = (payload: Partial<typeof state.clinicalInfo>) =>
    dispatch({ type: "SET_CLINICAL_INFO", payload });

  return (
    <CollapsibleSection title={t("Clinical Information")} defaultOpen={true}>
      <div className="space-y-3">
        <div>
          <LabeledSelect
            label={t("Indication")}
            value={indication}
            onChange={(e) => set({ indication: e.target.value })}
          >
            <option value="">{t("Select indication...")}</option>
            {ORADS_INDICATIONS.map((i) => (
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

        <LabeledSelect
          label={
            isUs
              ? t("Menopausal status (affects O-RADS US management)")
              : t("Menopausal status (required for physiologic findings)")
          }
          value={menopausal}
          onChange={(e) => set({ menopausal: e.target.value as Menopausal })}
        >
          <option value="">{t("Not specified")}</option>
          {MENOPAUSAL_OPTIONS.map((m) => (
            <option key={m.value} value={m.value}>{t(m.label)}</option>
          ))}
        </LabeledSelect>

        <LabeledInput label={t("Comparison")} type="text" placeholder={t("e.g. Prior pelvic US dated 2024-09-01")}
          value={comparison}
          onChange={(e) => set({ comparison: e.target.value })} />
      </div>
    </CollapsibleSection>
  );
}
