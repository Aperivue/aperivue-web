"use client";

import { LiradsReportProvider, useLiradsReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import { observationRows } from "./sections/observationRows";
import { generateAutoImpression, generateLiradsReportText } from "./report/reportTextGenerator";
import type { LiradsObservation, LiradsReportState, ScoredLiradsObservation } from "./report/types";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useSizeNote } from "@/components/rads/workspace/useSizeNote";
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

/** The warning that LI-RADS does not apply stays with a single observation. */
function lineReport(state: LiradsReportState, scored: ScoredLiradsObservation): string {
  if (!scored.result) return "";
  const applicable = { ...state, clinicalInfo: { ...state.clinicalInfo, applicableContext: "" as const } };
  const line = firstItem(generateAutoImpression(applicable, [scored]));
  return state.clinicalInfo.applicableContext === "not_applicable"
    ? `${line}\n${firstItem(generateAutoImpression(state, [scored]))}`
    : line;
}

function ReportContent() {
  const sizeNote = useSizeNote("mm", 300);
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
      }))}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_OBSERVATION", id: next })}
      addLabel="+ Add Observation"
      onAdd={() => dispatch({ type: "ADD_OBSERVATION" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_OBSERVATION", id })}
      onRemove={() => dispatch({ type: "REMOVE_OBSERVATION", id })}
      name={{ value: activeObservation.label, onChange: (label) => update({ label }) }}
      rows={observationRows(activeObservation, state.modality, state.contrastAgent, update, sizeNote(activeObservation.sizeMm))}
      result={result && {
        category: result.category,
        level: state.clinicalInfo.applicableContext === "not_applicable" ? "provisional only" : undefined,
        advice: [result.management],
        why: result.rationale,
      }}
      reports={{
        line: lineReport(state, activeScored),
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
