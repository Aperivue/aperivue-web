// ---------------------------------------------------------------------------
// Bosniak classification of cystic renal masses, version 2019 (CT and MRI)
// All logic runs client-side. Zero server calls.
// Sources:
//  - Silverman SG, et al. Bosniak Classification of Cystic Renal Masses,
//    Version 2019: An Update Proposal and Needs Assessment. Radiology.
//    2019;292(2):475-488. doi:10.1148/radiol.2019182646
//    Table 2 (classes), Table 3 (terms), Table 4 (reporting phrases).
//  - Schieda N, et al. Bosniak Classification of Cystic Renal Masses, Version
//    2019: A Pictorial Guide to Clinical Use. RadioGraphics. 2021;41(3):814-828.
//    doi:10.1148/rg.2021200160
//
// Precedence:
//  1. Solid or necrotic mass, infectious, inflammatory or vascular cause, or
//     hereditary renal cancer syndrome: the classification does not apply.
//  2. Noncontrast CT, portal venous phase CT and noncontrast MRI: only the
//     homogeneous masses listed in Table 2 have a class.
//  3. Renal mass protocol CT or MRI: the highest class of any finding,
//     IV, then III, then IIF.
//  4. No finding of class IIF or higher, but a part that the table leaves out:
//     no class. On CT this is a heterogeneous nonenhancing mass, which needs MRI.
//  5. Class II, then class I.
//
// A class is given only when no blank answer could raise it. Class III needs
// the answer on protrusions; the classes below it need every answer.
// ---------------------------------------------------------------------------

export type BosniakExam = "" | "ct_protocol" | "ct_portal" | "ct_noncontrast" | "mri_protocol" | "mri_noncontrast";
export type BosniakApplicability = "" | "cystic" | "solid" | "other_cause" | "syndrome";
export type BosniakContents =
  | "" | "simple" | "hyperattenuating" | "hu_21_30" | "hu_70" | "other_homogeneous" | "heterogeneous" | "too_small"
  | "t2_bright" | "t1_bright" | "t1_heterogeneous";
export type BosniakWall = "" | "thin" | "minimal" | "thick" | "nonenhancing";
export type BosniakSeptaCount = "" | "none" | "few" | "many";
export type BosniakSeptaThickness = "" | "thin" | "minimal" | "thick";
/** "many" is asked on CT only: 4 or more septa in total, or a nonenhancing septum of 3 mm or more. */
export type BosniakNonenhancingSepta = "" | "none" | "few" | "many";
export type BosniakProtrusion = "" | "none" | "irregular" | "nodule_obtuse" | "nodule_acute";
/** "obscuring" is asked on CT only. */
export type BosniakCalcification = "" | "none" | "present" | "obscuring";
export type BosniakClass = "I" | "II" | "IIF" | "III" | "IV";

type Options<T extends string> = { value: Exclude<T, "">; label: string; desc?: string }[];

export const BOSNIAK_EXAMS: Options<BosniakExam> = [
  { value: "ct_protocol", label: "Renal mass protocol CT" },
  { value: "mri_protocol", label: "Renal mass protocol MRI" },
  { value: "ct_portal", label: "Portal venous phase CT only" },
  { value: "ct_noncontrast", label: "Noncontrast CT only" },
  { value: "mri_noncontrast", label: "Noncontrast MRI only" },
];

export const BOSNIAK_APPLICABILITY: Options<BosniakApplicability> = [
  { value: "cystic", label: "Cystic mass", desc: "well-defined, less than about 25% enhancing" },
  { value: "solid", label: "Solid or necrotic mass", desc: "about 25% or more enhancing" },
  { value: "other_cause", label: "Infectious, inflammatory or vascular" },
  { value: "syndrome", label: "Hereditary renal cancer syndrome" },
];

const TOO_SMALL = { value: "too_small", label: "Too small to characterize", desc: "homogeneous, low attenuation" } as const;
const NOT_HOMOGENEOUS = { value: "heterogeneous", label: "Not homogeneous", desc: "including septa, calcification or a thick wall" } as const;

