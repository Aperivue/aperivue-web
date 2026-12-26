// ---------------------------------------------------------------------------
// One set of ultrasound findings, scored with K-TIRADS, ACR TI-RADS and EU-TIRADS.
// This file only translates the findings into the terms of each system; the scoring stays
// in tirads.ts. The TI-RADS calculator and the K-TIRADS comparison page both use it. The options are as fine as the strictest definition among the three:
//   K-TIRADS:    Ha EJ, et al. Korean J Radiol 2021;22(12):2094-2123, Table 1.
//   ACR TI-RADS: Tessler FN, et al. J Am Coll Radiol 2017;14(5):587-595.
//   EU-TIRADS:   Russ G, et al. Eur Thyroid J 2017;6(5):225-237, text and appendix.
//
// Three findings belong to one system only and are not translated into the others: entirely
// calcified nodules and intracystic echogenic foci with comet-tail artifact (K-TIRADS), and
// extrathyroidal extension (ACR). The comparison page does not offer them.
// ---------------------------------------------------------------------------

import {
  scoreAcrTirads,
  scoreEutirads,
  scoreKtirads,
  type AcrResult,
  type AcrSelections,
  type EutiradsComposition,
  type EutiradsResult,
  type KtiradsSuspiciousFeatures,
  type KtiradsComposition,
  type KtiradsEchogenicity,
  type KtiradsResult,
} from "./tirads";

export type CompareComposition =
  | "cyst"
  | "spongiform"
  | "almost_cystic"
  | "predominantly_cystic"
  | "predominantly_solid"
  | "almost_solid"
  | "solid";

export type CompareEchogenicity =
  | "anechoic" // ACR, for an almost completely cystic nodule only
  | "hyperechoic"
  | "isoechoic"
  | "mild_hypo"
  | "muscle_level"
  | "marked_hypo";

export type CompareShape = "oval" | "taller" | "other_non_oval";
export type CompareMargin = "smooth" | "ill_defined" | "irregular";
export type CompareFocus = "none" | "macro" | "rim" | "punctate";

export interface CompareInput {
  composition: CompareComposition | null;
  echogenicity: CompareEchogenicity | null;
  /** Iso- or hyperechoic nodule with some hypoechoic tissue in the solid part. */
  someHypoechoicTissue: boolean;
  shape: CompareShape | null;
  margin: CompareMargin | null;
  /** Empty means not selected; ["none"] means none of the others. */
  foci: CompareFocus[];
  /** ACR margin option with 3 points. The other systems use `margin`. */
  extrathyroidal?: boolean;
  /** K-TIRADS 4 whatever the other features are. The other systems use the features entered. */
  entirelyCalcified?: boolean;
  /** Partially cystic nodule with intracystic echogenic foci and comet-tail artifact: K-TIRADS 2. */
  intracysticCometTail?: boolean;
}

const PARTIALLY_CYSTIC: readonly (CompareComposition | null)[] = ["almost_cystic", "predominantly_cystic", "predominantly_solid"];

/** Drops what no longer applies after the composition was changed. */
export function applicableFindings(input: CompareInput): CompareInput {
  return {
    ...input,
    echogenicity: input.echogenicity === "anechoic" && input.composition !== "almost_cystic" ? null : input.echogenicity,
    entirelyCalcified: !!input.entirelyCalcified && input.composition !== "cyst",
    intracysticCometTail: !!input.intracysticCometTail && PARTIALLY_CYSTIC.includes(input.composition),
  };
}

export const EMPTY_COMPARE_INPUT: CompareInput = {
  composition: null,
  echogenicity: null,
  someHypoechoicTissue: false,
  shape: null,
  margin: null,
  foci: [],
};

export interface CompareResult {
  ktirads: KtiradsResult | null;
  acr: AcrResult | null;
  eutirads: EutiradsResult | null;
}

const isIsoOrHyper = (e: CompareEchogenicity | null) => e === "isoechoic" || e === "hyperechoic";

