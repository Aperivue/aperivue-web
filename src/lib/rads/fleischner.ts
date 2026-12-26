// ---------------------------------------------------------------------------
// Fleischner Society 2017 — incidental pulmonary nodules on CT
// All logic runs client-side. Zero server calls.
// Reference: MacMahon H, et al. Guidelines for Management of Incidental
// Pulmonary Nodules Detected on CT Images: From the Fleischner Society 2017.
// Radiology. 2017;284(1):228-243.
//
// Precedence:
//  1. Exclusions (age under 35, screening CT, known primary cancer,
//     immunosuppression) end the assessment: the guideline does not apply.
//  2. Solid nodules: Table 1A, by number, size and risk.
//     Among multiple solid nodules, a dominant nodule above 8 mm also gets the
//     options for a solitary one: recommendation 2 in the text sends a larger
//     or more suspicious nodule to the guidelines for solitary nodules.
//  3. Subsolid nodules: Table 1B, by number, type and size. Risk is not used.
//  4. A single part-solid nodule of 6 mm or more also needs the size of its
//     solid component. Above 8 mm, or from 6 mm with suspicious morphology,
//     recommendation 4 in the text goes beyond the CT follow-up in the table.
//
// Size is the mean of the long and short axes, rounded to the nearest
// millimetre, so "<6" means 5 mm or less and ">8" means 9 mm or more.
// The solid component is measured by its long axis instead. MacMahon 2017 does
// not say which applies; the captions of Figures 16 and 17 in the Society's
// measuring statement do (Bankier AA, et al. Radiology 2017,
// doi:10.1148/radiol.2017162894).
// ---------------------------------------------------------------------------

export type Applicability = "" | "applies" | "under35" | "screening" | "known_cancer" | "immunosuppressed";
export type NoduleCount = "" | "single" | "multiple";
export type FleischnerNoduleType = "" | "solid" | "part_solid" | "ground_glass";
export type FleischnerRisk = "" | "low" | "high";
export type YesNo = "" | "yes" | "no";

export const APPLICABILITY_OPTIONS: { value: Exclude<Applicability, "">; label: string }[] = [
  { value: "applies", label: "None, age 35 or older" },
  { value: "under35", label: "Age under 35" },
  { value: "screening", label: "Lung cancer screening CT" },
  { value: "known_cancer", label: "Known primary cancer" },
  { value: "immunosuppressed", label: "Immunosuppressed" },
];

export const NODULE_COUNTS: { value: Exclude<NoduleCount, "">; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "multiple", label: "Multiple" },
];

export const FLEISCHNER_NODULE_TYPES: { value: Exclude<FleischnerNoduleType, "">; label: string }[] = [
  { value: "solid", label: "Solid" },
  { value: "part_solid", label: "Part-solid" },
  { value: "ground_glass", label: "Pure ground-glass" },
];

export const FLEISCHNER_RISKS: { value: Exclude<FleischnerRisk, "">; label: string; desc: string }[] = [
  { value: "low", label: "Low risk", desc: "estimated risk <5%" },
  { value: "high", label: "High risk", desc: "estimated risk ≥5%" },
];

export interface FleischnerInput {
  applicability: Applicability;
  count: NoduleCount;
  /** Type of the nodule, or of the most suspicious one when there are several. */
  type: FleischnerNoduleType;
  /** Mean diameter in mm, before rounding. */
  sizeMm: number | null;
  /** Long axis of the nodule in mm, when it is known. Used only to check the solid component. */
  longMm: number | null;
  /** Long axis of the solid component in mm, before rounding. Part-solid only. */
  solidMm: number | null;
  risk: FleischnerRisk;
  /** Multiple nodules, when the most suspicious one is under 6 mm: is any other nodule 6 mm or larger? */
  otherSixMm: YesNo;
  /** Lobulated margin or cystic component in a part-solid nodule. */
  suspicious: YesNo;
}

export interface FleischnerResult {
  /** False when an exclusion applies; the guideline then gives no recommendation. */
  applies: boolean;
  sizeClass: "<6 mm" | "6–8 mm" | ">8 mm" | "≥6 mm" | null;
  /** Short form of the recommendation. */
  action: string;
  recommendation: string;
  /** Row of the guideline table that was used. */
  rationale: string;
  note: string;
}

