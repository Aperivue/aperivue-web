// ---------------------------------------------------------------------------
// C-RADS v2023: CT colonography (CTC), colonic and extracolonic categories
// All logic runs client-side. Zero server calls.
// Sources:
//  - ACR, C-RADS v2023 Assessment Categories (release date January 2024),
//    page 1 colonic findings, page 2 extracolonic findings.
//  - Yee J, et al. CT Colonography Reporting and Data System (C-RADS):
//    Version 2023 Update. Radiology. 2024;310(1):e232007.
//    doi:10.1148/radiol.232007
//
// Colonic precedence (the source gives no rule for findings that coexist):
//  1. C4: malignant-appearing mass, mass-like diverticular area of high
//     concern, or polypoid lesion of 30 mm or more.
//  2. C3: polyp or subepithelial lesion of 10 mm or more, three or more
//     polyps of 6-9 mm, or a C2a polyp that has grown.
//  3. C0: inadequate study or awaiting prior comparison. A C3 or C4 finding
//     stands, because repeating the examination must not delay its workup.
//  4. C2a, then C2b, then C1.
//
// Sizes are compared with 6, 10 and 30 mm as typed. The source gives no
// rounding rule, so 9.6 mm stays in the 6-9 mm group.
//
// The extracolonic category is the reader's own judgement of the most
// important finding. The engine only supplies its meaning.
// ---------------------------------------------------------------------------

export type CradsYesNo = "" | "yes" | "no";
export type CradsQuality = "" | "adequate" | "preparation" | "insufflation" | "awaiting_prior";
export type CradsPolyps = "" | "none" | "present";
export type CradsPolypCount = "" | "1" | "2" | "3+";
export type CradsMorphology = "" | "sessile" | "pedunculated" | "flat";
export type CradsDiverticular = "" | "none" | "likely_benign" | "uncertain" | "high_concern";
export type CradsExtracolonic = "" | "E0" | "E1/E2" | "E3" | "E4";
export type CradsColonicCategory = "C0" | "C1" | "C2a" | "C2b" | "C3" | "C4";

type Options<T extends string> = { value: Exclude<T, "">; label: string; desc?: string }[];

export const CRADS_QUALITIES: Options<CradsQuality> = [
  { value: "adequate", label: "Adequate" },
  { value: "preparation", label: "Inadequate preparation", desc: "cannot exclude lesions ≥10 mm" },
  { value: "insufflation", label: "Inadequate insufflation", desc: "segment collapsed on both views" },
  { value: "awaiting_prior", label: "Awaiting prior comparison" },
];

export const CRADS_POLYPS: Options<CradsPolyps> = [
  { value: "none", label: "No polyp ≥6 mm" },
  { value: "present", label: "Polyp ≥6 mm" },
];

export const CRADS_POLYP_COUNTS: Options<CradsPolypCount> = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3+", label: "3 or more" },
];

export const CRADS_MORPHOLOGIES: Options<CradsMorphology> = [
  { value: "sessile", label: "Sessile" },
  { value: "pedunculated", label: "Pedunculated" },
  { value: "flat", label: "Flat", desc: "height <3 mm" },
];

export const CRADS_DIVERTICULAR: Options<CradsDiverticular> = [
  { value: "none", label: "None" },
  { value: "likely_benign", label: "Likely benign" },
  { value: "uncertain", label: "Uncertain, probably benign" },
  { value: "high_concern", label: "High concern for malignancy" },
];

export const CRADS_EXTRACOLONIC: Options<CradsExtracolonic> = [
  { value: "E1/E2", label: "E1/E2", desc: "none, unimportant, or known and stable" },
  { value: "E3", label: "E3", desc: "likely unimportant, workup may be warranted" },
  { value: "E4", label: "E4", desc: "likely important, workup needed" },
  { value: "E0", label: "E0", desc: "inadequate for extracolonic findings (optional)" },
];