export const BOSNIAK_CONTENTS: Record<Exclude<BosniakExam, "">, Options<BosniakContents>> = {
  ct_protocol: [
    { value: "simple", label: "Simple fluid", desc: "homogeneous, −9 to 20 HU" },
    { value: "hyperattenuating", label: "Homogeneous >20 HU", desc: "nonenhancing" },
    { value: "heterogeneous", label: "Heterogeneous", desc: "nonenhancing" },
    TOO_SMALL,
  ],
  mri_protocol: [
    { value: "simple", label: "Simple fluid", desc: "homogeneous, T2 signal similar to CSF" },
    { value: "t1_bright", label: "Homogeneous, markedly T1 hyperintense", desc: "about 2.5 times normal parenchyma" },
    { value: "other_homogeneous", label: "Homogeneous, other signal", desc: "nonenhancing" },
    { value: "t1_heterogeneous", label: "Heterogeneously T1 hyperintense", desc: "unenhanced, fat-saturated" },
    { value: "heterogeneous", label: "Heterogeneous, other signal", desc: "nonenhancing" },
  ],
  ct_portal: [
    { value: "simple", label: "Homogeneous, −9 to 20 HU" },
    { value: "hu_21_30", label: "Homogeneous, 21 to 30 HU" },
    { value: "other_homogeneous", label: "Homogeneous, other attenuation" },
    NOT_HOMOGENEOUS,
    TOO_SMALL,
  ],
  ct_noncontrast: [
    { value: "simple", label: "Homogeneous, −9 to 20 HU" },
    { value: "hu_70", label: "Homogeneous, ≥70 HU" },
    { value: "other_homogeneous", label: "Homogeneous, other attenuation" },
    NOT_HOMOGENEOUS,
    TOO_SMALL,
  ],
  mri_noncontrast: [
    { value: "t2_bright", label: "Homogeneous, markedly T2 hyperintense", desc: "similar to CSF" },
    { value: "t1_bright", label: "Homogeneous, markedly T1 hyperintense", desc: "about 2.5 times normal parenchyma" },
    { value: "other_homogeneous", label: "Homogeneous, other signal" },
    NOT_HOMOGENEOUS,
  ],
};

export const BOSNIAK_WALLS: Options<BosniakWall> = [
  { value: "thin", label: "Thin, ≤2 mm" },
  { value: "minimal", label: "3 mm, enhancing" },
  { value: "thick", label: "≥4 mm, enhancing" },
  { value: "nonenhancing", label: "≥3 mm, nonenhancing" },
];

export const BOSNIAK_SEPTA_COUNTS: Options<BosniakSeptaCount> = [
  { value: "none", label: "None" },
  { value: "few", label: "1–3" },
  { value: "many", label: "4 or more" },
];

export const BOSNIAK_SEPTA_THICKNESS: Options<BosniakSeptaThickness> = [
  { value: "thin", label: "≤2 mm" },
  { value: "minimal", label: "3 mm" },
  { value: "thick", label: "≥4 mm" },
];

export const BOSNIAK_NONENHANCING_SEPTA: Record<"ct" | "mri", Options<BosniakNonenhancingSepta>> = {
  ct: [
    { value: "none", label: "None" },
    { value: "few", label: "Few and thin", desc: "≤3 septa in total, all ≤2 mm" },
    { value: "many", label: "Many or thick", desc: "≥4 septa in total, or a nonenhancing septum ≥3 mm" },
  ],
  mri: [
    { value: "none", label: "None" },
    { value: "few", label: "Present", desc: "any number or thickness" },
  ],
};

export const BOSNIAK_PROTRUSIONS: Options<BosniakProtrusion> = [
  { value: "none", label: "None" },
  { value: "irregular", label: "Obtuse margins, ≤3 mm", desc: "irregular thickening" },
  { value: "nodule_obtuse", label: "Obtuse margins, ≥4 mm", desc: "nodule" },
  { value: "nodule_acute", label: "Acute margins, any size", desc: "nodule" },
];

