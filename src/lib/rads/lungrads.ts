// ---------------------------------------------------------------------------
// Lung-RADS v2022 scoring engine
// All logic runs client-side. Zero server calls.
// Reference: ACR Lung-RADS v2022 Assessment Categories (release November 2022),
// table and Notes 1-16. "Note N" in the comments below refers to that document.
//
// Covered: solid, part-solid and non-solid (ground-glass) nodules by size.
// Not covered: juxtapleural nodules, airway nodules, atypical pulmonary cysts,
// suspected infection or inflammation (category 0), and slow-growing solid or
// part-solid nodules (Note 8).
// ---------------------------------------------------------------------------

// ── Shared types ──────────────────────────────────────────────────────────

export interface LungNoduleEntry {
  id: string;
  label: string; // e.g. "Nodule 1"
  location: LungNoduleLocation;
  sizeMm: number | null; // total mean diameter in mm (Note 4)
  priorSizeMm: number | null; // prior exam size for growth assessment
}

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

export type ScanType = "baseline" | "new" | "stable" | "growing";

export const SCAN_TYPES: { value: ScanType; label: string; desc: string }[] = [
  { value: "baseline", label: "Baseline", desc: "First LDCT scan, no prior comparison" },
  { value: "new", label: "New", desc: "Not seen on prior LDCT" },
  { value: "stable", label: "Stable", desc: "Stable or decreased in size at follow-up LDCT" },
  { value: "growing", label: "Growing", desc: "Mean diameter increased by more than 1.5 mm within 12 months" },
];

// ── Category 0/1 special reasons ─────────────────────────────────────────

export type SpecialCategory =
  | "" // not applicable
  | "incomplete_no_prior"
  | "incomplete_lung_not_imaged"
  | "negative_no_nodule"
  | "benign_calcification"
  | "benign_fat";

export const SPECIAL_CATEGORIES: { value: SpecialCategory; label: string; category: string }[] = [
  { value: "", label: "None (proceed to nodule assessment)", category: "" },
  { value: "incomplete_no_prior", label: "Prior CT not available for comparison", category: "0" },
  { value: "incomplete_lung_not_imaged", label: "Lung(s) not fully imaged", category: "0" },
  { value: "negative_no_nodule", label: "No pulmonary nodules", category: "1" },
  { value: "benign_calcification", label: "Completely calcified nodule (benign)", category: "1" },
  { value: "benign_fat", label: "Nodule with fat density (hamartoma)", category: "1" },
];

// ── Prior category (stable nodules) ──────────────────────────────────────

// v2022 steps a stable or decreased nodule down from its previous category, so
// size alone cannot classify it. A stable 4B nodule without a benign diagnosis
// has no row in the table and is therefore not offered here.
export type PriorCategory = "" | "2" | "3" | "4A" | "4B_benign";

export const PRIOR_CATEGORIES: { value: PriorCategory; label: string }[] = [
  { value: "", label: "Select previous category..." },
  { value: "2", label: "Category 2" },
  { value: "3", label: "Category 3, stable or decreased at 6-month CT" },
  { value: "4A", label: "Category 4A, stable or decreased at 3-month CT" },
  { value: "4B_benign", label: "Category 4B, proven benign after workup" },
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
  { key: "other", label: "Other suspicious finding", desc: "e.g. frank metastatic disease, or a GGN that doubles in size in 1 year" },
];

// ── Input and result types ───────────────────────────────────────────────

export interface LungRadsInput {
  specialCategory: SpecialCategory;
  noduleType: NoduleType;
  scanType: ScanType;
  sizeMm: number | null; // total mean diameter
  solidComponentMm: number | null; // part-solid only: mean diameter of the solid component
  priorCategory: PriorCategory; // stable solid and part-solid nodules only
  suspicious: SuspiciousFeatures;
  significantFinding: boolean; // S modifier: significant finding unrelated to lung cancer
}

export type LungRadsCategory = "0" | "1" | "2" | "3" | "4A" | "4B" | "4X";

export interface LungRadsResult {
  category: LungRadsCategory;
  displayCategory: string; // "Lung-RADS 2", or "Lung-RADS 2S" with the S modifier
  level: string;         // "Incomplete", "Negative", etc.
  sModifier: boolean;
  recommendation: string;
  followUpInterval: string;
}

// ── Main scoring function ────────────────────────────────────────────────

