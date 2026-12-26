// ---------------------------------------------------------------------------
// CAD-RADS 2.0 engine (coronary CT angiography)
// All logic runs client-side. Zero server calls.
// Reference: Cury RC, et al. CAD-RADS 2.0 - 2022 Coronary Artery Disease -
// Reporting and Data System. Radiol Cardiothorac Imaging. 2022;4(5):e220183.
// Table and section numbers in the comments are those of that document. The
// criteria are restated, not copied: the document is under copyright (SCCT).
//
// Assessment is per patient. The code is built in the order given in section
// 3.3.6: stenosis (or N), plaque burden P, then the modifiers N, HRP, I, S, G, E.
//
// Stenosis precedence: 5 (occlusion) > 4B (left main >= 50%, or three vessels
// >= 70%) > 4A > 3 > 2 > 1 > 0. N replaces the number only when no stenosis of
// 50% or more was found (section 3.3.1).
// ---------------------------------------------------------------------------

export type CadradsCategory = "0" | "1" | "2" | "3" | "4A" | "4B" | "5" | "N";
export type PlaqueCategory = "P1" | "P2" | "P3" | "P4";
export type IschemiaModifier = "I+" | "I-" | "I+/-";

/** "" always means "not selected yet", which is kept apart from "no" or "none". */
export type Presentation = "" | "stable" | "acute";
export type Stenosis = "" | "0" | "1-24" | "25-49" | "50-69" | "70-99" | "100" | "unreadable";
export type YesNo = "" | "no" | "yes";
export type PlaqueVisual = "" | "none" | PlaqueCategory | "unreliable";
export type IschemiaTest = "" | "ctffr" | "ctp" | "nondiagnostic";
export type CtpResult = "" | "none" | "fixed" | "reversible" | "peri_infarct" | "borderline";
/** An abnormal ischemia result without a matching stenosis (section 3.3.5). "" means that it matches. */
export type IschemiaMismatch = "" | "false_positive" | "indeterminate";
export type HrpFeature = "positiveRemodeling" | "lowAttenuation" | "spottyCalcification" | "napkinRing";

export interface CadradsInput {
  presentation: Presentation;
  /** Most severe stenosis in the segments that can be read. */
  stenosis: Stenosis;
  /** At least one segment > 1.5 mm cannot be read with confidence. */
  nonDiagnosticSegment: YesNo;
  /** Left main stenosis >= 50%. Asked from 50% upwards. */
  leftMain: YesNo;
  /** Stenosis >= 70% in all three vessels. Asked at 70-99%. */
  threeVessel: YesNo;
  /** Stenosis > 90%. Favors ICA in 4A; does not change the category. */
  over90: boolean;
  plaqueVisual: PlaqueVisual;
  /** Agatston score, or null when not entered. */
  cac: number | null;
  /** Segment involvement score, 0-16, or null when not entered. */
  sis: number | null;
  hrp: Record<HrpFeature, boolean>;
  ischemiaTest: IschemiaTest;
  /** Lesion-specific CT-FFR, 1-2 cm distal to the stenosis. */
  ctffr: number | null;
  ctp: CtpResult;
  ischemiaMismatch: IschemiaMismatch;
  stent: boolean;
  graft: boolean;
  exception: boolean;
}

export const EMPTY_CADRADS_INPUT: CadradsInput = {
  presentation: "",
  stenosis: "",
  nonDiagnosticSegment: "",
  leftMain: "",
  threeVessel: "",
  over90: false,
  plaqueVisual: "",
  cac: null,
  sis: null,
  hrp: { positiveRemodeling: false, lowAttenuation: false, spottyCalcification: false, napkinRing: false },
  ischemiaTest: "",
  ctffr: null,
  ctp: "",
  ischemiaMismatch: "",
  stent: false,
  graft: false,
  exception: false,
};

export interface CadradsManagement {
  interpretation: string;
  investigation: string[];
  treatment: string[];
}

export interface CadradsResult {
  /** Full code, such as "CAD-RADS 3/P3/HRP/S". */
  code: string;
  category: CadradsCategory;
  plaque: PlaqueCategory | null;
  ischemia: IschemiaModifier | null;
  hrp: boolean;
  /** Null until stable or acute chest pain is selected. The code does not depend on it. */
  management: CadradsManagement | null;
  /** Printed in the report. */
  notes: string[];
  /** Advice to the reader about the entries or the document. Shown on screen only. */
  checks: string[];
}

// ── Plaque burden (Table 2, section 3.2.1) ─────────────────────────────────

