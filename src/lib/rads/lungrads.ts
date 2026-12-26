// ---------------------------------------------------------------------------
// Lung-RADS v2026 scoring engine
// All logic runs client-side. Zero server calls.
// Reference: ACR Lung-RADS v2026 (release November 2026), table and Notes 1-15.
// "Note N" in the comments below refers to that document.
//
// Covered: solid, part-solid and ground-glass nodules by size, and category 0.
// Not covered: juxtapleural nodules, airway nodules, atypical pulmonary cysts
// and suspected chronic nodular disease.
// ---------------------------------------------------------------------------

// ── Shared types ──────────────────────────────────────────────────────────

export interface LungNoduleEntry {
  id: string;
  label: string; // e.g. "Nodule 1"
  location: LungNoduleLocation;
  sizeMm: number | null; // total mean diameter in mm (Note 2)
  priorSizeMm: number | null; // prior exam size for growth assessment
}

import { parseSizes } from "./measure";

export type LungNoduleLocation =
  | "RUL"
  | "RML"
  | "RLL"
  | "LUL"
  | "lingula"
  | "LLL"
  | "";

export const LUNG_NODULE_LOCATIONS: { value: LungNoduleLocation; label: string }[] = [
  { value: "", label: "Not specified" },
  { value: "RUL", label: "Right upper lobe" },
  { value: "RML", label: "Right middle lobe" },
  { value: "RLL", label: "Right lower lobe" },
  { value: "LUL", label: "Left upper lobe" },
  { value: "lingula", label: "Lingula" },
  { value: "LLL", label: "Left lower lobe" },
];

// ── Nodule morphology ────────────────────────────────────────────────────

export type NoduleType = "solid" | "part_solid" | "ground_glass" | "";

export const NODULE_TYPES: { value: NoduleType; label: string; desc: string }[] = [
  { value: "solid", label: "Solid", desc: "Completely solid attenuation" },
  { value: "part_solid", label: "Part-solid", desc: "Both ground-glass and solid components" },
  { value: "ground_glass", label: "Ground-glass (GGN)", desc: "Pure ground-glass attenuation" },
];

// ── Scan context ─────────────────────────────────────────────────────────

export type ScanType =
  | "baseline"
  | "new"
  | "new_after_0"
  | "stable"
  | "slow_growing"
  | "growing";

export const SCAN_TYPES: { value: ScanType; label: string; desc: string }[] = [
  { value: "baseline", label: "Baseline", desc: "First LDCT scan, no prior comparison" },
  { value: "new", label: "New", desc: "Not seen on prior LDCT" },
  { value: "new_after_0", label: "New at category 0 follow-up", desc: "First seen on the 1–3 month LDCT that follows a category 0 exam" },
  { value: "stable", label: "Stable", desc: "Stable, decreased, or grown by less than 2 mm at follow-up LDCT" },
  { value: "slow_growing", label: "Slow-growing", desc: "Growth over multiple screening exams, never 2 mm or more within 12 months" },
  { value: "growing", label: "Growing", desc: "Mean diameter increased by 2 mm or more within 12 months" },
];

// ── Category 0/1 special reasons ─────────────────────────────────────────

export type SpecialCategory =
  | "" // not applicable
  | "incomplete_no_prior"
  | "incomplete_lung_not_imaged"
  | "infectious_consolidation"
  | "infectious_nodule"
  | "negative_no_nodule"
  | "benign_calcification"
  | "benign_fat";

export const SPECIAL_CATEGORIES: { value: SpecialCategory; label: string; category: string }[] = [
  { value: "", label: "None (proceed to nodule assessment)", category: "" },
  { value: "incomplete_no_prior", label: "Prior CT being located for comparison", category: "0" },
  { value: "incomplete_lung_not_imaged", label: "Lung(s) not fully imaged", category: "0" },
  { value: "infectious_consolidation", label: "Segmental or lobar consolidation, suspected infection or inflammation", category: "0" },
  { value: "infectious_nodule", label: "Solid nodule ≥ 8 mm, suspected infection or inflammation", category: "0" },
  { value: "negative_no_nodule", label: "No pulmonary nodules", category: "1" },
  { value: "benign_calcification", label: "Completely calcified nodule (benign)", category: "1" },
  { value: "benign_fat", label: "Nodule with fat density (hamartoma)", category: "1" },
];