export const BOSNIAK_CALCIFICATIONS: Record<"ct" | "mri", Options<BosniakCalcification>> = {
  ct: [
    { value: "none", label: "None" },
    { value: "present", label: "Present" },
    { value: "obscuring", label: "Abundant, thick or nodular", desc: "may hide enhancing parts" },
  ],
  mri: [
    { value: "none", label: "None seen" },
    { value: "present", label: "Present" },
  ],
};

export interface BosniakInput {
  exam: BosniakExam;
  applicability: BosniakApplicability;
  /** Largest diameter in mm. Size does not set the class; it decides whether MRI is advised first. */
  sizeMm: number | null;
  contents: BosniakContents;
  wall: BosniakWall;
  enhancingSepta: BosniakSeptaCount;
  /** Of the thickest enhancing septum. */
  septaThickness: BosniakSeptaThickness;
  nonenhancingSepta: BosniakNonenhancingSepta;
  /** Enhancing convex protrusion from the wall or a septum, the highest one. */
  protrusion: BosniakProtrusion;
  calcification: BosniakCalcification;
}

export const createBlankBosniakInput = (): BosniakInput => ({
  exam: "", applicability: "", sizeMm: null, contents: "", wall: "", enhancingSepta: "", septaThickness: "",
  nonenhancingSepta: "", protrusion: "", calcification: "",
});

export interface BosniakResult {
  /** null when the answers are complete but version 2019 gives no class for them. */
  class: BosniakClass | null;
  /** "Bosniak IIF", or "No Bosniak class". */
  category: string;
  /** Likelihood of malignancy in the words of Table 4. Empty without a class. */
  meaning: string;
  management: string;
  /** Findings that set the class, or why there is none. */
  rationale: string[];
  notes: string[];
}

/** Follow-up questions that apply to the current input. The screen asks only these, and only these count. */
export function bosniakQuestions(input: BosniakInput) {
  const contents = input.exam !== "" && input.applicability === "cystic";
  const structure = contents && (input.exam === "ct_protocol" || input.exam === "mri_protocol") && input.contents !== "too_small";
  return {
    contents,
    structure,
    septaThickness: structure && (input.enhancingSepta === "few" || input.enhancingSepta === "many"),
  };
}

/** Clears answers to questions that are not asked, so that a hidden answer never counts. */
export function visibleBosniakInput(input: BosniakInput): BosniakInput {
  const contents = input.exam !== "" && BOSNIAK_CONTENTS[input.exam].some((o) => o.value === input.contents) ? input.contents : "";
  const ask = bosniakQuestions({ ...input, contents });
  const mri = input.exam === "mri_protocol";
  return {
    ...input,
    contents: ask.contents ? contents : "",
    wall: ask.structure ? input.wall : "",
    enhancingSepta: ask.structure ? input.enhancingSepta : "",
    septaThickness: ask.septaThickness ? input.septaThickness : "",
    nonenhancingSepta: ask.structure && !(mri && input.nonenhancingSepta === "many") ? input.nonenhancingSepta : "",
    protrusion: ask.structure ? input.protrusion : "",
    calcification: ask.structure && !(mri && input.calcification === "obscuring") ? input.calcification : "",
  };
}

/** Findings of class IV or III among the answers given so far. */
function highFindings(input: BosniakInput): { iv: string[]; iii: string[] } {
  const iv: string[] = [];
  const iii: string[] = [];
  if (input.protrusion === "nodule_obtuse") iv.push("Enhancing nodule: convex protrusion ≥4 mm with obtuse margins.");
  if (input.protrusion === "nodule_acute") iv.push("Enhancing nodule: convex protrusion with acute margins.");
  if (input.wall === "thick") iii.push("Enhancing wall ≥4 mm.");
  if (input.septaThickness === "thick") iii.push("Enhancing septum ≥4 mm.");
  if (input.protrusion === "irregular") iii.push("Enhancing irregular thickening: convex protrusion ≤3 mm with obtuse margins.");
  return { iv, iii };
}