/** The table leaves a score of exactly 1000 between P3 (301-999) and P4 (> 1000); it is read as P4. */
export function plaqueFromCac(cac: number): PlaqueCategory | null {
  if (cac <= 0) return null;
  if (cac <= 100) return "P1";
  if (cac <= 300) return "P2";
  if (cac < 1000) return "P3";
  return "P4";
}

export function plaqueFromSis(sis: number): PlaqueCategory | null {
  if (sis <= 0) return null;
  if (sis <= 2) return "P1";
  if (sis <= 4) return "P2";
  if (sis <= 7) return "P3";
  return "P4";
}

/** The limit only catches typing errors; scores above 10,000 are rare but real. */
export const isValidCac = (cac: number) => cac >= 0 && cac <= 20000;
export const isValidSis = (sis: number) => Number.isInteger(sis) && sis >= 0 && sis <= 16;

type Plaque = "incomplete" | "none" | "unreliable" | PlaqueCategory;

/**
 * The most severe of the methods used. Calcium score alone is not enough, because it misses
 * non-calcified plaque: it needs a visual estimate or a segment involvement score beside it.
 * One exception, decided by the site owner: when total plaque cannot be assessed, a score above 1000
 * is P4. Section 3.2.1 says that non-calcified plaque can only keep or raise P, and P4 is the highest.
 */
export function resolvePlaque({ plaqueVisual, cac, sis }: Pick<CadradsInput, "plaqueVisual" | "cac" | "sis">): Plaque {
  if (cac !== null && !isValidCac(cac)) return "incomplete";
  if (sis !== null && !isValidSis(sis)) return "incomplete";
  if (plaqueVisual === "unreliable") return cac !== null && cac > 1000 ? "P4" : "unreliable";
  if (plaqueVisual === "" && sis === null) return "incomplete";
  const found = [
    plaqueVisual === "" || plaqueVisual === "none" ? null : plaqueVisual,
    cac === null ? null : plaqueFromCac(cac),
    sis === null ? null : plaqueFromSis(sis),
  ].filter((p) => p !== null);
  return found.sort().at(-1) ?? "none";
}

// ── Ischemia (Tables 6 and 7, section 3.3.5) ───────────────────────────────

/** The document gives <= 0.75, 0.76-0.80 and > 0.80; a value between 0.75 and 0.76 is read as borderline. */
export function ischemiaFromCtffr(value: number): IschemiaModifier {
  if (value <= 0.75) return "I+";
  if (value <= 0.8) return "I+/-";
  return "I-";
}

const CTP_MODIFIER: Record<Exclude<CtpResult, "">, IschemiaModifier> = {
  none: "I-",
  fixed: "I-",
  reversible: "I+",
  peri_infarct: "I+",
  borderline: "I+/-",
};

/** The modifier, null when there is none to add, or "incomplete" when a test was chosen without its result. */
export function resolveIschemia(
  input: Pick<CadradsInput, "ischemiaTest" | "ctffr" | "ctp" | "ischemiaMismatch">,
): IschemiaModifier | null | "incomplete" {
  const { ischemiaTest, ctffr, ctp, ischemiaMismatch } = input;
  if (ischemiaTest === "" || ischemiaTest === "nondiagnostic") return null;
  let result: IschemiaModifier;
  if (ischemiaTest === "ctffr") {
    if (ctffr === null || !(ctffr > 0 && ctffr <= 1)) return "incomplete";
    result = ischemiaFromCtffr(ctffr);
  } else {
    if (ctp === "") return "incomplete";
    result = CTP_MODIFIER[ctp];
  }
  if (result === "I-" || ischemiaMismatch === "") return result;
  return ischemiaMismatch === "false_positive" ? "I-" : "I+/-";
}

/** True when the test itself is abnormal, before the reader compares it with the stenosis. */
export function isAbnormalIschemia(input: Pick<CadradsInput, "ischemiaTest" | "ctffr" | "ctp">): boolean {
  const raw = resolveIschemia({ ...input, ischemiaMismatch: "" });
  return raw === "I+" || raw === "I+/-";
}

// ── High-risk plaque (section 3.3.4) ───────────────────────────────────────

export const isHighRiskPlaque = (hrp: CadradsInput["hrp"]) => Object.values(hrp).filter(Boolean).length >= 2;

// ── Stenosis category (Tables 1, 4 and 5) ──────────────────────────────────