// ── Prior category (stable nodules) ──────────────────────────────────────

// A stable or decreased nodule steps down from its previous category (Note 6),
// so size alone cannot classify it.
export type PriorCategory = "" | "2" | "3" | "4A" | "4B" | "benign";

export const PRIOR_CATEGORIES: { value: PriorCategory; label: string }[] = [
  { value: "", label: "Select previous category..." },
  { value: "2", label: "Category 2" },
  { value: "3", label: "Category 3, stable or decreased at 6-month CT" },
  { value: "4A", label: "Category 4A, stable or decreased at 3-month CT" },
  { value: "4B", label: "Category 4B, stable or decreased at 3-month CT, no diagnostic evaluation" },
  { value: "benign", label: "Category 2 to 4X, proven benign after workup" },
];

// ── Suspicious features (category 4X) ────────────────────────────────────

// Note 14: features that raise the suspicion of lung cancer turn a category 3
// or 4 nodule into 4X. They are unrelated to the S modifier (Note 15).
export interface SuspiciousFeatures {
  spiculation: boolean;
  lymphadenopathy: boolean;
  directInvasion: boolean;
  pleuralEffusion: boolean;
  other: boolean;
}

export const NO_SUSPICIOUS_FEATURES: SuspiciousFeatures = {
  spiculation: false,
  lymphadenopathy: false,
  directInvasion: false,
  pleuralEffusion: false,
  other: false,
};

export const SUSPICIOUS_FEATURE_OPTIONS: { key: keyof SuspiciousFeatures; label: string; desc: string }[] = [
  { key: "spiculation", label: "Spiculation", desc: "Irregular or spiculated margins" },
  { key: "lymphadenopathy", label: "Lymphadenopathy", desc: "Suspicious mediastinal or hilar lymph nodes" },
  { key: "directInvasion", label: "Direct invasion", desc: "Chest wall, mediastinal, or vascular invasion" },
  { key: "pleuralEffusion", label: "Pleural effusion", desc: "New or increasing pleural effusion" },
  { key: "other", label: "Other suspicious finding", desc: "e.g. overt metastatic disease, or a GGN that doubles in size within 1 year" },
];

// ── Growth of the solid component (growing part-solid nodules) ───────────

// The 4A and 4B rows name a growing solid component, not growth of the whole nodule.
export type SolidGrew = "" | "yes" | "no";

export const SOLID_GREW_OPTIONS: { value: SolidGrew; label: string }[] = [
  { value: "yes", label: "Grew by 2 mm or more" },
  { value: "no", label: "Did not grow by 2 mm" },
];

// ── Input and result types ───────────────────────────────────────────────

export interface LungRadsInput {
  specialCategory: SpecialCategory;
  noduleType: NoduleType;
  scanType: ScanType;
  sizeMm: number | null; // total mean diameter
  solidComponentMm: number | null; // part-solid only: mean diameter of the solid component
  priorCategory: PriorCategory; // stable solid and part-solid nodules only
  priorSizeMm: number | null; // followed nodules: total mean diameter on the prior exam
  priorSolidMm: number | null; // followed part-solid nodules only
  solidGrew: SolidGrew; // growing part-solid nodules only
  suspicious: SuspiciousFeatures;
  significantFinding: boolean; // S modifier: significant finding unrelated to lung cancer
}

export type LungRadsCategory = "0" | "1" | "2" | "3" | "4A" | "4B" | "4X";

export interface LungRadsResult {
  category: LungRadsCategory;
  displayCategory: string; // "Lung-RADS 2", or "Lung-RADS 2S" with the S modifier
  level: string;         // ACR descriptor, e.g. "Low Suspicion for Malignancy"
  sModifier: boolean;
  recommendation: string;
  followUpInterval: string;
}