/** Questions whose answer is still needed for a class. */
export function bosniakRequired(raw: BosniakInput) {
  const input = visibleBosniakInput(raw);
  const ask = bosniakQuestions(input);
  const { iv, iii } = highFindings(input);
  const low = iv.length === 0 && iii.length === 0;
  return {
    contents: ask.contents && low,
    /** The wall, the septa and calcification cannot raise class III or IV. */
    structure: ask.structure && low,
    protrusion: ask.structure && iv.length === 0,
    /** Version 2019 advises MRI for a homogeneous hyperattenuating mass larger than 3 cm. */
    size: low && (input.contents === "hyperattenuating" || input.contents === "hu_70"),
  };
}

const NO_CLASS_REASONS = {
  solid: "A mass with about 25% or more enhancing tissue, or a necrotic solid mass, is not a cystic mass. The Bosniak classification does not apply.",
  other_cause: "The Bosniak classification is for cystic masses after infectious, inflammatory and vascular causes are excluded.",
  syndrome: "The Bosniak classification does not apply to a patient with a hereditary renal cancer syndrome.",
} as const;

const CT_HETEROGENEOUS = "Heterogeneous nonenhancing mass on CT, incompletely characterized.";
const MRI_UNDEFINED = "Version 2019 does not define a class for this combination on MRI.";
const LARGE_HYPERATTENUATING = "The mass is homogeneous, hyperattenuating and larger than 3 cm. Consider MRI to exclude enhancing parts.";

export function scoreBosniak(raw: BosniakInput): BosniakResult | null {
  const input = visibleBosniakInput(raw);
  const { exam, applicability, contents } = input;
  if (applicability === "solid" || applicability === "other_cause" || applicability === "syndrome")
    return noClass(NO_CLASS_REASONS[applicability], "");
  if (applicability === "" || exam === "") return null;
  return exam === "ct_protocol" || exam === "mri_protocol" ? scoreProtocol(input) : scoreHomogeneous(exam, contents, input.sizeMm);
}

/** Noncontrast or single-phase exam: the homogeneous masses of Table 2, and nothing else. */
function scoreHomogeneous(
  exam: "ct_portal" | "ct_noncontrast" | "mri_noncontrast", contents: BosniakContents, sizeMm: number | null,
): BosniakResult | null {
  switch (contents) {
    case "":
      return null;
    case "simple":
      return exam === "ct_portal"
        ? classI("Homogeneous simple fluid (−9 to 20 HU), thin smooth wall, no septa or calcification.")
        : classII("Homogeneous mass of −9 to 20 HU on noncontrast CT.", false);
    case "hu_21_30":
      return classII("Homogeneous mass of 21 to 30 HU on portal venous phase CT.", false);
    case "hu_70":
      return sizeMm === null
        ? null
        : classII("Homogeneous mass of ≥70 HU on noncontrast CT.", false, sizeMm > 30 ? [LARGE_HYPERATTENUATING] : []);
    case "too_small":
      return classII("Homogeneous low-attenuation mass, too small to characterize.", false);
    case "t2_bright":
      return classII("Homogeneous mass, markedly T2 hyperintense (similar to CSF) on noncontrast MRI.", false);
    case "t1_bright":
      return classII("Homogeneous mass, markedly T1 hyperintense on noncontrast MRI.", false);
    default:
      return noClass("Version 2019 has no class for this appearance without a renal mass protocol exam.", "Consider renal mass protocol CT or MRI.");
  }
}

