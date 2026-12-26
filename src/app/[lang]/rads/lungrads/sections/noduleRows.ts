import type { RadsOption, RadsRow } from "@/components/rads/workspace/types";
import { keepShown } from "@/components/rads/workspace/keepShown";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import {
  NODULE_TYPES,
  PRIOR_CATEGORIES,
  SCAN_TYPES,
  SOLID_GREW_OPTIONS,
  SPECIAL_CATEGORIES,
  SUSPICIOUS_FEATURE_OPTIONS,
  crossedThreshold,
  meanDiameterMm,
  sizeConflict,
  type SpecialCategory,
  type SuspiciousFeatures,
} from "@/lib/rads/lungrads";
import type { LungReportNodule } from "../report/types";

/** The first option stands for an exam whose nodules are classified below. */
const NODULE = "nodule";
const EXAMS: RadsOption[] = [
  { value: NODULE, label: "Nodule to classify" },
  { value: "negative_no_nodule", label: "No pulmonary nodules" },
  { value: "benign_calcification", label: "Completely calcified nodule" },
  { value: "benign_fat", label: "Nodule with fat" },
  { value: "incomplete_no_prior", label: "Prior CT pending" },
  { value: "incomplete_lung_not_imaged", label: "Lungs not fully imaged" },
  { value: "infectious_consolidation", label: "Consolidation, suspected infection" },
  { value: "infectious_nodule", label: "Solid nodule ≥ 8 mm, suspected infection" },
];

const LOCATIONS = ["RUL", "RML", "RLL", "LUL", "Lingula", "LLL"].map((label) => ({
  value: label === "Lingula" ? "lingula" : label,
  label,
}));

const PRIOR_KEYS: Record<string, string> = { "2": "2", "3": "3", "4A": "4", "4B": "5", benign: "6" };
const PRIORS = PRIOR_CATEGORIES.filter((c) => c.value !== "").map((c) => ({ ...c, key: PRIOR_KEYS[c.value] }));

const FEATURES = SUSPICIOUS_FEATURE_OPTIONS.map((o) => ({
  value: o.key,
  label: o.label,
  desc: o.key === "other" ? o.desc : undefined,
}));

/** Input rows of one nodule, after the row that settles category 0 and 1 for the whole exam. */
export function noduleRows(
  n: LungReportNodule,
  exam: SpecialCategory,
  setExam: (exam: SpecialCategory) => void,
  update: (patch: Partial<LungReportNodule>) => void,
  size: (field: string) => SizeCheck,
): RadsRow[] {
  const rows: RadsRow[] = [
    {
      kind: "choice", id: "exam", label: "Exam", options: EXAMS, value: exam || NODULE, fixed: true,
      hint: exam ? SPECIAL_CATEGORIES.find((c) => c.value === exam)?.label : undefined,
      onChange: (v) => setExam(v === NODULE ? "" : (v as SpecialCategory)),
    },
  ];
  if (exam) return rows;

  const followed = ["growing", "slow_growing", "stable"].includes(n.scanType);
  rows.push(
    {
      kind: "choice", id: "location", label: "Location", options: LOCATIONS, value: n.location,
      onChange: (v) => update({ location: v as LungReportNodule["location"] }),
    },
    {
      kind: "choice", id: "type", label: "Nodule Type", required: true, value: n.noduleType,
      options: NODULE_TYPES.map(({ value, label }) => ({ value, label })),
      onChange: (v) => update({ noduleType: v as LungReportNodule["noduleType"] }),
    },
    {
      kind: "choice", id: "scan", label: "Scan Context", fixed: true, value: n.scanType,
      options: SCAN_TYPES.map(({ value, label }) => ({ value, label })),
      hint: SCAN_TYPES.find((s) => s.value === n.scanType)?.desc,
      onChange: (v) => update({ scanType: v as LungReportNodule["scanType"] }),
    },
  );
  if (n.scanType === "stable" && n.noduleType !== "ground_glass") {
    rows.push({
      kind: "choice", id: "prior", label: "Previous Lung-RADS category", required: true, value: n.priorCategory,
      options: PRIORS,
      hint: "A stable or decreased nodule steps down from its previous category, unless it grew past a size threshold.",
      onChange: (v) => update({ priorCategory: v as LungReportNodule["priorCategory"] }),
    });
  }
  rows.push({
    kind: "text", id: "size", label: "Mean diameter (mm)", placeholder: "e.g. 7 or 8 6", required: true, value: n.sizeMm,
    hint: "Type the mean, or the long and short axes.", ...size(n.sizeMm),
    onChange: (sizeMm) => update({ sizeMm }),
  });
  if (n.noduleType === "part_solid") {
    rows.push({
      kind: "text", id: "solid", label: "Solid component (mm)", placeholder: "e.g. 5 or 6 4", required: true,
      value: n.solidComponentMm, ...size(n.solidComponentMm),
      onChange: (solidComponentMm) => update({ solidComponentMm }),
    });
  }
  if (n.noduleType === "part_solid" && n.scanType === "growing") {
    rows.push({
      kind: "choice", id: "solidGrew", label: "Growth of the solid component", required: true, value: n.solidGrew,
      options: SOLID_GREW_OPTIONS,
      hint: "Categories 4A and 4B need growth of the solid component, not only of the whole nodule.",
      onChange: (v) => update({ solidGrew: v as LungReportNodule["solidGrew"] }),
    });
  }
  if (followed) {
    rows.push({
      kind: "text", id: "priorSize", label: "Prior size (mm)", placeholder: "e.g. 7 or 8 6", value: n.priorSizeMm,
      hint: n.scanType === "stable" && n.noduleType !== "ground_glass" && !n.priorSizeMm
        ? "Without it, growth past a size threshold is not checked."
        : undefined,
      ...size(n.priorSizeMm), onChange: (priorSizeMm) => update({ priorSizeMm }),
    });
    if (n.noduleType === "part_solid") {
      rows.push({
        kind: "text", id: "priorSolid", label: "Prior solid component (mm)", placeholder: "e.g. 5 or 6 4", value: n.priorSolidMm,
        hint: n.priorSolidMm ? undefined : "Without it, growth of the solid component is not checked.",
        ...size(n.priorSolidMm), onChange: (priorSolidMm) => update({ priorSolidMm }),
      });
    }
  }
  rows.push({
    kind: "multi", id: "features", label: "Additional Suspicious Features (4X)", options: FEATURES,
    values: FEATURES.filter((f) => n.suspicious[f.value]).map((f) => f.value),
    hint: "Any of these features turns a category 3 or 4 nodule into category 4X.",
    onToggle: (v) => {
      const key = v as keyof SuspiciousFeatures;
      update({ suspicious: { ...n.suspicious, [key]: !n.suspicious[key] } });
    },
  });
  return rows;
}