// ── Main scoring function ────────────────────────────────────────────────

export function scoreLungRads(input: LungRadsInput): LungRadsResult | null {
  const { specialCategory, noduleType, scanType, priorCategory, significantFinding } = input;

  if (specialCategory) {
    const spec = SPECIAL_CATEGORIES.find((s) => s.value === specialCategory);
    if (!spec) return null;
    return spec.category === "0"
      ? makeLungRads("0", CATEGORY_0_MANAGEMENT[specialCategory], significantFinding)
      : makeLungRads("1", MANAGEMENT["1"], significantFinding);
  }

  const sizeMm = toWholeMm(input.sizeMm);
  const solidMm = toWholeMm(input.solidComponentMm);
  if (!noduleType || sizeMm === null) return null;

  let sizeCategory: SizeCategory | null;
  if (noduleType === "solid") {
    sizeCategory = scoreSolid(sizeMm, scanType, priorCategory);
  } else if (noduleType === "part_solid") {
    // The solid component is part of the nodule, so it cannot be the larger of the two.
    if (solidMm === null || solidMm > sizeMm) return null;
    sizeCategory = scorePartSolid(sizeMm, solidMm, scanType, priorCategory);
    if (scanType === "growing" && input.solidGrew !== "yes") {
      // No row covers growth outside the solid component. Only a passed size threshold gives a category (Note 3).
      sizeCategory = input.solidGrew === "no" ? crossedThreshold(input) : null;
    }
  } else {
    sizeCategory = scoreGroundGlass(sizeMm, scanType);
  }
  if (sizeCategory === null) return null;
  const crossed = crossedThreshold(input);
  if (crossed && RANK.indexOf(crossed) > RANK.indexOf(sizeCategory)) sizeCategory = crossed;

  // 4X applies to category 3 and 4 nodules only (Note 14).
  const hasSuspiciousFeature = Object.values(input.suspicious).some(Boolean);
  const isPositive = sizeCategory !== "1" && sizeCategory !== "2";
  const category = hasSuspiciousFeature && isPositive ? "4X" : sizeCategory;

  // 4X follows the 4B management of the same nodule type.
  const management =
    category === "4B" || category === "4X"
      ? management4B(noduleType, noduleType === "solid" ? sizeMm : solidMm)
      : MANAGEMENT[category];
  return makeLungRads(category, management, significantFinding);
}

type SizeCategory = "1" | "2" | "3" | "4A" | "4B";

/** Diameters are reported in whole millimetres (Note 2). Null when there is no usable size. */
export function toWholeMm(mm: number | null): number | null {
  if (mm === null || !Number.isFinite(mm)) return null;
  const whole = Math.round(mm);
  return whole > 0 ? whole : null;
}

/**
 * Mean diameter from the text of a size field. Each axis is rounded to a whole millimetre
 * before averaging, and the mean is rounded again (Note 2). One number is taken as the mean.
 */
export function meanDiameterMm(text: string): number | null {
  const axes = parseSizes(text, "mm", 2).map(Math.round);
  return axes.length > 0 ? toWholeMm(axes.reduce((a, b) => a + b, 0) / axes.length) : null;
}

// ── Current and prior sizes against the scan context (Notes 3 and 8) ─────

export interface LungSizes {
  noduleType: NoduleType;
  scanType: ScanType;
  sizeMm: number | null;
  priorSizeMm: number | null;
  solidComponentMm: number | null;
  priorSolidMm: number | null;
  solidGrew: SolidGrew;
}

/** Growth is an increase of 2 mm or more in mean diameter (Note 3). */
const GROWTH_MM = 2;