function scoreProtocol(input: BosniakInput): BosniakResult | null {
  const { contents, wall, enhancingSepta, septaThickness, nonenhancingSepta, protrusion, calcification, sizeMm } = input;
  const ct = input.exam === "ct_protocol";
  if (contents === "too_small") return classII("Homogeneous low-attenuation mass, too small to characterize.", false);

  // Nonenhancing septa that are many or thick, and a thick nonenhancing wall, count as heterogeneous on CT (Table 2, footnote).
  const heterogeneousCt = ct && (contents === "heterogeneous" || wall === "nonenhancing" || nonenhancingSepta === "many");
  const notes: string[] = [];
  if (heterogeneousCt) notes.push("Parts of the mass are heterogeneous and nonenhancing on CT. Consider MRI, which may change the class.");
  if (calcification === "obscuring") notes.push("Abundant calcification can hide enhancing parts. Consider MRI, which may change the class.");

  const { iv, iii } = highFindings(input);
  if (iv.length > 0)
    return result("IV", "Most Bosniak IV masses are malignant.", "Consider urology consultation, if not already obtained.", iv);
  if (protrusion === "") return null;
  if (iii.length > 0)
    return result("III", "Intermediate probability of malignancy.", "Consider urology consultation, if not already obtained.", iii, notes);

  if (contents === "" || wall === "" || enhancingSepta === "" || nonenhancingSepta === "" || calcification === "") return null;
  if (enhancingSepta !== "none" && septaThickness === "") return null;

  const iif: string[] = [];
  if (wall === "minimal") iif.push("Enhancing wall of 3 mm.");
  if (septaThickness === "minimal") iif.push("Enhancing septum of 3 mm.");
  if (enhancingSepta === "many") iif.push("Four or more enhancing septa.");
  if (contents === "t1_heterogeneous") iif.push("Heterogeneous T1 hyperintensity on unenhanced fat-saturated MRI.");
  if (iif.length > 0)
    return result(
      "IIF", "Most Bosniak IIF masses are benign.",
      "Imaging at 6 and 12 months, then yearly for a total of 5 years, to assess for morphologic change.", iif, notes,
    );

  if (heterogeneousCt) return noClass(CT_HETEROGENEOUS, "MRI is recommended. Assign the class from the MRI findings.");
  const septa = enhancingSepta === "few" || nonenhancingSepta === "few";
  if (contents === "heterogeneous" || wall === "nonenhancing" || (contents === "other_homogeneous" && !septa))
    return noClass(MRI_UNDEFINED, "An unusual combination of features may warrant class IIF, at the reader's judgment.");

  if (contents === "hyperattenuating") {
    if (sizeMm === null) return null;
    if (sizeMm > 30) notes.push(LARGE_HYPERATTENUATING);
  }
  const why: string[] = [];
  if (contents === "hyperattenuating") why.push("Homogeneous nonenhancing mass of >20 HU on renal mass protocol CT.");
  if (contents === "t1_bright") why.push("Homogeneous mass, markedly T1 hyperintense on MRI.");
  if (enhancingSepta === "few") why.push("One to three thin (≤2 mm) enhancing septa.");
  if (nonenhancingSepta === "few") why.push(ct ? "Few thin (≤2 mm) nonenhancing septa." : "Nonenhancing septa on MRI.");
  if (calcification !== "none") why.push("Calcification, a class II feature of any type.");
  if (why.length === 0)
    return classI(ct
      ? "Homogeneous simple fluid (−9 to 20 HU), thin smooth wall, no septa or calcification."
      : "Homogeneous simple fluid (T2 signal similar to CSF), thin smooth wall, no septa or calcification.");
  return classII(why, calcification !== "obscuring", notes);
}

function result(cls: BosniakClass, meaning: string, management: string, rationale: string[], notes: string[] = []): BosniakResult {
  return { class: cls, category: `Bosniak ${cls}`, meaning, management, rationale, notes };
}

const classI = (why: string) => result("I", "Benign simple cyst.", "No follow-up needed.", [why]);

/** `characterized` is false for a mass that is very likely benign but has not been shown to be a cyst (Table 4, second option). */
const classII = (why: string | string[], characterized: boolean, notes: string[] = []) =>
  result(
    "II", characterized ? "Benign." : "Likely benign.",
    notes.length > 0 ? "No follow-up needed if MRI confirms class II." : "No follow-up needed.", [why].flat(), notes,
  );

function noClass(reason: string, advice: string): BosniakResult {
  return { class: null, category: "No Bosniak class", meaning: "", management: advice, rationale: [reason], notes: [] };
}