/** The findings that at least one system still needs. A pure cyst needs nothing more. */
export function neededFindings({ composition, echogenicity }: CompareInput) {
  const echo = composition !== null && composition !== "cyst";
  // An iso- or hyperechoic spongiform nodule is benign whatever the other features are.
  const features =
    echo && echogenicity !== null && !(composition === "spongiform" && isIsoOrHyper(echogenicity));
  return { echo, features, mixedEcho: features && isIsoOrHyper(echogenicity) };
}

/** "None" and the other foci exclude each other. */
export function toggleFocus(foci: CompareFocus[], focus: CompareFocus): CompareFocus[] {
  if (foci.includes(focus)) return foci.filter((f) => f !== focus);
  return focus === "none" ? ["none"] : [...foci.filter((f) => f !== "none"), focus];
}

/** The three results for one nodule; each is null while that system still needs a finding. */
export function compareTirads(findings: CompareInput, sizeCm: number | null): CompareResult {
  if (!findings.composition) return { ktirads: null, acr: null, eutirads: null };
  const { ktirads: k, acr, eutirads: eu } = toTiradsInputs(findings);
  return {
    ktirads: k && scoreKtirads(k.composition, k.echogenicity, k.suspicious, k.entirelyCalcified, sizeCm),
    acr: scoreAcrTirads(acr, sizeCm),
    eutirads: eu && scoreEutirads(eu.composition, eu.highRisk, sizeCm),
  };
}

export interface TiradsInputs {
  ktirads: {
    composition: KtiradsComposition;
    echogenicity: KtiradsEchogenicity | null;
    suspicious: KtiradsSuspiciousFeatures;
    entirelyCalcified: boolean;
  } | null;
  acr: AcrSelections;
  eutirads: { composition: EutiradsComposition; highRisk: boolean } | null;
}

/** The findings in the terms of each scoring engine; null while a needed finding is missing. */
export function toTiradsInputs(findings: CompareInput): TiradsInputs {
  const input = applicableFindings(findings);
  if (!input.composition) return { ktirads: null, acr: toAcr(input), eutirads: null };
  // Anechoic describes the fluid; K-TIRADS and EU-TIRADS rate the solid part.
  const solidPart = input.echogenicity === "anechoic" ? { ...input, echogenicity: null } : input;
  const complete =
    solidPart.echogenicity !== null && input.shape !== null && input.margin !== null && input.foci.length > 0;
  return { ktirads: toK(solidPart, complete), acr: toAcr(input), eutirads: toEu(solidPart, complete) };
}

// ── K-TIRADS ─────────────────────────────────────────────────────────────

const K_COMPOSITION: Record<CompareComposition, KtiradsComposition> = {
  cyst: "cystic",
  spongiform: "spongiform",
  almost_cystic: "predominantly_cystic",
  predominantly_cystic: "predominantly_cystic",
  predominantly_solid: "predominantly_solid",
  // Minimal cystic change (< 10%) is predominantly solid, not solid (Fig. 1).
  almost_solid: "predominantly_solid",
  solid: "solid",
};

const K_ECHOGENICITY: Record<Exclude<CompareEchogenicity, "anechoic">, KtiradsEchogenicity> = {
  hyperechoic: "hyperechoic",
  isoechoic: "isoechoic",
  mild_hypo: "mild_hypo",
  muscle_level: "marked_hypo", // "hypoechoic or similar" to the anterior neck muscles
  marked_hypo: "marked_hypo",
};

function toK(input: CompareInput, complete: boolean): TiradsInputs["ktirads"] {
  const { composition, echogenicity, intracysticCometTail, entirelyCalcified = false } = input;
  if (!complete && !intracysticCometTail && !entirelyCalcified && neededFindings(input).features) return null;
  return {
    composition: intracysticCometTail ? "comet_tail" : K_COMPOSITION[composition!],
    echogenicity: echogenicity && echogenicity !== "anechoic" ? K_ECHOGENICITY[echogenicity] : null,
    suspicious: {
      punctateEchogenicFoci: input.foci.includes("punctate"),
      nonparallelOrientation: input.shape === "taller", // a round nodule is parallel (AP ≤ transverse)
      irregularMargin: input.margin === "irregular",
    },
    entirelyCalcified,
  };
}