/** Why the entered sizes and the scan context cannot both be right. The reader has to correct one of them. */
export function sizeConflict(s: LungSizes): string | undefined {
  if (!["stable", "slow_growing", "growing"].includes(s.scanType)) return undefined;
  const partSolid = s.noduleType === "part_solid";
  if (partSolid && s.priorSizeMm !== null && s.priorSolidMm !== null && s.priorSolidMm > s.priorSizeMm)
    return "The prior solid component cannot be larger than the whole prior nodule.";

  const change = (now: number | null, before: number | null) => (now === null || before === null ? null : now - before);
  const changes = [
    change(s.sizeMm, s.priorSizeMm),
    ...(partSolid ? [change(s.solidComponentMm, s.priorSolidMm)] : []),
  ];
  const known = changes.filter((c) => c !== null);
  if (partSolid && s.scanType === "growing" && s.solidGrew) {
    const [total, solid] = changes;
    if (solid !== null && solid >= GROWTH_MM !== (s.solidGrew === "yes"))
      return "The sizes of the solid component do not match the answer on its growth. Check one of them.";
    if (s.solidGrew === "no" && total !== null && total < GROWTH_MM)
      return "The sizes show growth of less than 2 mm. Check the sizes or the scan context.";
  }
  if (s.scanType === "stable")
    return known.some((c) => c >= GROWTH_MM)
      ? "The sizes show growth of 2 mm or more, so the nodule is not stable. Check the sizes or the scan context."
      : undefined;
  // Growth can be in either diameter, so it is ruled out only when every one of them is known.
  if (known.length < changes.length) return undefined;
  if (s.scanType === "growing" && known.every((c) => c < GROWTH_MM))
    return "The sizes show growth of less than 2 mm. Check the sizes or the scan context.";
  if (s.scanType === "slow_growing" && known.every((c) => c <= 0) && known.some((c) => c < 0))
    return "The sizes show a decrease. Check the sizes or the scan context.";
  return undefined;
}

const RANK: SizeCategory[] = ["1", "2", "3", "4A", "4B"];

/**
 * Category by size of a nodule that enlarged past a size threshold (Note 3) without matching a growth
 * row, or null: a nodule entered as stable that grew by less than 2 mm, or a growing part-solid nodule
 * whose solid component did not grow. The thresholds are those of first detection, read for both exams.
 * The table names ground-glass nodules >= 30 mm that are stable, so they stay in category 2, and a
 * nodule proven benign stays in category 1.
 */
export function crossedThreshold(input: LungRadsInput): SizeCategory | null {
  const { noduleType, scanType, priorCategory } = input;
  const growing = scanType === "growing" && noduleType === "part_solid" && input.solidGrew === "no";
  if (!growing && (scanType !== "stable" || priorCategory === "benign")) return null;
  const size = toWholeMm(input.sizeMm);
  const priorSize = toWholeMm(input.priorSizeMm);
  if (size === null) return null;
  // Growth of 2 mm or more contradicts "stable" (sizeConflict), so nothing is concluded from it.
  if (!growing && priorSize !== null && size - priorSize >= GROWTH_MM) return null;

  let now: SizeCategory | null;
  let before: SizeCategory | null;
  if (noduleType === "solid") {
    if (priorSize === null) return null;
    now = scoreSolid(size, "baseline", "");
    before = scoreSolid(priorSize, "baseline", "");
  } else if (noduleType === "part_solid") {
    const solid = toWholeMm(input.solidComponentMm);
    const priorSolid = toWholeMm(input.priorSolidMm);
    if (solid === null || (priorSolid !== null && solid - priorSolid >= GROWTH_MM)) return null;
    now = scorePartSolid(size, solid, "baseline", "");
    if (priorSolid === null) {
      // Under 6 mm in total the prior solid component does not change the category.
      if (priorSize === null || priorSize >= 6) return null;
      before = "2";
    } else {
      // Without the prior total, the highest category that the prior solid component allows.
      before = scorePartSolid(priorSize ?? Math.max(6, priorSolid), priorSolid, "baseline", "");
    }
  } else return null;
  return now && before && RANK.indexOf(now) > RANK.indexOf(before) ? now : null;
}

// ── Solid nodules ────────────────────────────────────────────────────────