/** The nodule without answers to questions that are not on the screen. */
export const shownNodule = (nodule: LungReportNodule, blank: LungReportNodule) =>
  keepShown(nodule, blank, (n) => noduleRows(n, "", () => {}, () => {}, () => ({})), {
    prior: ["priorCategory"], solid: ["solidComponentMm"], priorSize: ["priorSizeMm"], priorSolid: ["priorSolidMm"],
    solidGrew: ["solidGrew"],
  });

/** Sizes that contradict each other or the scan context. No report is given until they are corrected. */
export function contradiction(n: LungReportNodule): string | undefined {
  const size = meanDiameterMm(n.sizeMm);
  const solid = meanDiameterMm(n.solidComponentMm);
  const conflict = sizeConflict({
    noduleType: n.noduleType, scanType: n.scanType, sizeMm: size, priorSizeMm: meanDiameterMm(n.priorSizeMm),
    solidComponentMm: solid, priorSolidMm: meanDiameterMm(n.priorSolidMm), solidGrew: n.solidGrew,
  });
  if (conflict) return conflict;
  return n.noduleType === "part_solid" && size !== null && solid !== null && solid > size
    ? "The solid component cannot be larger than the whole nodule."
    : undefined;
}

/** Input that is complete but has no category. Undefined when a finding is still missing. */
export function noCategoryReason(n: LungReportNodule): string | undefined {
  const reason = contradiction(n);
  if (reason) return reason;
  const solid = meanDiameterMm(n.solidComponentMm);
  if (n.noduleType !== "part_solid" || meanDiameterMm(n.sizeMm) === null || solid === null) return undefined;
  if (n.scanType === "slow_growing" && solid < 4) {
    return "Lung-RADS v2026 gives no category for a slow-growing part-solid nodule with a solid component under 4 mm.";
  }
  const crossed = crossedThreshold({
    specialCategory: "", noduleType: n.noduleType, scanType: n.scanType, sizeMm: meanDiameterMm(n.sizeMm),
    solidComponentMm: solid, priorCategory: n.priorCategory, priorSizeMm: meanDiameterMm(n.priorSizeMm),
    priorSolidMm: meanDiameterMm(n.priorSolidMm), solidGrew: n.solidGrew, suspicious: n.suspicious, significantFinding: false,
  });
  if (n.scanType === "growing" && n.solidGrew === "no" && !crossed) {
    return "Lung-RADS v2026 names no category for a part-solid nodule that grew without growth of its solid component, unless it passed a size threshold. Enter the prior sizes to check the threshold.";
  }
  return undefined;
}
