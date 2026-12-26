"use client";

import { useLungReport } from "../report/ReportContext";
import { LabeledTextarea } from "@/components/rads/LabeledField";
import CollapsibleSection from "./CollapsibleSection";
import { useRadsText } from "@/components/rads/useRadsText";

export default function MediastinumSection() {
  const t = useRadsText();
  const { state, dispatch } = useLungReport();
  const m = state.mediastinum;

  const set = (payload: Partial<typeof m>) =>
    dispatch({ type: "SET_MEDIASTINUM", payload });

  return (
    <CollapsibleSection title={t("Mediastinum / Lymph Nodes")} defaultOpen={false}>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-3">
          {(["normal", "abnormal"] as const).map((status) => (
            <label
              key={status}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                m.lymphNodeStatus === status ? "border-primary bg-primary/10" : "border-border hover:bg-muted"
              }`}
            >
              <input
                type="radio"
                name="mediastinal-ln"
                checked={m.lymphNodeStatus === status}
                onChange={() => set({ lymphNodeStatus: status })}
                className="accent-primary"
              />
              {status === "normal" ? t("No mediastinal / hilar lymphadenopathy") : t("Mediastinal / hilar lymphadenopathy")}
            </label>
          ))}
        </div>
        <p className="text-xs text-foreground/60">{t("Short-axis diameter > 10 mm")}</p>

        {m.lymphNodeStatus === "abnormal" && (
          <LabeledTextarea
            label={t("Lymph node description")}
            rows={2}
            placeholder={t("e.g. Station 7 subcarinal node, 14 mm short axis...")}
            value={m.lymphNodes}
            onChange={(e) => set({ lymphNodes: e.target.value })}
          />
        )}

        <LabeledTextarea
          label={t("Other mediastinal findings")}
          rows={2}
          placeholder={t("e.g. Coronary calcifications, pericardial effusion, thyroid abnormality...")}
          value={m.other}
          onChange={(e) => set({ other: e.target.value })}
        />
      </div>
    </CollapsibleSection>
  );
}