function scoreSolid(
  sizeMm: number,
  scanType: ScanType,
  priorCategory: PriorCategory,
): SizeCategory | null {
  switch (scanType) {
    case "baseline":
      if (sizeMm < 6) return "2";
      if (sizeMm < 8) return "3";
      if (sizeMm < 15) return "4A";
      return "4B";
    case "new":
      if (sizeMm < 4) return "2";
      if (sizeMm < 6) return "3";
      if (sizeMm < 8) return "4A";
      return "4B";
    case "new_after_0":
      return "2"; // any size (Note 12)
    case "slow_growing":
      return sizeMm < 8 ? "2" : "4B"; // Note 8
    case "growing":
      return sizeMm < 8 ? "4A" : "4B";
    case "stable":
      return stepDown(priorCategory);
  }
}

// ── Part-solid nodules ───────────────────────────────────────────────────

function scorePartSolid(
  sizeMm: number,
  solidMm: number,
  scanType: ScanType,
  priorCategory: PriorCategory,
): SizeCategory | null {
  switch (scanType) {
    case "baseline":
      if (sizeMm < 6) return "2";
      if (solidMm < 6) return "3";
      if (solidMm < 8) return "4A";
      return "4B";
    case "new":
    case "new_after_0": // the category 0 follow-up row names solid nodules only
      // A new nodule under 6 mm in total also matches a 4A or 4B row through its
      // solid component. The table does not rank the rows. Category 3 is used
      // because the "new < 6 mm total" row could never apply otherwise.
      if (sizeMm < 6) return "3";
      return solidMm < 4 ? "4A" : "4B";
    case "slow_growing":
      // The table and Note 8 give a category only from a 4 mm solid component.
      return solidMm < 4 ? null : "4B";
    case "growing":
      return solidMm < 4 ? "4A" : "4B";
    case "stable":
      return stepDown(priorCategory);
  }
}

// ── Ground-glass nodules ─────────────────────────────────────────────────

function scoreGroundGlass(sizeMm: number, scanType: ScanType): SizeCategory {
  // The table lists < 6 mm at baseline or new only. A followed nodule that is
  // still under 6 mm has not reached a higher size category (Note 3).
  if (sizeMm < 6) return "1";
  if (sizeMm < 30) return "2";
  switch (scanType) {
    case "baseline":
    case "new":
    case "new_after_0":
      return "3";
    case "stable":
    case "slow_growing":
      return "2";
    case "growing":
      return "4B";
  }
}

// ── Stepped management of stable nodules (Note 6) ────────────────────────

function stepDown(priorCategory: PriorCategory): SizeCategory | null {
  switch (priorCategory) {
    case "":
      return null;
    case "4B":
      return "4A";
    case "4A":
      return "3";
    case "2":
    case "3":
      return "2";
    case "benign":
      return "1";
  }
}

// ── Result text ──────────────────────────────────────────────────────────

type Management = Pick<LungRadsResult, "recommendation" | "followUpInterval">;

const LEVELS: Record<LungRadsCategory, string> = {
  "0": "Inconclusive",
  "1": "Negative",
  "2": "Likely Benign or Indolent Behavior",
  "3": "Low Suspicion for Malignancy",
  "4A": "Moderate Suspicion for Malignancy",
  "4B": "High Suspicion for Malignancy",
  "4X": "Very High Suspicion for Malignancy",
};

const SHORT_FOLLOW_UP: Management = {
  recommendation: "LDCT in 1–3 months.",
  followUpInterval: "LDCT in 1–3 months.",
};

const CATEGORY_0_MANAGEMENT: Record<string, Management> = {
  incomplete_no_prior: {
    recommendation: "Comparison to prior chest CT.",
    followUpInterval: "Temporary until the prior CT is available.",
  },
  incomplete_lung_not_imaged: {
    recommendation: "Additional lung cancer screening CT imaging needed.",
    followUpInterval: "Requires complete lung imaging.",
  },
  infectious_consolidation: SHORT_FOLLOW_UP,
  infectious_nodule: SHORT_FOLLOW_UP,
};