function stenosisCategory(input: CadradsInput, plaque: Plaque): CadradsCategory | null {
  const { stenosis, leftMain, threeVessel, nonDiagnosticSegment } = input;
  if (stenosis === "unreadable") return "N";
  if (stenosis === "" || nonDiagnosticSegment === "") return null;
  if (stenosis === "100") return "5";
  if (stenosis === "70-99" || stenosis === "50-69") {
    if (leftMain === "") return null;
    if (leftMain === "yes") return "4B";
    if (stenosis === "50-69") return "3";
    if (threeVessel === "") return null;
    return threeVessel === "yes" ? "4B" : "4A";
  }
  if (nonDiagnosticSegment === "yes") return "N";
  if (stenosis === "25-49") return "2";
  if (stenosis === "1-24") return "1";
  // 0%: plaque without stenosis is CAD-RADS 1, so 0 needs plaque to be excluded.
  if (plaque === "unreliable") return null;
  return plaque === "none" ? "0" : "1";
}

// ── Entries that contradict each other ─────────────────────────────────────

/** Entries that cannot both be right. No code is given until they are corrected. */
export function cadradsConflicts(input: CadradsInput): string[] {
  const { plaqueVisual, cac, sis } = input;
  const conflicts: string[] = [];
  const measured = (cac !== null && cac > 0) || (sis !== null && sis > 0);
  if (plaqueVisual === "none" && measured)
    conflicts.push("No plaque is selected, but the calcium score or SIS is above 0.");
  if (sis === 0 && ((cac !== null && cac > 0) || /^P/.test(plaqueVisual)))
    conflicts.push("SIS is 0, but plaque is entered by another method.");
  if (plaqueVisual === "unreliable" && sis !== null)
    conflicts.push("Plaque is marked as not assessable, but an SIS is entered.");
  if (resolvePlaque(input) === "none" && Object.values(input.hrp).some(Boolean))
    conflicts.push("High-risk plaque features are selected, but no plaque is entered.");
  if (input.stenosis === "0" && input.nonDiagnosticSegment === "no" && input.ischemiaMismatch === "" && isAbnormalIschemia(input))
    conflicts.push("The ischemia test is marked as matching a stenosis, but the stenosis is 0%.");
  return conflicts;
}

// ── Main function ──────────────────────────────────────────────────────────

export function scoreCadrads(input: CadradsInput): CadradsResult | null {
  if (cadradsConflicts(input).length > 0) return null;
  const plaqueState = resolvePlaque(input);
  if (plaqueState === "incomplete") return null;
  const ischemia = resolveIschemia(input);
  if (ischemia === "incomplete") return null;
  const category = stenosisCategory(input, plaqueState);
  if (category === null) return null;

  const plaque = plaqueState === "none" || plaqueState === "unreliable" ? null : plaqueState;
  const hrp = isHighRiskPlaque(input.hrp);
  const partlyReadable = category !== "N" && input.nonDiagnosticSegment === "yes";

  const code = [
    `CAD-RADS ${category}`,
    plaque,
    partlyReadable && "N",
    hrp && "HRP",
    ischemia,
    input.stent && "S",
    input.graft && "G",
    input.exception && "E",
  ]
    .filter(Boolean)
    .join("/");

  return {
    code,
    category,
    plaque,
    ischemia,
    hrp,
    management: manage(input, category, plaque, ischemia, hrp),
    notes: notesFor(input, category, plaqueState, ischemia, hrp, partlyReadable),
    checks: checksFor(input, category, plaqueState, ischemia),
  };
}

// ── Management (Tables 4 and 5, with Table 6 for a CT-FFR result) ──────────

const NO_P = "Preventive drug therapy depends on the plaque category, and no P category is assigned here.";
const RISK_CONSIDER = "Risk factor modification and preventive drug therapy can be considered.";
const RISK = "Risk factor modification and preventive drug therapy.";
const RISK_INTENSIVE = "Intensive risk factor modification and preventive drug therapy.";
const OTHER_CAUSES = "Look for causes of the symptoms other than atherosclerosis.";
const ANTIANGINAL = "Consider other treatment, including anti-anginal drugs, as guidelines direct.";
const REVASCULARIZATION =
  "Consider other treatment, including anti-anginal drugs and revascularization, as guidelines direct.";
