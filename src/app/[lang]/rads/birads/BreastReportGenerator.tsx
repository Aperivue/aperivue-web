"use client";

import { BiRadsReportProvider, useBiRadsReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import { findingRows } from "./sections/findingRows";
import { generateAutoImpression, generateBiRadsReportText } from "./report/reportTextGenerator";
import type { BiRadsLesion } from "./report/types";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { useRadsText } from "@/components/rads/useRadsText";
import { BREAST_LOCATIONS, LATERALITY_OPTIONS, describeFinding, getCategoryInfo, type BiRadsModality } from "@/lib/rads/birads";
import { parseSizes } from "@/lib/rads/measure";
import { firstItem } from "@/lib/rads/reportLine";

const MODALITIES = [
  { value: "mammo", label: "Mammography" },
  { value: "us", label: "Ultrasound" },
  { value: "mri", label: "MRI" },
];

function ReportContent() {
  const t = useRadsText();
  const { state, dispatch, form, activeLesion } = useBiRadsReport();
  const { modality } = state;
  const unit = modality === "us" ? "mm" : "cm";
  const checkSize = useSizeCheck(unit, unit === "mm" ? 200 : 20);
  const id = activeLesion.id;
  const update = (payload: Partial<BiRadsLesion>) => dispatch({ type: "UPDATE_LESION", id, payload });
  const info = activeLesion.selectedCategory ? getCategoryInfo(activeLesion.selectedCategory, modality) : null;
  const label = (options: { value: string; label: string }[], value: string) =>
    t(options.find((o) => o.value === value)?.label ?? "");

  return (
    <RadsWorkspace
      slug="birads"
      form={form}
      modes={[{
        label: "Modality", options: MODALITIES, value: modality,
        onChange: (v) => form.setSettings({ modality: v as BiRadsModality }),
      }]}
      items={state.lesions.map((l) => ({
        id: l.id,
        title: [label(LATERALITY_OPTIONS, l.laterality), label(BREAST_LOCATIONS, l.position), l.size && `${parseSizes(l.size, unit).join(" x ")} ${unit}`]
          .filter(Boolean).join(", ") || l.label,
        category: l.selectedCategory ? getCategoryInfo(l.selectedCategory, modality).label : undefined,
      }))}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_LESION", id: next })}
      addLabel="+ Add Finding"
      onAdd={() => dispatch({ type: "ADD_LESION" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_LESION", id })}
      onRemove={() => dispatch({ type: "REMOVE_LESION", id })}
      name={{ value: activeLesion.label, onChange: (value) => update({ label: value }) }}
      rows={findingRows(
        activeLesion,
        modality,
        state.tissue[modality],
        (key, value) => dispatch({ type: "SET_TISSUE", key, value }),
        update,
        checkSize(activeLesion.size),
      )}
      result={info && {
        category: info.label,
        level: info.level,
        risk: info.malignancyRisk === "N/A" ? undefined : info.malignancyRisk,
        advice: [info.management],
        why: describeFinding(modality, activeLesion.findingType[modality], activeLesion.descriptors[modality]) || undefined,
        whyLabel: "Descriptors",
      }}
      pending="Choose the BI-RADS category. The calculator does not assign it."
      reports={{
        line: info ? firstItem(generateAutoImpression({ ...state, lesions: [activeLesion] })) : "",
        impression: state.impressionOverride ?? generateAutoImpression(state),
        full: generateBiRadsReportText(state),
      }}
    >
      <ClinicalInfoSection />
      <OtherFindingsSection />
      <ImpressionSection />
    </RadsWorkspace>
  );
}

export default function BreastReportGenerator() {
  return (
    <BiRadsReportProvider>
      <ReportContent />
    </BiRadsReportProvider>
  );
}