export interface CradsInput {
  quality: CradsQuality;
  /** Mass that compromises the lumen, extends outside the colon, or otherwise looks malignant. */
  malignantMass: CradsYesNo;
  /** Mass-like area from diverticular disease: myochosis coli, muscular hypertrophy or stricture. */
  diverticular: CradsDiverticular;
  polyps: CradsPolyps;
  /** Largest dimension of the largest polyp, in mm, without the stalk. */
  polypMm: number | null;
  /** Number of polyps of 6-9 mm. Asked only when the largest is in that range. */
  polypCount: CradsPolypCount;
  morphology: CradsMorphology;
  /** Unequivocal growth of a polyp that was C2a (C2 before v2023) on an earlier study. */
  grownC2a: CradsYesNo;
  /** Subepithelial lesion of 10 mm or more, other than a lipoma. */
  subepithelial: CradsYesNo;
  extracolonic: CradsExtracolonic;
}

export const createBlankCradsInput = (): CradsInput => ({
  quality: "", malignantMass: "", diverticular: "", polyps: "", polypMm: null, polypCount: "",
  morphology: "", grownC2a: "", subepithelial: "", extracolonic: "",
});

export interface CradsColonicResult {
  category: CradsColonicCategory;
  meaning: string;
  management: string;
  /** Findings that set the category. */
  rationale: string[];
  notes: string[];
}

export interface CradsExtracolonicResult {
  category: Exclude<CradsExtracolonic, "">;
  meaning: string;
  management: string;
}

export interface CradsResult {
  /** Null while an answer that could change the category is missing. */
  colonic: CradsColonicResult | null;
  extracolonic: CradsExtracolonicResult | null;
}

/** Under 6 mm the reader selects "No polyp ≥6 mm", so a size typed in cm is refused here. */
export const isCradsPolypSize = (mm: number) => mm >= 6 && mm <= 300;

/** Follow-up answers that apply to the current input. The screen asks only these, and only these count. */
export function cradsQuestions(input: CradsInput) {
  const present = input.polyps === "present";
  const mm = present && input.polypMm !== null && isCradsPolypSize(input.polypMm) ? input.polypMm : null;
  const sixToNine = mm !== null && mm < 10;
  return {
    polypMm: present,
    morphology: present,
    /** The category depends on the shape only from 30 mm. */
    morphologyRequired: mm !== null && mm >= 30,
    polypCount: sixToNine,
    // Three or more polyps are C3 with or without growth, and growth cannot be judged without the prior study.
    grownC2a: sixToNine && input.polypCount !== "3+" && input.quality !== "awaiting_prior",
  };
}

/** Clears answers to questions that no longer apply, so that a hidden answer never counts. */
export function visibleCradsInput(input: CradsInput): CradsInput {
  const ask = cradsQuestions(input);
  return {
    ...input,
    polypMm: ask.polypMm ? input.polypMm : null,
    morphology: ask.morphology ? input.morphology : "",
    polypCount: ask.polypCount ? input.polypCount : "",
    grownC2a: ask.grownC2a ? input.grownC2a : "",
  };
}

const COMMUNICATE = "Communicate the result to the referring physician.";

const C0_REASONS = {
  preparation: "Inadequate preparation: lesions ≥10 mm cannot be excluded.",
  insufflation: "Inadequate insufflation: at least one segment is collapsed on both views.",
  awaiting_prior: "Prior studies are awaited for comparison.",
} as const;

const C2B_ADVICE = {
  likely_benign: "Repeat examination in 5 years.",
  uncertain: "Repeat CTC within 3 years.",
} as const;

/** Findings that call for colonoscopy referral. With one of them, only a mass can still change the category. */
export function cradsC3Findings(raw: CradsInput): string[] {
  const { polypMm, polypCount, grownC2a, subepithelial } = visibleCradsInput(raw);
  const mm = polypMm !== null && isCradsPolypSize(polypMm) ? polypMm : 0;
  const found: string[] = [];
  if (mm >= 30) found.push("Flat lesion ≥30 mm.");
  else if (mm >= 10) found.push("Polyp ≥10 mm.");
  if (polypCount === "3+") found.push("Three or more polyps of 6–9 mm.");
  if (grownC2a === "yes") found.push("Growth of a polyp previously categorized as C2a.");
  if (subepithelial === "yes") found.push("Subepithelial lesion ≥10 mm.");
  return found;
}

export function scoreCrads(raw: CradsInput): CradsResult {
  return { colonic: scoreColonic(visibleCradsInput(raw)), extracolonic: scoreExtracolonic(raw.extracolonic) };
}

