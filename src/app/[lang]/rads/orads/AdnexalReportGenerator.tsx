"use client";

import { OradsReportProvider, useOradsReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import { countError, lesionRows } from "./sections/lesionRows";
import { generateAutoImpression, generateOradsReportText } from "./report/reportTextGenerator";
import { ORADS_LATERALITY, type MriLesionFields, type OradsLesion, type OradsSystem, type UsLesionFields } from "./report/types";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { useRadsText } from "@/components/rads/useRadsText";
import PickedCriteria, { type CriteriaBySystem } from "@/components/rads/PickedCriteria";
import { ORADS_PENDING_DEFAULT } from "@/lib/rads/orads";
import { firstItem } from "@/lib/rads/reportLine";

const SYSTEMS = [
  { value: "us", label: "O-RADS US", desc: "v2022" },
  { value: "mri", label: "O-RADS MRI", desc: "2022" },
];

function ReportContent() {
  const t = useRadsText();
  const checkSize = useSizeCheck("cm", 40);
  const { state, dispatch, form, activeLesion, scoredLesions, activeScored } = useOradsReport();
  const id = activeLesion.id;
  const update = (payload: Partial<Omit<OradsLesion, "us" | "mri">>) => dispatch({ type: "UPDATE_LESION", id, payload });
  const { result } = activeScored;
  // The default message is replaced by the list of missing descriptors.
  const pending = activeScored.pending === ORADS_PENDING_DEFAULT ? undefined : activeScored.pending;

  return (
    <RadsWorkspace
      slug="orads"
      form={form}
      modes={[{
        label: "System", options: SYSTEMS, value: state.system,
        onChange: (system) => form.setSettings({ system: system as OradsSystem }),
      }]}
      items={scoredLesions.map(({ lesion: l, sizeCmNum, result: r }) => ({
        id: l.id,
        title: [l.laterality && t(ORADS_LATERALITY.find((x) => x.value === l.laterality)?.label ?? ""), sizeCmNum && `${sizeCmNum} cm`]
          .filter(Boolean).join(", ") || l.label,
        category: r?.category,
        error: checkSize(l.sizeCm).error ?? (state.system === "us" ? countError(l.us.papillaryProjections) : undefined),
      }))}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_LESION", id: next })}
      addLabel="+ Add Lesion"
      onAdd={() => dispatch({ type: "ADD_LESION" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_LESION", id })}
      onRemove={() => dispatch({ type: "REMOVE_LESION", id })}
      name={{ value: activeLesion.label, onChange: (label) => update({ label }) }}
      rows={lesionRows(
        activeLesion,
        state.system,
        {
          menopausal: state.clinicalInfo.menopausal,
          set: (menopausal) => dispatch({ type: "SET_CLINICAL_INFO", payload: { menopausal } }),
        },
        update,
        (payload: Partial<UsLesionFields>) => dispatch({ type: "UPDATE_US", id, payload }),
        (payload: Partial<MriLesionFields>) => dispatch({ type: "UPDATE_MRI", id, payload }),
        checkSize(activeLesion.sizeCm),
      )}
      result={result && {
        category: result.category,
        level: result.riskCategory,
        risk: result.riskPercent === "N/A" ? undefined : result.riskPercent,
        advice: [result.management, result.note ?? ""],
        why: result.rationale,
      }}
      pending={pending}
      reports={{
        line: result ? firstItem(generateAutoImpression(state, [activeScored])) : "",
        impression: state.impressionOverride ?? generateAutoImpression(state, scoredLesions),
        full: generateOradsReportText(state, scoredLesions),
      }}
    >
      <ClinicalInfoSection />
      <OtherFindingsSection />
      <ImpressionSection />
    </RadsWorkspace>
  );
}

function Criteria(props: CriteriaBySystem<OradsSystem>) {
  return <PickedCriteria picked={useOradsReport().state.system} {...props} />;
}

export default function AdnexalReportGenerator(criteria: CriteriaBySystem<OradsSystem>) {
  return (
    <OradsReportProvider>
      <ReportContent />
      <Criteria {...criteria} />
    </OradsReportProvider>
  );
}