const ANNUAL_SCREENING: Management = {
  recommendation: "Continue annual screening with LDCT.",
  followUpInterval: "LDCT in 12 months.",
};

const MANAGEMENT: Record<"1" | "2" | "3" | "4A", Management> = {
  "1": ANNUAL_SCREENING,
  "2": ANNUAL_SCREENING,
  "3": { recommendation: "LDCT in 6 months.", followUpInterval: "LDCT in 6 months." },
  "4A": {
    recommendation: "LDCT in 3 months and/or referral for further clinical evaluation.",
    followUpInterval: "LDCT in 3 months.",
  },
};

function management4B(noduleType: NoduleType, solidMm: number | null): Management {
  const followUpInterval = "As clinically indicated.";
  if (noduleType === "ground_glass") {
    return { recommendation: "Referral for further clinical evaluation.", followUpInterval };
  }
  const petCt = solidMm !== null && solidMm >= 8 ? "PET/CT, tissue" : "Tissue";
  return {
    recommendation: `${petCt} sampling, and/or referral for further clinical evaluation.`,
    followUpInterval,
  };
}

function makeLungRads(
  category: LungRadsCategory,
  management: Management,
  sModifier: boolean,
): LungRadsResult {
  return {
    category,
    displayCategory: `Lung-RADS ${category}${sModifier ? "S" : ""}`,
    level: LEVELS[category],
    sModifier,
    ...management,
  };
}

// ── Feature description helper ───────────────────────────────────────────

export function describeLungRadsFeatures(input: LungRadsInput): string {
  const { noduleType, sizeMm, scanType, solidComponentMm, priorCategory, suspicious } = input;
  const parts: string[] = [];
  const typeMap: Record<string, string> = {
    solid: "Solid nodule",
    part_solid: "Part-solid nodule",
    ground_glass: "Ground-glass nodule",
  };
  if (noduleType) parts.push(typeMap[noduleType] ?? noduleType);
  if (sizeMm !== null) parts.push(`${sizeMm} mm`);
  if (noduleType === "part_solid" && solidComponentMm !== null) {
    parts.push(`solid component ${solidComponentMm} mm`);
  }
  const scanMap: Record<string, string> = {
    baseline: "baseline scan",
    new: "new nodule",
    new_after_0: "new nodule at 1–3 month follow-up of category 0",
    stable: "stable",
    slow_growing: "slow-growing",
    growing: "growing",
  };
  if (noduleType === "part_solid" && scanType === "growing" && input.solidGrew) {
    parts.push(input.solidGrew === "yes" ? "growing solid component" : "growing, solid component not growing");
  } else if (crossedThreshold(input)) parts.push("grown by less than 2 mm, past a size threshold");
  else if (scanType) parts.push(scanMap[scanType] ?? scanType);
  if (scanType === "stable" && noduleType !== "ground_glass" && priorCategory) {
    parts.push(
      priorCategory === "benign" ? "proven benign after workup" : `previously category ${priorCategory}`,
    );
  }

  const active = SUSPICIOUS_FEATURE_OPTIONS.filter((o) => suspicious[o.key]);
  if (active.length > 0) {
    parts.push("suspicious features: " + active.map((o) => o.label.toLowerCase()).join(", "));
  }

  return parts.join(", ");
}

// ── Risk color helpers (reuse tirads pattern) ────────────────────────────

export function lungRadsRiskBg(category: string): string {
  if (category === "0")
    return "bg-gray-50 border-gray-200 dark:bg-gray-950/30 dark:border-gray-800";
  if (category === "1")
    return "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800";
  if (category === "2")
    return "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800";
  if (category === "3")
    return "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-800";
  if (category === "4A")
    return "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800";
  if (category === "4B" || category === "4X")
    return "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800";
  return "bg-gray-50 border-gray-200 dark:bg-gray-950/30 dark:border-gray-800";
}