function scoreColonic(input: CradsInput): CradsColonicResult | null {
  const { quality, malignantMass, diverticular, polyps, polypMm, polypCount, morphology, grownC2a, subepithelial } = input;
  if (quality === "") return null;
  if (polypMm !== null && !isCradsPolypSize(polypMm)) return null;
  const mm = polypMm ?? 0;
  const limited = quality === "adequate" ? "" : C0_REASONS[quality];

  const c4: string[] = [];
  if (malignantMass === "yes") c4.push("Malignant-appearing colonic mass.");
  if (diverticular === "high_concern") c4.push("Mass-like diverticular area with high concern for malignancy.");
  if (mm >= 30 && (morphology === "sessile" || morphology === "pedunculated")) c4.push("Polypoid mass ≥30 mm.");
  if (c4.length > 0)
    return {
      category: "C4", meaning: "Colonic mass, likely malignant",
      management: "Colonoscopy and surgical and/or oncologic consultation.",
      rationale: c4, notes: notes(limited, "", COMMUNICATE, "Endoscopic biopsy may be indicated, subject to local practice."),
    };
  // A lesion this large is C4 or C3, depending on its shape.
  if (mm >= 30 && morphology === "") return null;

  // Any other unanswered question that could raise the category gives no category, also on a limited study.
  if (malignantMass === "" || diverticular === "" || polyps === "") return null;
  if (polyps === "present" && polypMm === null) return null;
  const c3 = cradsC3Findings(input);
  if (c3.length === 0) {
    const ask = cradsQuestions(input);
    if (subepithelial === "" || (ask.polypCount && polypCount === "") || (ask.grownC2a && grownC2a === "")) return null;
  }

  if (c3.length === 0 && limited)
    return {
      category: "C0", meaning: quality === "awaiting_prior" ? "Awaiting prior comparisons" : "Inadequate study",
      management: quality === "awaiting_prior"
        ? "Amend the report when prior studies are available."
        : "Repeat CTC or consider an alternative screening test.",
      rationale: [limited], notes: [],
    };

  const c2b = diverticular === "likely_benign" || diverticular === "uncertain" ? diverticular : null;
  const alsoC2b = c2b ? `A mass-like diverticular area also meets C2b: ${C2B_ADVICE[c2b]}` : "";

  if (c3.length > 0)
    return {
      category: "C3", meaning: "Polyp, possibly advanced adenoma",
      management: "Colonoscopy referral.",
      rationale: c3, notes: notes(limited, alsoC2b),
    };

  if (polyps === "present")
    return {
      category: "C2a", meaning: "Intermediate polyp",
      management: "Repeat CTC in 3 years or colonoscopy referral.",
      rationale: [polypCount === "1" ? "One polyp of 6–9 mm." : "Two polyps of 6–9 mm."],
      notes: notes("", alsoC2b, "Polypectomy in suitable patients or follow-up in 3 years, depending on patient circumstances."),
    };
  if (c2b)
    return {
      category: "C2b", meaning: "Likely benign diverticular finding",
      management: C2B_ADVICE[c2b],
      rationale: [c2b === "likely_benign" ? "Mass-like diverticular area, likely benign." : "Mass-like diverticular area, uncertain but probably benign."],
      notes: [],
    };
  return {
    category: "C1", meaning: "Normal colon or benign lesion",
    management: "Continue routine screening every 5–10 years.",
    rationale: ["No polyp ≥6 mm, mass, or mass-like diverticular area."], notes: [],
  };
}

function notes(limited: string, ...others: string[]): string[] {
  return [limited && `The study would otherwise be C0. ${limited}`, ...others].filter(Boolean);
}

function scoreExtracolonic(category: CradsExtracolonic): CradsExtracolonicResult | null {
  switch (category) {
    case "":
      return null;
    case "E0":
      return { category, meaning: "Inadequate for extracolonic findings", management: "" };
    case "E1/E2":
      return { category, meaning: "No clinically important or only stable, known extracolonic findings", management: "No additional workup." };
    case "E3":
      return { category, meaning: "Likely clinically unimportant extracolonic finding", management: "Further workup may be warranted." };
    case "E4":
      return { category, meaning: "Likely clinically important extracolonic finding", management: "Further workup is needed." };
  }
}