export function scoreLungRads(input: LungRadsInput): LungRadsResult | null {
  const { specialCategory, noduleType, scanType, sizeMm, solidComponentMm, priorCategory } = input;

  if (specialCategory) {
    const spec = SPECIAL_CATEGORIES.find((s) => s.value === specialCategory);
    if (!spec) return null;
    return makeLungRads(spec.category as "0" | "1", false, input.significantFinding);
  }

  if (!noduleType || !isSize(sizeMm)) return null;

  let sizeCategory: SizeCategory | null;
  let largestSolidMm = 0; // decides whether PET/CT is mentioned
  if (noduleType === "solid") {
    largestSolidMm = sizeMm;
    sizeCategory = scoreSolid(sizeMm, scanType, priorCategory);
  } else if (noduleType === "part_solid") {
    // The solid component is part of the nodule, so it cannot be the larger of the two.
    if (!isSize(solidComponentMm) || solidComponentMm > sizeMm) return null;
    largestSolidMm = solidComponentMm;
    sizeCategory = scorePartSolid(sizeMm, solidComponentMm, scanType, priorCategory);
  } else {
    sizeCategory = scoreGroundGlass(sizeMm, scanType);
  }
  if (sizeCategory === null) return null;

  // 4X applies to category 3 and 4 nodules only (Note 14).
  const hasSuspiciousFeature = Object.values(input.suspicious).some(Boolean);
  const category = hasSuspiciousFeature && sizeCategory !== "2" ? "4X" : sizeCategory;

  return makeLungRads(category, largestSolidMm >= 8, input.significantFinding);
}

type SizeCategory = "2" | "3" | "4A" | "4B";

function isSize(mm: number | null): mm is number {
  return mm !== null && Number.isFinite(mm) && mm > 0;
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
      // A new nodule under 6 mm in total also matches a 4A or 4B row through its
      // solid component. The table does not rank the rows. Category 3 is used
      // because the "new < 6 mm total" row could never apply otherwise.
      if (sizeMm < 6) return "3";
      return solidMm < 4 ? "4A" : "4B";
    case "growing":
      return solidMm < 4 ? "4A" : "4B";
    case "stable":
      return stepDown(priorCategory);
  }
}

// ── Non-solid (ground-glass) nodules ─────────────────────────────────────

function scoreGroundGlass(sizeMm: number, scanType: ScanType): SizeCategory {
  if (sizeMm < 30 || scanType === "stable") return "2";
  // v2022 has no row for a GGN of 30 mm or more that meets the growth
  // definition. 4A is this calculator's own choice, not a value from the table.
  if (scanType === "growing") return "4A";
  return "3";
}

// ── Stepped management of stable nodules ─────────────────────────────────

function stepDown(priorCategory: PriorCategory): SizeCategory | null {
  switch (priorCategory) {
    case "":
      return null;
    case "4A":
      return "3";
    case "2":
    case "3":
    case "4B_benign":
      return "2";
  }
}

// ── Result text ──────────────────────────────────────────────────────────

function makeLungRads(
  category: LungRadsCategory,
  petCtApplies: boolean, // solid nodule or solid component of 8 mm or more
  sModifier: boolean,
): LungRadsResult {
  return {
    category,
    displayCategory: `Lung-RADS ${category}${sModifier ? "S" : ""}`,
    sModifier,
    ...resultText(category, petCtApplies),
  };
}

function resultText(
  category: LungRadsCategory,
  petCtApplies: boolean,
): Pick<LungRadsResult, "level" | "recommendation" | "followUpInterval"> {
  switch (category) {
    case "0":
      return {
        level: "Incomplete",
        recommendation: "Additional imaging or comparison needed.",
        followUpInterval: "Requires prior CT for comparison or complete lung imaging.",
      };
    case "1":
    case "2":
      return {
        level: category === "1" ? "Negative" : "Benign",
        recommendation: "Continue annual screening with LDCT.",
        followUpInterval: "LDCT in 12 months.",
      };
    case "3":
      return {
        level: "Probably Benign",
        recommendation: "LDCT in 6 months.",
        followUpInterval: "LDCT in 6 months.",
      };
    case "4A":
      return {
        level: "Suspicious",
        recommendation: petCtApplies
          ? "LDCT in 3 months; PET/CT may be considered."
          : "LDCT in 3 months.",
        followUpInterval: "LDCT in 3 months.",
      };
    case "4B":
    case "4X":
      return {
        level: category === "4B" ? "Very Suspicious" : "Very Suspicious, additional features",
        recommendation: petCtApplies
          ? "Diagnostic chest CT with or without contrast, PET/CT may be considered, tissue sampling, and/or referral for further clinical evaluation."
          : "Diagnostic chest CT with or without contrast, tissue sampling, and/or referral for further clinical evaluation.",
        followUpInterval: "As clinically indicated.",
      };
  }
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
    stable: "stable",
    growing: "growing",
  };
  if (scanType) parts.push(scanMap[scanType] ?? scanType);
  if (scanType === "stable" && noduleType !== "ground_glass" && priorCategory) {
    parts.push(`previously category ${priorCategory === "4B_benign" ? "4B, proven benign" : priorCategory}`);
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
