"use client";

import { LungReportProvider, parseMm, useLungReport } from "./report/ReportContext";
import ClinicalInfoSection from "./sections/ClinicalInfoSection";
import MediastinumSection from "./sections/MediastinumSection";
import OtherFindingsSection from "./sections/OtherFindingsSection";
import ImpressionSection from "./sections/ImpressionSection";
import { contradiction, noCategoryReason, noduleRows } from "./sections/noduleRows";
import { generateAutoImpression, generateLungReportText } from "./report/reportTextGenerator";
import type { LungReportNodule, ScoredLungNodule } from "./report/types";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsText } from "@/components/rads/useRadsText";
import {
  NODULE_TYPES,
  NO_SUSPICIOUS_FEATURES,
  SCAN_TYPES,
  SPECIAL_CATEGORIES,
  SUSPICIOUS_FEATURE_OPTIONS,
  scoreLungRads,
  type LungRadsResult,
} from "@/lib/rads/lungrads";
import { firstItem } from "@/lib/rads/reportLine";

function ReportContent() {
  const t = useRadsText();
  const { state, dispatch, form, activeNodule, scoredNodules, activeScored } = useLungReport();
  const id = activeNodule.id;
  const exam = state.specialCategory;
  const update = (payload: Partial<LungReportNodule>) => dispatch({ type: "UPDATE_NODULE", id, payload });
  const checkSize = useSizeCheck("mm", 100, (field) => `${t("Mean diameter:")} ${parseMm(field)} mm`, 2);

  // Category 0 and 1 belong to the exam, so no nodule is involved.
  const examResult = exam
    ? scoreLungRads({
        specialCategory: exam, noduleType: "", scanType: "baseline", sizeMm: null, solidComponentMm: null,
        priorCategory: "", priorSizeMm: null, priorSolidMm: null, solidGrew: "", suspicious: NO_SUSPICIOUS_FEATURES, significantFinding: state.significantFinding,
      })
    : null;
  const examReason = SPECIAL_CATEGORIES.find((s) => s.value === exam)?.label;
  const nodules = exam
    ? {}
    : {
        addLabel: "+ Add Nodule",
        onAdd: () => dispatch({ type: "ADD_NODULE" }),
        onDuplicate: () => dispatch({ type: "DUPLICATE_NODULE", id }),
        onRemove: () => dispatch({ type: "REMOVE_NODULE", id }),
        name: { value: activeNodule.label, onChange: (label: string) => update({ label }) },
      };

  return (
    <RadsWorkspace
      slug="lungrads"
      form={form}
      items={exam ? [{ id, title: "" }] : scoredNodules.map(({ nodule, sizeMmNum, result }) => ({
        id: nodule.id,
        title: [nodule.location === "lingula" ? "Lingula" : nodule.location, sizeMmNum && `${sizeMmNum} mm`]
          .filter(Boolean).join(", ") || nodule.label,
        category: result?.displayCategory,
        error: [nodule.sizeMm, nodule.solidComponentMm, nodule.priorSizeMm, nodule.priorSolidMm]
          .map((field) => checkSize(field).error).find(Boolean) ?? contradiction(nodule),
      }))}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_NODULE", id: next })}
      {...nodules}
      rows={noduleRows(activeNodule, exam, (value) => dispatch({ type: "SET_SPECIAL_CATEGORY", value }), update, checkSize)}
      result={examResult ? view(examResult, examReason) : activeScored.result && view(activeScored.result, findings(activeScored))}
      pending={noCategoryReason(activeNodule)}
      reports={{
        line: examResult || activeScored.result ? firstItem(generateAutoImpression(state, [activeScored])) : "",
        impression: state.impressionOverride ?? generateAutoImpression(state, scoredNodules),
        full: generateLungReportText(state, scoredNodules),
      }}
    >
      <ClinicalInfoSection />
      <MediastinumSection />
      <OtherFindingsSection />
      <ImpressionSection />
    </RadsWorkspace>
  );
}

function view(r: LungRadsResult, why: RadsResultView["why"]): RadsResultView {
  const followUp = r.followUpInterval === r.recommendation ? "" : r.followUpInterval;
  return { category: r.displayCategory, level: r.level, advice: [r.recommendation, followUp], why };
}

/** The findings that the category table was read with. */
function findings({ nodule: n, sizeMmNum, solidComponentMmNum, crossedThreshold }: ScoredLungNodule): RadsResultView["why"] {
  const label = (options: readonly { value: string; label: string }[], value: string) =>
    options.find((o) => o.value === value)?.label ?? "";
  return [
    { label: label(NODULE_TYPES, n.noduleType), value: `${sizeMmNum} mm` },
    ...(n.noduleType === "part_solid" ? [{ label: "Solid component", value: `${solidComponentMmNum} mm` }] : []),
    { label: crossedThreshold && n.scanType === "stable" ? "Grew less than 2 mm, past a size threshold (Note 3)" : label(SCAN_TYPES, n.scanType), value: "" },
    ...(n.noduleType === "part_solid" && n.scanType === "growing"
      ? [{ label: "Growth of the solid component", value: n.solidGrew === "yes" ? "≥ 2 mm" : "< 2 mm" }]
      : []),
    ...(crossedThreshold && n.scanType === "growing" ? [{ label: "Passed a size threshold (Note 3)", value: "" }] : []),
    ...(n.scanType === "stable" && n.noduleType !== "ground_glass"
      ? [{ label: "Previous Lung-RADS category", value: n.priorCategory }]
      : []),
    ...SUSPICIOUS_FEATURE_OPTIONS.filter((o) => n.suspicious[o.key]).map((o) => ({ label: o.label, value: "" })),
  ];
}

export default function LungRadsReportGenerator() {
  return (
    <LungReportProvider>
      <ReportContent />
    </LungReportProvider>
  );
}
