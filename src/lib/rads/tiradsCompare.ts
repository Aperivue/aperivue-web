// ---------------------------------------------------------------------------
// One set of ultrasound findings, scored with K-TIRADS, ACR TI-RADS and EU-TIRADS.
// This file only translates the findings into the terms of each system; the scoring stays
// in tirads.ts. The options are as fine as the strictest definition among the three:
//   K-TIRADS:    Ha EJ, et al. Korean J Radiol 2021;22(12):2094-2123, Table 1.
//   ACR TI-RADS: Tessler FN, et al. J Am Coll Radiol 2017;14(5):587-595.
//   EU-TIRADS:   Russ G, et al. Eur Thyroid J 2017;6(5):225-237, text and appendix.
//
// Not covered, because the systems describe them in terms that do not translate:
// entirely calcified nodules, intracystic echogenic foci with comet-tail artifact,
// and extrathyroidal extension.
// ---------------------------------------------------------------------------

import {
  scoreAcrTirads,
  scoreEutirads,
  scoreKtirads,
  type AcrResult,
  type AcrSelections,
  type EutiradsComposition,
  type EutiradsResult,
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

export function compareTirads(input: CompareInput, sizeCm: number | null): CompareResult {
  const { composition } = input;
  if (!composition) return { ktirads: null, acr: null, eutirads: null };

  const complete =
    input.echogenicity !== null && input.shape !== null && input.margin !== null && input.foci.length > 0;
  return {
    ktirads: scoreK(input, complete, sizeCm),
    acr: scoreAcrTirads(toAcr(input), sizeCm),
    eutirads: scoreEu(input, complete, sizeCm),
  };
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

const K_ECHOGENICITY: Record<CompareEchogenicity, KtiradsEchogenicity> = {
  hyperechoic: "hyperechoic",
  isoechoic: "isoechoic",
  mild_hypo: "mild_hypo",
  muscle_level: "marked_hypo", // "hypoechoic or similar" to the anterior neck muscles
  marked_hypo: "marked_hypo",
};

function scoreK(input: CompareInput, complete: boolean, sizeCm: number | null): KtiradsResult | null {
  const composition = K_COMPOSITION[input.composition!];
  if (!complete && neededFindings(input).features) return null;
  return scoreKtirads(
    composition,
    input.echogenicity && K_ECHOGENICITY[input.echogenicity],
    {
      punctateEchogenicFoci: input.foci.includes("punctate"),
      nonparallelOrientation: input.shape === "taller", // a round nodule is parallel (AP ≤ transverse)
      irregularMargin: input.margin === "irregular",
    },
    false,
    sizeCm,
  );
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
  hyperechoic: 1,
  isoechoic: 1,
  mild_hypo: 2,
  muscle_level: 2, // very hypoechoic means darker than the strap muscles
  marked_hypo: 3,
};
const ACR_MARGIN: Record<CompareMargin, number> = { smooth: 0, ill_defined: 1, irregular: 2 };
const ACR_FOCI: Record<CompareFocus, number> = { none: 0, macro: 1, rim: 2, punctate: 3 };

function toAcr({ composition, echogenicity, shape, margin, foci }: CompareInput): AcrSelections {
  if (composition === "cyst") return [[0], [0], [0], [0], [0]];
  return [
    [ACR_COMPOSITION[composition!]],
    echogenicity ? [ACR_ECHOGENICITY[echogenicity]] : [],
    shape ? [shape === "taller" ? 1 : 0] : [],
    margin ? [ACR_MARGIN[margin]] : [],
    foci.map((f) => ACR_FOCI[f]),
  ];
}

// ── EU-TIRADS ────────────────────────────────────────────────────────────

function scoreEu(input: CompareInput, complete: boolean, sizeCm: number | null): EutiradsResult | null {
  const { composition, echogenicity, shape, margin, foci } = input;
  if (composition === "cyst") return scoreEutirads("cystic", false, sizeCm);
  if (composition === "spongiform") return scoreEutirads("spongiform", false, sizeCm);
  if (!complete) return null;

  let echo: EutiradsComposition;
  if (echogenicity === "marked_hypo") echo = "markedly_hypo";
  // Markedly hypoechoic means darker than the strap muscles, so the same level is not enough.
  else if (echogenicity === "mild_hypo" || echogenicity === "muscle_level") echo = "mildly_hypo";
  // Any hypoechoic tissue classifies a heterogeneous nodule as intermediate risk.
  else echo = input.someHypoechoicTissue ? "mildly_hypo" : "solid_iso_hyper";

  const highRisk = shape !== "oval" || margin === "irregular" || foci.includes("punctate");
  return scoreEutirads(echo, highRisk, sizeCm);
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
