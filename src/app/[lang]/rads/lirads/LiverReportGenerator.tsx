"use client";

import { LiradsReportProvider, useLiradsReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import { observationRows } from "./sections/observationRows";
import { generateAutoImpression, generateLiradsReportText } from "./report/reportTextGenerator";
import type { LiradsObservation } from "./report/types";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { firstItem } from "@/lib/rads/reportLine";
import type { LiradsContrastAgent, LiradsModality } from "@/lib/rads/lirads";

const MODALITIES = [
  { value: "ct", label: "CT" },
  { value: "mri", label: "MRI" },
];
const AGENTS = [
  { value: "eca", label: "ECA", desc: "Extracellular agent" },
  { value: "hba", label: "HBA", desc: "Hepatobiliary agent" },
];

function ReportContent() {
  const checkSize = useSizeCheck("mm", 300);
  const { state, dispatch, form, activeObservation, scoredObservations, activeScored } = useLiradsReport();
  const id = activeObservation.id;
  const update = (payload: Partial<LiradsObservation>) => dispatch({ type: "UPDATE_OBSERVATION", id, payload });
  const result = activeScored.result;

  return (
    <RadsWorkspace
      slug="lirads"
      form={form}
      modes={[
        {
          label: "Technique", options: MODALITIES, value: state.modality,
          onChange: (v) => form.setSettings({
            modality: v as LiradsModality,
            // LI-RADS covers hepatobiliary agents on MRI only.
            contrastAgent: v === "ct" ? "eca" : state.contrastAgent,
          }),
        },
        ...(state.modality === "mri"
          ? [{
              label: "Contrast agent", options: AGENTS, value: state.contrastAgent,
              onChange: (v: string) => form.setSettings({ contrastAgent: v as LiradsContrastAgent }),
            }]
          : []),
      ]}
      items={scoredObservations.map(({ observation: o, sizeMmNum, result: r }) => ({
        id: o.id,
        title: [o.segment && `S${o.segment}`, sizeMmNum && `${sizeMmNum} mm`].filter(Boolean).join(", ") || o.label,
        category: r?.category,
        error: checkSize(o.sizeMm).error,
      }))}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_OBSERVATION", id: next })}
      addLabel="+ Add Observation"
      onAdd={() => dispatch({ type: "ADD_OBSERVATION" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_OBSERVATION", id })}
      onRemove={() => dispatch({ type: "REMOVE_OBSERVATION", id })}
      name={{ value: activeObservation.label, onChange: (label) => update({ label }) }}
      rows={observationRows(activeObservation, state.modality, state.contrastAgent, update, checkSize(activeObservation.sizeMm))}
      result={result && {
        category: result.category,
        advice: [result.management],
        why: result.rationale,
      }}
      pending={state.clinicalInfo.applicableContext === "not_applicable"
        ? "LI-RADS does not apply to this patient, so no category is given."
        : undefined}
      reports={{
        line: result ? firstItem(generateAutoImpression(state, [activeScored])) : "",
        impression: state.impressionOverride ?? generateAutoImpression(state, scoredObservations),
        full: generateLiradsReportText(state, scoredObservations),
      }}
    >
      <ClinicalInfoSection />
      <OtherFindingsSection />
      <ImpressionSection />
    </RadsWorkspace>
  );
}

export default function LiverReportGenerator() {
  return (
    <LiradsReportProvider>
      <ReportContent />
    </LiradsReportProvider>
  );
}
