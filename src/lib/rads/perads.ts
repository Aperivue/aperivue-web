// ---------------------------------------------------------------------------
// PE-RADS v2026: acute pulmonary embolism (PE) on CT and MR angiography
// All logic runs client-side. Zero server calls.
// Sources:
//  - ACR, PE-RADS v2026 Assessment Categories and PE-RADS v2026 Lexicon
//    (release date July 2026).
//  - Koweek LM, et al. Pulmonary Embolism Reporting and Data System (PE-RADS)
//    v2026 for the Diagnosis of Acute Pulmonary Embolism on CT and MR
//    Angiography. Radiology. 2026;320(1):e252721. doi:10.1148/radiol.252721
//
// The code has up to four parts, in this order: grade, exception, RV, thrombus.
//  1. Grade 1-4: the most proximal acute PE. L and N are not used with it.
//  2. No acute PE: 0, or 0L on a limited study, or N on a nondiagnostic one.
//  3. E: a filling defect that is not acute PE, with or without acute PE.
//  4. RV+: RV/LV ratio of 1.0 or more. The article adds it to grades 1-4 and
//     the note to the ACR table to N and 0L. Neither adds it to a plain 0.
//  5. T+: definite thrombus in the right atrium or ventricle, with any grade.
//
// A category is given only when every part that can change it is answered.
// ---------------------------------------------------------------------------

export type PeradsLocation = "" | "none" | "subsegmental" | "segmental" | "lobar" | "central";
export type PeradsQuality = "" | "optimal" | "limited" | "nondiagnostic";
export type PeradsException = "" | "none" | "chronic" | "in_situ" | "sarcoma" | "tumor" | "exogenous" | "air" | "other";
/** "yes": RV/LV ratio of 1.0 or more. */
export type PeradsRv = "" | "no" | "yes" | "not_assessed";
export type PeradsYesNo = "" | "no" | "yes";
export type PeradsGrade = "0" | "0L" | "1" | "2" | "3" | "4" | "N";

type Options<T extends string> = { value: Exclude<T, "">; label: string; desc?: string; key?: string }[];

export const PERADS_LOCATIONS: Options<PeradsLocation> = [
  { value: "none", label: "No acute PE", key: "0" },
  { value: "subsegmental", label: "Subsegmental", key: "1" },
  { value: "segmental", label: "Segmental", key: "2" },
  { value: "lobar", label: "Lobar or interlobar", desc: "past the upper lobe artery takeoff", key: "3" },
  { value: "central", label: "Central", desc: "main, right or left pulmonary artery", key: "4" },
];

export const PERADS_QUALITIES: Options<PeradsQuality> = [
  { value: "optimal", label: "Optimal", desc: "assessable to the subsegmental arteries" },
  { value: "limited", label: "Limited", desc: "segmental or subsegmental arteries not fully assessable" },
  { value: "nondiagnostic", label: "Nondiagnostic", desc: "PE not excluded in the main or lobar arteries" },
];

export const PERADS_EXCEPTIONS: Options<PeradsException> = [
  { value: "none", label: "None" },
  { value: "chronic", label: "Chronic thromboembolism" },
  { value: "in_situ", label: "In situ thrombus" },
  { value: "sarcoma", label: "Pulmonary artery sarcoma" },
  { value: "tumor", label: "Tumor embolus" },
  { value: "exogenous", label: "Cement or other exogenous material" },
  { value: "air", label: "Air embolus" },
  { value: "other", label: "Other" },
];

export const PERADS_RV: Options<PeradsRv> = [
  { value: "no", label: "<1.0" },
  { value: "yes", label: "≥1.0", desc: "RV+" },
  { value: "not_assessed", label: "Not assessed" },
];

export const PERADS_THROMBUS: Options<PeradsYesNo> = [
  { value: "no", label: "None identified" },
  { value: "yes", label: "Definite thrombus", desc: "T+" },
];

export interface PeradsInput {
  /** Most proximal acute PE in the patient. */
  location: PeradsLocation;
  quality: PeradsQuality;
  /** Filling defect in a pulmonary artery that is not acute PE. */
  exception: PeradsException;
  rv: PeradsRv;
  /** Thrombus in the right atrium or right ventricle. */
  thrombus: PeradsYesNo;
  /** The right heart thrombus crosses a patent foramen ovale. It changes the advice, not the category. */
  crossesPfo: PeradsYesNo;
}

