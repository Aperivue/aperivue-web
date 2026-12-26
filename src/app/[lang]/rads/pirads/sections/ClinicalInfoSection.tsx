"use client";

import { usePiradsReport } from "../report/ReportContext";
import { PIRADS_INDICATIONS } from "../report/types";
import { LabeledInput, LabeledSelect } from "@/components/rads/LabeledField";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function ClinicalInfoSection() {
  const t = useRadsText();
  const { state, dispatch } = usePiradsReport();
  const { indication, customIndication, comparison, psa, prostateVolumeMl } = state.clinicalInfo;

  const set = (payload: Partial<typeof state.clinicalInfo>) =>
    dispatch({ type: "SET_CLINICAL_INFO", payload });

  const psaNum = parseFloat(psa);
  const volNum = parseFloat(prostateVolumeMl);
  const density = !isNaN(psaNum) && !isNaN(volNum) && volNum > 0 ? (psaNum / volNum).toFixed(2) : null;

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
            {PIRADS_INDICATIONS.map((i) => (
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
          <LabeledInput label={t("PSA (ng/mL)")} type="number" step="0.1" min="0" placeholder={t("e.g. 6.5")}
            value={psa}
            onChange={(e) => set({ psa: e.target.value })} />
          <LabeledInput label={t("Prostate volume (mL)")} type="number" step="1" min="0" placeholder={t("e.g. 45")}
            value={prostateVolumeMl}
            onChange={(e) => set({ prostateVolumeMl: e.target.value })} />
        </div>
        {density && (
          <p className="text-xs text-foreground/50">{t("PSA density:")} <strong>{density}</strong> ng/mL²</p>
        )}

        <LabeledInput label={t("Comparison")} type="text" placeholder={t("e.g. Prior mpMRI dated 2024-09-01")}
          value={comparison}
          onChange={(e) => set({ comparison: e.target.value })} />
      </div>
    </CollapsibleSection>
  );
}