const TROPONIN = "If troponin is positive, look for other causes of troponin elevation.";
const NO_ACS_WORKUP = "No further evaluation for ACS.";
const NO_TESTING = "No further cardiac testing.";
// With modifier E the tables speak for atherosclerotic disease only (section 3.3.6).
const NO_ACS_WORKUP_E = "No further evaluation for ACS caused by atherosclerosis.";
const NO_TESTING_E = "No further cardiac testing for atherosclerotic disease.";
const REASSURE = "Reassure the patient.";
const REASSURE_E = "Reassurance applies to atherosclerotic disease only.";
const ADMIT = "Admit with cardiology consultation.";

const STABLE_INTERPRETATION: Record<CadradsCategory, string> = {
  "0": "No CAD",
  "1": "Minimal non-obstructive CAD",
  "2": "Mild non-obstructive CAD",
  "3": "Moderate stenosis",
  "4A": "Severe stenosis",
  "4B": "Severe stenosis",
  "5": "Coronary occlusion",
  N: "Obstructive CAD not excluded",
};

const ACUTE_INTERPRETATION: Record<CadradsCategory, string> = {
  "0": "ACS highly unlikely",
  "1": "ACS unlikely",
  "2": "ACS less likely",
  "3": "ACS possible",
  "4A": "ACS likely",
  "4B": "ACS likely",
  "5": "ACS very likely",
  N: "ACS not excluded",
};

function manage(
  input: CadradsInput,
  category: CadradsCategory,
  plaque: PlaqueCategory | null,
  ischemia: IschemiaModifier | null,
  hrp: boolean,
): CadradsManagement | null {
  if (input.presentation === "") return null;
  const heavy = plaque === "P3" || plaque === "P4";
  const noTesting = input.exception ? NO_TESTING_E : NO_TESTING;
  const noAcsWorkup = input.exception ? NO_ACS_WORKUP_E : NO_ACS_WORKUP;
  const reassure = input.exception ? REASSURE_E : REASSURE;

  if (input.presentation === "stable") {
    const interpretation = STABLE_INTERPRETATION[category];
    const preventive = plaque ? RISK_INTENSIVE : NO_P;
    switch (category) {
      case "0":
        return { interpretation, investigation: [noTesting], treatment: [reassure, OTHER_CAUSES] };
      case "1":
      case "2": {
        const byPlaque = !plaque ? NO_P : heavy ? RISK_INTENSIVE : category === "1" && plaque === "P1" ? RISK_CONSIDER : RISK;
        return { interpretation, investigation: [noTesting], treatment: [OTHER_CAUSES, byPlaque] };
      }
      case "3":
        return { interpretation, investigation: furtherTesting(input, category, ischemia, hrp), treatment: [preventive, ANTIANGINAL] };
      case "4A":
        return { interpretation, investigation: furtherTesting(input, category, ischemia, hrp), treatment: [preventive, REVASCULARIZATION] };
      case "4B":
        return { interpretation, investigation: ["ICA is recommended."], treatment: [preventive, REVASCULARIZATION] };
      case "5":
        return {
          interpretation,
          investigation: ["Consider ICA, functional testing and/or viability assessment."],
          treatment: [preventive, REVASCULARIZATION],
        };
      case "N":
        return { interpretation, investigation: ["Additional or alternative evaluation may be needed."], treatment: [] };
    }
  }

  const interpretation = ACUTE_INTERPRETATION[category];
  const preventive = plaque ? "Preventive management, including intensive drug therapy." : NO_P;
  const outpatient = !plaque
    ? NO_P
    : heavy
      ? "Refer for outpatient follow-up: intensive risk factor modification and preventive drug therapy."
      : "Refer for outpatient follow-up: risk factor modification and preventive drug therapy.";
  switch (category) {
    case "0":
      return { interpretation, investigation: [noAcsWorkup, TROPONIN], treatment: [reassure] };
    case "1":
      return {
        interpretation,
        // Table 5 needs no further evaluation; section 3.3.4 allows admission for high-risk plaque.
        investigation: [
          hrp
            ? "The stenosis alone needs no further evaluation for ACS, but admission or observation can be considered because of high-risk plaque."
            : noAcsWorkup,
          TROPONIN,
        ],
        treatment: [outpatient],
      };
    case "2":
      return {
        interpretation,
        investigation: hrp
          ? ["High-risk plaque is present: consider admission with cardiology consultation.", TROPONIN]
          : [
              noAcsWorkup,
              "Consider admission with cardiology consultation if ACS is strongly suspected clinically or troponin is positive.",
              TROPONIN,
            ],
        treatment: [outpatient],
      };
    case "3":
      return {
        interpretation,
        investigation: ["Consider admission with cardiology consultation.", ...furtherTesting(input, category, ischemia, hrp)],
        treatment: [preventive, ANTIANGINAL],
      };
    case "4A":
      return {
        interpretation,
        investigation: [ADMIT, ...furtherTesting(input, category, ischemia, hrp)],
        treatment: [preventive, REVASCULARIZATION],
      };
    case "4B":
      return { interpretation, investigation: [ADMIT, "ICA is recommended."], treatment: [preventive, REVASCULARIZATION] };
    case "5":
      return {
        interpretation,
        investigation: [ADMIT, "Expedited ICA and revascularization if acute occlusion is suspected, unless the occlusion is known to be chronic."],
        treatment: [preventive, REVASCULARIZATION],
      };
    case "N":
      return { interpretation, investigation: ["Additional or alternative evaluation for ACS is needed."], treatment: [] };
  }
}