/** Nearest whole millimetre, half up. The epsilon absorbs binary rounding of values such as 5.5. */
export function roundMm(mm: number): number {
  return Math.floor(mm + 0.5 + 1e-9);
}

/** The Fleischner glossary (Bankier 2024) calls a lesion over 30 mm in average diameter a mass. Under 1 mm the size was probably typed in cm. */
export const isNoduleSize = (mm: number) => mm >= 1 && mm <= 30;

/** A solid component longer than the nodule is an entry error. A mean alone can be shorter than the solid component, so then the long axis is needed. */
export const solidTooLong = ({ sizeMm, longMm, solidMm }: Pick<FleischnerInput, "sizeMm" | "longMm" | "solidMm">) =>
  sizeMm !== null && solidMm !== null && solidMm > (longMm ?? sizeMm);

const NOT_APPLICABLE: Record<Exclude<Applicability, "" | "applies">, [rationale: string, recommendation: string]> = {
  under35: ["Age under 35.", "Manage case by case. Infection is more likely than cancer, and serial CT should be kept to a minimum."],
  screening: ["Lung cancer screening CT.", "Use Lung-RADS for a nodule found at lung cancer screening."],
  known_cancer: ["Known primary cancer.", "Manage according to the known cancer and the clinical situation."],
  immunosuppressed: ["Immunosuppressed patient.", "Consider active infection. Short-term follow-up may be appropriate."],
};

const MULTIPLE_NOTE = "The most suspicious nodule guides management. It may not be the largest.";

export function scoreFleischner(input: FleischnerInput): FleischnerResult | null {
  const { applicability, count, type, risk } = input;
  if (applicability === "") return null;
  if (applicability !== "applies") {
    const [rationale, recommendation] = NOT_APPLICABLE[applicability];
    return { applies: false, sizeClass: null, action: "Guideline not applicable", recommendation, rationale, note: "" };
  }

  if (count === "" || type === "" || input.sizeMm === null || !isNoduleSize(input.sizeMm)) return null;
  if (type === "part_solid" && (solidTooLong(input) || (input.solidMm !== null && input.solidMm < 1))) return null;
  const size = roundMm(input.sizeMm);

  if (count === "multiple") {
    // The table asks whether at least one nodule is 6 mm or larger, whichever nodule is dominant.
    if (size < 6 && input.otherSixMm === "") return null;
    const anySix = size >= 6 || input.otherSixMm === "yes";
    return type === "solid" ? multipleSolid(anySix, size > 8, risk) : multipleSubsolid(anySix);
  }
  if (type === "solid") return singleSolid(size, risk);
  if (type === "ground_glass") return singleGroundGlass(size);
  return singlePartSolid(size, input.solidMm, input.suspicious);
}

function make(
  sizeClass: FleischnerResult["sizeClass"], action: string, recommendation: string, rationale: string, note = "",
): FleischnerResult {
  return { applies: true, sizeClass, action, recommendation, rationale, note };
}

function singleSolid(size: number, risk: FleischnerRisk): FleischnerResult | null {
  // Above 8 mm the recommendation is the same for both risk groups.
  if (size > 8)
    return make(">8 mm", "CT at 3 months, PET/CT or tissue sampling",
      "Consider CT at 3 months, PET/CT, or tissue sampling.",
      "Single solid nodule, >8 mm, either risk group.");
  if (risk === "") return null;
  if (size < 6)
    return risk === "low"
      ? make("<6 mm", "No routine follow-up", "No routine follow-up.", "Single solid nodule, <6 mm, low risk.")
      : make("<6 mm", "Optional CT at 12 months", "Optional CT at 12 months.", "Single solid nodule, <6 mm, high risk.",
          "Suspicious morphology, an upper lobe location, or both may warrant the 12-month CT.");
  return risk === "low"
    ? make("6–8 mm", "CT at 6–12 months", "CT at 6–12 months, then consider CT at 18–24 months.", "Single solid nodule, 6–8 mm, low risk.")
    : make("6–8 mm", "CT at 6–12 months", "CT at 6–12 months, then CT at 18–24 months.", "Single solid nodule, 6–8 mm, high risk.");
}