export const createBlankPeradsInput = (): PeradsInput => ({
  location: "", quality: "", exception: "", rv: "", thrombus: "", crossesPfo: "",
});

export interface PeradsResult {
  grade: PeradsGrade;
  /** Grade with its modifiers, such as "3/E/RV+/T+". */
  category: string;
  meaning: string;
  /** What each part of the category stands for. */
  rationale: string[];
  /** Management and referral considerations. */
  management: string[];
  /** Additional investigations. */
  investigations: string[];
  /** For the reader. Not part of the report. */
  notes: string[];
}

const GRADES: Record<Exclude<PeradsLocation, "" | "none">, PeradsGrade> = { subsegmental: "1", segmental: "2", lobar: "3", central: "4" };

/** What the category depends on. The image quality counts only without acute PE, RV size only outside a plain 0. */
export function peradsRequired({ location, quality }: PeradsInput) {
  const none = location === "none";
  return { quality: none, rv: !(none && (quality === "" || quality === "optimal")) };
}

/** RV enlargement is a ratio of 1.0 or more. The diameters are compared, so nothing is rounded. */
export const isRvEnlarged = (rvMm: number, lvMm: number) => rvMm >= lvMm;

/** Two decimals, cut rather than rounded, so that a ratio below 1.0 never reads 1.00. */
export const rvLvRatioText = (rvMm: number, lvMm: number) => (Math.floor((rvMm / lvMm) * 100 + 1e-9) / 100).toFixed(2);

const MEANING: Record<PeradsGrade, string> = {
  "0": "No acute PE",
  "0L": "No acute PE identified, limited study",
  "1": "Acute subsegmental PE",
  "2": "Acute segmental PE",
  "3": "Acute lobar or interlobar PE",
  "4": "Acute central PE",
  N: "Nondiagnostic study",
};

const GRADE_REASON: Record<PeradsGrade, string> = {
  "0": "No acute PE on a study that can be assessed to the subsegmental arteries.",
  "0L": "The segmental or subsegmental arteries cannot be fully assessed.",
  "1": "The most proximal acute PE is in a subsegmental artery.",
  "2": "The most proximal acute PE is in a segmental artery.",
  "3": "The most proximal acute PE is in a lobar or interlobar artery.",
  "4": "The most proximal acute PE is in the main, right or left pulmonary artery.",
  N: "PE cannot be excluded in the main or lobar arteries.",
};

const RV_CAUSE: Partial<Record<PeradsGrade, string>> = {
  "1": "Acute PE is unlikely to be the only cause of the RV enlargement.",
  "2": "Acute PE may be the cause of the RV enlargement if there is extensive obstructive thrombus.",
  "3": "Acute PE may be the major contributing cause of the RV enlargement.",
  "4": "Acute PE is likely a major contributing cause of the RV enlargement.",
};

const ANTICOAGULATION = "Anticoagulation, weighed against the bleeding risk.";
const SYMPTOMS = "Assess clinical symptoms and VTE risk factors.";
const RV_FAILURE = "Assess clinical symptoms, including signs of RV failure and hemodynamic instability.";
const STRATIFY = "PE risk stratification with a clinical risk prediction score.";
const REPERFUSION = "Assess for reperfusion therapy, weighed against the bleeding risk.";
const SPECIALIST = "PE specialist consultation.";
const CONSIDER_CARDIAC = "Consider dedicated cardiovascular assessment, such as echocardiography and electrocardiogram.";
const RECOMMEND_CARDIAC = "Dedicated cardiovascular assessment is recommended, such as echocardiography and electrocardiogram.";

type Advice = { management: string[]; investigations: string[] };