/** The functional tests of Table 4, without the one that was already done. */
const functionalTests = (done: IschemiaTest) =>
  `functional testing (${[done !== "ctffr" && "CT-FFR", done !== "ctp" && "CTP", "stress test"].filter(Boolean).join(", ")} or invasive FFR)`;

/** ICA or functional testing in CAD-RADS 3 and 4A, given the ischemia result when there is one. */
function furtherTesting(
  input: CadradsInput,
  category: "3" | "4A",
  ischemia: IschemiaModifier | null,
  hrp: boolean,
): string[] {
  const byCtffr = input.ischemiaTest === "ctffr";
  if (ischemia === "I-" && byCtffr) return ["No lesion-specific ischemia (I-): defer ICA and optimize medical therapy."];

  const lines: string[] = [];
  const ctpNegative = ischemia === "I-" && !byCtffr;
  if (ctpNegative) lines.push("Stress CTP is read as negative for ischemia (I-).");
  if (category === "3") {
    if (ctpNegative) {
      if (input.presentation === "stable") lines.push("Consider further evaluation if symptoms persist despite adequate medical therapy.");
    } else if (ischemia === "I+")
      lines.push(
        input.presentation === "stable"
          ? "Consider ICA, especially if frequent symptoms persist on guideline-directed medical therapy."
          : "Consider ICA.",
      );
    else lines.push(`Consider ${functionalTests(input.ischemiaTest)}.`);
  } else {
    lines.push(ischemia === "I+" ? "Consider ICA." : `Consider ICA or ${functionalTests(input.ischemiaTest)}.`);
    if (input.over90 || hrp || ischemia === "I+")
      lines.push("ICA is favored by stenosis > 90%, high-risk plaque or I+ in a candidate for revascularization.");
  }
  if (ischemia === "I+/-" && byCtffr && input.ischemiaMismatch === "")
    lines.push("Borderline CT-FFR: decide on ICA by symptoms, lesion location and the trans-lesional gradient (> 0.12 is significant).");
  return lines;
}

function notesFor(
  input: CadradsInput,
  category: CadradsCategory,
  plaque: Plaque,
  ischemia: IschemiaModifier | null,
  hrp: boolean,
  partlyReadable: boolean,
): string[] {
  const notes: string[] = [];
  if (partlyReadable) notes.push("A segment could not be read. Further evaluation, possibly with functional imaging, is needed.");
  if (input.ischemiaTest === "nondiagnostic")
    notes.push("The CT-FFR or CTP study was non-diagnostic, so no I modifier is added.");
  if (hrp) {
    notes.push("High-risk plaque supports more intensive preventive therapy, in non-obstructive disease as well.");
    if (category === "3") notes.push("CAD-RADS 3 with high-risk plaque calls for a more active work-up than CAD-RADS 3 alone.");
  }
  if (ischemia && ischemia !== "I-" && ["0", "1", "2"].includes(category))
    notes.push("The ischemia test is abnormal or indeterminate, although no stenosis of 50% or more was found. The advice follows the stenosis category and does not take this result into account.");
  if (plaque === "P4" && input.plaqueVisual === "unreliable")
    notes.push("P4 is based on the calcium score alone, because total plaque burden could not be assessed reliably. Non-calcified plaque would not lower it.");
  if (plaque === "unreliable")
    notes.push(
      input.cac === null
        ? "Plaque burden could not be assessed reliably, so no P category is added."
        : "No P category is added: total plaque burden could not be assessed reliably, and the calcium score does not include non-calcified plaque.",
    );
  if (input.exception)
    notes.push("Modifier E: CAD-RADS advice is meant for atherosclerotic disease. The non-atherosclerotic abnormality may need its own management or subspecialty referral.");
  return notes;
}