// ── ACR TI-RADS (indexes into ACR_FEATURES) ──────────────────────────────

const ACR_COMPOSITION: Record<CompareComposition, number> = {
  cyst: 0,
  almost_cystic: 0,
  spongiform: 1,
  predominantly_cystic: 2,
  predominantly_solid: 2,
  almost_solid: 3,
  solid: 3,
};
const ACR_ECHOGENICITY: Record<CompareEchogenicity, number> = {
  anechoic: 0,
  hyperechoic: 1,
  isoechoic: 1,
  mild_hypo: 2,
  muscle_level: 2, // very hypoechoic means darker than the strap muscles
  marked_hypo: 3,
};
const ACR_MARGIN: Record<CompareMargin, number> = { smooth: 0, ill_defined: 1, irregular: 2 };
const ACR_EXTRATHYROIDAL = 3;
const ACR_FOCI: Record<CompareFocus, number> = { none: 0, macro: 1, rim: 2, punctate: 3 };

function toAcr({ composition, echogenicity, shape, margin, foci, extrathyroidal }: CompareInput): AcrSelections {
  if (composition === "cyst") return [[0], [0], [0], [0], [0]];
  return [
    composition ? [ACR_COMPOSITION[composition]] : [],
    echogenicity ? [ACR_ECHOGENICITY[echogenicity]] : [],
    shape ? [shape === "taller" ? 1 : 0] : [],
    extrathyroidal ? [ACR_EXTRATHYROIDAL] : margin ? [ACR_MARGIN[margin]] : [],
    foci.map((f) => ACR_FOCI[f]),
  ];
}

// ── EU-TIRADS ────────────────────────────────────────────────────────────

function toEu(input: CompareInput, complete: boolean): TiradsInputs["eutirads"] {
  const { composition, echogenicity, shape, margin, foci } = input;
  if (composition === "cyst") return { composition: "cystic", highRisk: false };
  if (composition === "spongiform") return { composition: "spongiform", highRisk: false };
  if (!complete) return null;

  let echo: EutiradsComposition;
  if (echogenicity === "marked_hypo") echo = "markedly_hypo";
  // Markedly hypoechoic means darker than the strap muscles, so the same level is not enough.
  else if (echogenicity === "mild_hypo" || echogenicity === "muscle_level") echo = "mildly_hypo";
  // Any hypoechoic tissue classifies a heterogeneous nodule as intermediate risk.
  else echo = input.someHypoechoicTissue ? "mildly_hypo" : "solid_iso_hyper";

  return { composition: echo, highRisk: shape !== "oval" || margin === "irregular" || foci.includes("punctate") };
}

// ── Where the definitions part ───────────────────────────────────────────

export type CompareNote =
  | "minimal_cystic"
  | "partially_cystic_hypo"
  | "muscle_level"
  | "mixed_echo"
  | "non_oval"
  | "calcification";

/** The findings in this input that the three systems read differently. */
export function compareNotes(input: CompareInput): CompareNote[] {
  const { composition, echogenicity, shape, foci } = input;
  const { features, mixedEcho } = neededFindings(input);
  if (!features || composition === "spongiform") return [];
  const notes: CompareNote[] = [];
  if (composition === "almost_solid") notes.push("minimal_cystic");
  else if (composition !== "solid" && !isIsoOrHyper(echogenicity)) notes.push("partially_cystic_hypo");
  if (echogenicity === "muscle_level") notes.push("muscle_level");
  if (mixedEcho && input.someHypoechoicTissue) notes.push("mixed_echo");
  if (shape === "other_non_oval") notes.push("non_oval");
  if (foci.includes("macro") || foci.includes("rim")) notes.push("calcification");
  return notes;
}