/** Rows of the ACR table: the grade alone, and with RV+. */
const ADVICE: Record<PeradsGrade, { base: Advice; rv?: Advice }> = {
  "0": { base: { management: ["Acute PE is not the cause of the patient's symptoms. Consider an alternative diagnosis."], investigations: [] } },
  "0L": { base: { management: ["Decide the next steps from the clinical assessment."], investigations: [] } },
  "1": {
    base: {
      management: [ANTICOAGULATION, SYMPTOMS],
      investigations: ["In isolated subsegmental PE, consider lower extremity venous imaging to inform the choice between anticoagulation and surveillance."],
    },
    rv: {
      management: [ANTICOAGULATION, SYMPTOMS, RV_FAILURE],
      investigations: ["Consider a dedicated workup for the cause of RV enlargement, such as echocardiography and electrocardiogram."],
    },
  },
  "2": {
    base: { management: [ANTICOAGULATION, SYMPTOMS], investigations: [] },
    rv: { management: [ANTICOAGULATION, SYMPTOMS, RV_FAILURE], investigations: [CONSIDER_CARDIAC] },
  },
  "3": {
    base: { management: [ANTICOAGULATION, STRATIFY], investigations: [] },
    rv: { management: [ANTICOAGULATION, RV_FAILURE, STRATIFY, REPERFUSION, SPECIALIST], investigations: [RECOMMEND_CARDIAC] },
  },
  "4": {
    base: { management: [ANTICOAGULATION, STRATIFY], investigations: [] },
    rv: { management: [ANTICOAGULATION, RV_FAILURE, STRATIFY, REPERFUSION, SPECIALIST], investigations: [RECOMMEND_CARDIAC] },
  },
  N: { base: { management: [], investigations: ["Consider alternative imaging, or repeat CT or MR angiography."] } },
};

const PFO_ADVICE = {
  "": "If the thrombus crosses a patent foramen ovale: cardiac intervention, or surgical or vascular interventional radiology consultation.",
  yes: "The thrombus crosses a patent foramen ovale: cardiac intervention, or surgical or vascular interventional radiology consultation.",
  no: "",
} as const;

function gradeOf({ location, quality }: PeradsInput): PeradsGrade | null {
  if (location === "") return null;
  if (location !== "none") return GRADES[location];
  if (quality === "") return null;
  return quality === "optimal" ? "0" : quality === "limited" ? "0L" : "N";
}

export function scorePerads(input: PeradsInput): PeradsResult | null {
  const { quality, exception, rv, thrombus, crossesPfo } = input;
  const grade = gradeOf(input);
  if (grade === null || exception === "" || thrombus === "" || (rv === "" && peradsRequired(input).rv)) return null;

  const pe = grade >= "1" && grade <= "4";
  const hasException = exception !== "none";
  const enlarged = rv === "yes";
  const rvPlus = enlarged && grade !== "0";
  const tPlus = thrombus === "yes";

  const { base, rv: withRv } = ADVICE[grade];
  const advice = rvPlus && withRv ? withRv : base;
  const management = tPlus ? [...advice.management, SPECIALIST, PFO_ADVICE[crossesPfo]] : advice.management;
  const investigations = tPlus
    ? [...advice.investigations.filter((i) => i !== CONSIDER_CARDIAC), RECOMMEND_CARDIAC]
    : advice.investigations;

  return {
    grade,
    category: [grade, hasException && "E", rvPlus && "RV+", tPlus && "T+"].filter(Boolean).join("/"),
    meaning: MEANING[grade],
    rationale: list(
      GRADE_REASON[grade],
      hasException && "Filling defect that is not acute PE.",
      enlarged && "RV enlargement (RV/LV ratio ≥1.0).",
      rvPlus && RV_CAUSE[grade],
      rv === "not_assessed" && "RV size was not assessed.",
      tPlus && "Definite thrombus in the right atrium or right ventricle.",
    ),
    management: list(...management),
    investigations: list(...investigations),
    notes: list(
      pe && quality !== "" && quality !== "optimal" && "L and N are not used once acute PE is identified. The report still states the image quality.",
      enlarged && grade === "0" && "PE-RADS adds RV+ to grades 1–4, 0L and N, not to grade 0. The report still states the RV enlargement.",
      rvPlus && !pe && "The PE-RADS table has no advice for RV enlargement without acute PE.",
    ),
  };
}

const list = (...items: (string | false | undefined)[]) => [...new Set(items.filter((i): i is string => Boolean(i)))];