function checksFor(input: CadradsInput, category: CadradsCategory, plaque: Plaque, ischemia: IschemiaModifier | null): string[] {
  const checks: string[] = [];
  const nonObstructive = ["0", "1", "2"].includes(category);
  if (plaque === "none" && category !== "0" && category !== "N" && !input.exception)
    checks.push("Stenosis is entered without plaque. Check the plaque entry, or add modifier E if the cause is not atherosclerosis.");
  if (input.ischemiaTest === "ctp" && input.ctp === "fixed")
    checks.push("A fixed defect can be a prior myocardial infarct. If it is, state the infarct in the impression.");
  if ((category === "3" || category === "4A") && ischemia === "I-" && input.ischemiaTest === "ctp")
    checks.push("The management tables give no separate advice for a CTP result of I-.");
  if (category === "4B" && ischemia === "I-")
    checks.push("I- does not change the ICA recommendation of CAD-RADS 4B in the management tables.");
  if (ischemia && nonObstructive)
    checks.push("CT-FFR and CTP are intended mainly for stenosis of 50-90%. A proximal stenosis of about 40% or more can also be considered.");
  if (ischemia && ischemia !== "I-" && !nonObstructive && input.ischemiaMismatch === "indeterminate")
    checks.push("The management tables give no separate advice for this ischemia result. The advice shown follows the stenosis category.");
  return checks;
}

// ── Option lists ───────────────────────────────────────────────────────────

type Option<T> = { value: T; label: string; desc?: string };

export const PRESENTATIONS: Option<Exclude<Presentation, "">>[] = [
  { value: "stable", label: "Stable chest pain" },
  { value: "acute", label: "Acute chest pain" },
];

export const STENOSES: Option<Exclude<Stenosis, "">>[] = [
  { value: "0", label: "0%", desc: "No visible stenosis" },
  { value: "1-24", label: "1–24%", desc: "Minimal" },
  { value: "25-49", label: "25–49%", desc: "Mild" },
  { value: "50-69", label: "50–69%", desc: "Moderate" },
  { value: "70-99", label: "70–99%", desc: "Severe" },
  { value: "100", label: "100%", desc: "Occluded" },
  { value: "unreadable", label: "Cannot be graded", desc: "Non-diagnostic study" },
];

export const PLAQUE_VISUALS: Option<Exclude<PlaqueVisual, "">>[] = [
  { value: "none", label: "No plaque" },
  { value: "P1", label: "P1 mild", desc: "Mild amount in 1–2 vessels" },
  { value: "P2", label: "P2 moderate", desc: "Moderate amount in 1–2 vessels, or mild in 3" },
  { value: "P3", label: "P3 severe", desc: "Moderate amount in 3 vessels, or severe in 1" },
  { value: "P4", label: "P4 extensive", desc: "Severe amount in 2–3 vessels" },
  { value: "unreliable", label: "Cannot be assessed" },
];

export const HRP_FEATURES: { key: HrpFeature; label: string; desc: string }[] = [
  { key: "positiveRemodeling", label: "Positive remodeling", desc: "Remodeling index > 1.1" },
  { key: "lowAttenuation", label: "Low-attenuation plaque", desc: "< 30 HU" },
  { key: "spottyCalcification", label: "Spotty calcification", desc: "Punctate calcium within a plaque" },
  { key: "napkinRing", label: "Napkin-ring sign", desc: "Low-attenuation center with a denser rim" },
];

export const ISCHEMIA_TESTS: Option<IschemiaTest>[] = [
  { value: "", label: "Not performed" },
  { value: "ctffr", label: "CT-FFR" },
  { value: "ctp", label: "Stress CTP" },
  { value: "nondiagnostic", label: "Non-diagnostic" },
];

export const CTP_RESULTS: Option<Exclude<CtpResult, "">>[] = [
  { value: "none", label: "No perfusion defect" },
  { value: "fixed", label: "Fixed defect only", desc: "Same extent at stress and rest" },
  { value: "reversible", label: "Reversible defect" },
  { value: "peri_infarct", label: "Peri-infarct ischemia", desc: "Defect larger at stress than at rest" },
  { value: "borderline", label: "Borderline or inconclusive" },
];

export const ISCHEMIA_MISMATCHES: Option<IschemiaMismatch>[] = [
  { value: "", label: "Matches a stenosis" },
  { value: "false_positive", label: "No matching stenosis, false positive" },
  { value: "indeterminate", label: "No matching stenosis, indeterminate" },
];
