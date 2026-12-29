"use client";

import { PiradsReportProvider, usePiradsReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import { lesionRows } from "./sections/lesionRows";
import { generateAutoImpression, generatePiradsReportText } from "./report/reportTextGenerator";
import type { PiradsLesion, PiradsReportState } from "./report/types";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { useRadsText } from "@/components/rads/useRadsText";
import { PIRADS_STAGING_ONLY, PROSTATE_LEVELS, PROSTATE_SIDES, isPiradsStagingOnly } from "@/lib/rads/pirads";
import { firstItem } from "@/lib/rads/reportLine";

const PROTOCOLS = [
  { value: "mp", label: "Multiparametric MRI" },
  { value: "bp", label: "Biparametric MRI", desc: "no DCE" },
];

function ReportContent() {
  const t = useRadsText();
  const checkSize = useSizeCheck("mm", 100);
  const { state, dispatch, form, activeLesion, scoredLesions, activeScored } = usePiradsReport();
  const id = activeLesion.id;
  const update = (payload: Partial<PiradsLesion>) => dispatch({ type: "UPDATE_LESION", id, payload });
  const result = activeScored.result;

  return (
    <RadsWorkspace
      slug="pirads"
      form={form}
      modes={[{
        label: "Protocol", options: PROTOCOLS, value: state.protocol,
        onChange: (v) => form.setSettings({ protocol: v as PiradsReportState["protocol"] }),
      }]}
      items={scoredLesions.map(({ lesion: l, sizeMmNum, result: r }) => {
        const side = l.side && t(PROSTATE_SIDES.find((s) => s.value === l.side)?.label ?? "");
        const level = l.level && t(PROSTATE_LEVELS.find((s) => s.value === l.level)?.label ?? "");
        return {
          id: l.id,
          title: [[side, level, l.zone.toUpperCase()].filter(Boolean).join(" "), sizeMmNum && `${sizeMmNum} mm`]
            .filter(Boolean).join(", ") || l.label,
          category: r?.category,
          error: checkSize(l.sizeMm).error,
        };
      })}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_LESION", id: next })}
      addLabel="+ Add Lesion"
      onAdd={() => dispatch({ type: "ADD_LESION" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_LESION", id })}
      onRemove={() => dispatch({ type: "REMOVE_LESION", id })}
      name={{ value: activeLesion.label, onChange: (label) => update({ label }) }}
      rows={lesionRows(activeLesion, state.protocol, update, checkSize(activeLesion.sizeMm))}
      result={result && { category: result.category, level: result.risk, advice: [result.clinicalNote], why: result.rationale }}
      pending={isPiradsStagingOnly(activeScored.input) ? PIRADS_STAGING_ONLY : undefined}
      reports={{
        line: result ? firstItem(generateAutoImpression(state, [activeScored])) : "",
        impression: state.impressionOverride ?? generateAutoImpression(state, scoredLesions),
        full: generatePiradsReportText(state, scoredLesions),
      }}
    >
      <ClinicalInfoSection />
      <OtherFindingsSection />
      <ImpressionSection />
    </RadsWorkspace>
  );
}

export default function ProstateReportGenerator() {
  return (
    <PiradsReportProvider>
      <ReportContent />
    </PiradsReportProvider>
  );
}