function multipleSolid(anySix: boolean, dominantOver8: boolean, risk: FleischnerRisk): FleischnerResult | null {
  if (risk === "") return null;
  if (!anySix)
    return risk === "low"
      ? make("<6 mm", "No routine follow-up", "No routine follow-up.", "Multiple nodules, all <6 mm, most suspicious nodule solid, low risk.", MULTIPLE_NOTE)
      : make("<6 mm", "Optional CT at 12 months", "Optional CT at 12 months.", "Multiple nodules, all <6 mm, most suspicious nodule solid, high risk.", MULTIPLE_NOTE);
  if (dominantOver8) {
    const solitary = "The most suspicious nodule is >8 mm, so also consider the options for a solitary nodule: CT at 3 months, PET/CT, or tissue sampling.";
    const action = "CT at 3–6 months, or solitary nodule options";
    return risk === "low"
      ? make(">8 mm", action, `CT at 3–6 months, then consider CT at 18–24 months. ${solitary}`, "Multiple nodules, most suspicious nodule solid, >8 mm, low risk.", MULTIPLE_NOTE)
      : make(">8 mm", action, `CT at 3–6 months, then CT at 18–24 months. ${solitary}`, "Multiple nodules, most suspicious nodule solid, >8 mm, high risk.", MULTIPLE_NOTE);
  }
  return risk === "low"
    ? make("≥6 mm", "CT at 3–6 months", "CT at 3–6 months, then consider CT at 18–24 months.", "Multiple nodules, at least one ≥6 mm, most suspicious nodule solid, low risk.", MULTIPLE_NOTE)
    : make("≥6 mm", "CT at 3–6 months", "CT at 3–6 months, then CT at 18–24 months.", "Multiple nodules, at least one ≥6 mm, most suspicious nodule solid, high risk.", MULTIPLE_NOTE);
}

function singleGroundGlass(size: number): FleischnerResult {
  return size < 6
    ? make("<6 mm", "No routine follow-up", "No routine follow-up.", "Single pure ground-glass nodule, <6 mm.",
        "For selected suspicious nodules, consider CT at 2 and 4 years.")
    : make("≥6 mm", "CT at 6–12 months", "CT at 6–12 months to confirm persistence, then CT every 2 years until 5 years.",
        "Single pure ground-glass nodule, ≥6 mm.", "If a solid component or growth develops, consider resection.");
}

function singlePartSolid(size: number, solidMm: number | null, suspicious: YesNo): FleischnerResult | null {
  if (size < 6) return make("<6 mm", "No routine follow-up", "No routine follow-up.", "Single part-solid nodule, <6 mm.");
  if (solidMm === null) return null;
  const solid = roundMm(solidMm);
  if (solid < 6)
    return make("≥6 mm", "CT at 3–6 months",
      "CT at 3–6 months to confirm persistence. If unchanged and the solid component remains <6 mm, annual CT for 5 years.",
      "Single part-solid nodule, ≥6 mm, solid component <6 mm.");
  if (solid > 8)
    return make("≥6 mm", "PET/CT, biopsy or resection", "PET/CT, biopsy, or resection.",
      "Single part-solid nodule, solid component >8 mm.");
  if (suspicious === "") return null;
  return suspicious === "yes"
    ? make("≥6 mm", "PET/CT, biopsy or resection", "PET/CT, biopsy, or resection.",
        "Single part-solid nodule, solid component 6–8 mm, suspicious morphology.")
    : make("≥6 mm", "CT at 3–6 months", "CT at 3–6 months to confirm persistence.",
        "Single part-solid nodule, solid component 6–8 mm.",
        "A persistent solid component ≥6 mm is highly suspicious. If it grows, PET/CT, biopsy, or resection is recommended.");
}

function multipleSubsolid(anySix: boolean): FleischnerResult {
  return anySix
    ? make("≥6 mm", "CT at 3–6 months", "CT at 3–6 months. Base further management on the most suspicious nodule.",
        "Multiple nodules, at least one ≥6 mm, most suspicious nodule subsolid.", MULTIPLE_NOTE)
    : make("<6 mm", "CT at 3–6 months", "CT at 3–6 months. If stable, consider CT at 2 and 4 years.",
        "Multiple nodules, all <6 mm, most suspicious nodule subsolid.", MULTIPLE_NOTE);
}
