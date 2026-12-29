// ---------------------------------------------------------------------------
// TIRADS scoring engine — ACR TI-RADS, 2021 K-TIRADS, EU-TIRADS
// All logic runs client-side. Zero server calls.
// References:
//   ACR TI-RADS: Tessler FN, et al. J Am Coll Radiol 2017;14(5):587-595.
//   K-TIRADS:    Ha EJ, et al. Korean J Radiol 2021;22(12):2094-2123.
//   EU-TIRADS:   Russ G, et al. Eur Thyroid J 2017;6(5):225-237.
// ---------------------------------------------------------------------------

export type TiradsSystem = "acr" | "ktirads" | "eutirads";

// ── Shared types ──────────────────────────────────────────────────────────

export interface NoduleEntry {
  id: string;
  label: string; // e.g. "Nodule 1"
  location: NoduleLocation;
  size: number | null; // max diameter in cm
}

export type NoduleLocation =
  | "right_upper"
  | "right_mid"
  | "right_lower"
  | "left_upper"
  | "left_mid"
  | "left_lower"
  | "isthmus"
  | "pyramidal"
  | "";

export const NODULE_LOCATIONS: { value: NoduleLocation; label: string }[] = [
  { value: "", label: "Not specified" },
  { value: "right_upper", label: "Right lobe — upper" },
  { value: "right_mid", label: "Right lobe — mid" },
  { value: "right_lower", label: "Right lobe — lower" },
  { value: "left_upper", label: "Left lobe — upper" },
  { value: "left_mid", label: "Left lobe — mid" },
  { value: "left_lower", label: "Left lobe — lower" },
  { value: "isthmus", label: "Isthmus" },
  { value: "pyramidal", label: "Pyramidal lobe" },
];

// ── ACR TI-RADS (point-based, Tessler 2017) ──────────────────────────────

export interface AcrFeatureOption {
  label: string;
  points: number;
}

export interface AcrFeatureCategory {
  name: string;
  description: string;
  /** Echogenic foci: every finding that applies is selected and its points are added. */
  multiple?: boolean;
  options: AcrFeatureOption[];
}

export const ACR_FEATURES: AcrFeatureCategory[] = [
  {
    name: "Composition",
    description: "If calcification hides the composition, choose solid.",
    options: [
      { label: "Cystic or almost completely cystic", points: 0 },
      { label: "Spongiform", points: 0 },
      { label: "Mixed cystic and solid", points: 1 },
      { label: "Solid or almost completely solid", points: 2 },
    ],
  },
  {
    name: "Echogenicity",
    description: "Relative to thyroid parenchyma. For a mixed nodule, rate the solid part. If calcification hides it, choose isoechoic.",
    options: [
      { label: "Anechoic", points: 0 },
      { label: "Hyperechoic or isoechoic", points: 1 },
      { label: "Hypoechoic", points: 2 },
      { label: "Very hypoechoic (darker than strap muscles)", points: 3 },
    ],
  },
  {
    name: "Shape",
    description: "Assessed on transverse image",
    options: [
      { label: "Wider-than-tall", points: 0 },
      { label: "Taller-than-wide", points: 3 },
    ],
  },
  {
    name: "Margin",
    description: "If the margin cannot be determined, choose ill-defined.",
    options: [
      { label: "Smooth", points: 0 },
      { label: "Ill-defined", points: 0 },
      { label: "Lobulated or irregular", points: 2 },
      { label: "Extra-thyroidal extension", points: 3 },
    ],
  },
  {
    name: "Echogenic Foci",
    description: "Select all that apply. Points are added.",
    multiple: true,
    options: [
      { label: "None or large comet-tail artifacts", points: 0 },
      { label: "Macrocalcifications", points: 1 },
      { label: "Peripheral (rim) calcifications", points: 2 },
      { label: "Punctate echogenic foci", points: 3 },
    ],
  },
];

export interface AcrResult {
  totalPoints: number;
  category: string; // "TR1" ~ "TR5"
  level: string;
  risk: string;
  fna: string;
  followUp: string;
}

/**
 * One entry per ACR_FEATURES category, holding the selected option indexes.
 * An empty entry means "not selected". Only echogenic foci may hold more than one.
 */
export type AcrSelections = number[][];

export function emptyAcrSelections(): AcrSelections {
  return ACR_FEATURES.map(() => []);
}

const ACR_SPONGIFORM = 1; // index in the composition options

/** Spongiform nodules take no points from the other categories (Tessler 2017, chart). */
export function isAcrSpongiform(selections: AcrSelections): boolean {
  return selections[0]?.[0] === ACR_SPONGIFORM;
}

/** Next selection after an option is clicked. "None" and the scoring foci exclude each other. */
export function toggleAcrOption(
  selections: AcrSelections,
  catIdx: number,
  optIdx: number,
): AcrSelections {
  const next = selections.map((s) => [...s]);
  if (!ACR_FEATURES[catIdx].multiple) {
    next[catIdx] = [optIdx];
  } else if (next[catIdx].includes(optIdx)) {
    next[catIdx] = next[catIdx].filter((i) => i !== optIdx);
  } else if (optIdx === 0) {
    next[catIdx] = [0];
  } else {
    next[catIdx] = [...next[catIdx].filter((i) => i !== 0), optIdx].sort((a, b) => a - b);
  }
  return next;
}

/** Returns null while any category that counts is not selected. */
export function scoreAcrTirads(selections: AcrSelections, sizeCm: number | null): AcrResult | null {
  let total = 0;
  if (!isAcrSpongiform(selections)) {
    if (ACR_FEATURES.some((_, i) => !selections[i]?.length)) return null;
    ACR_FEATURES.forEach((cat, i) => {
      for (const optIdx of new Set(selections[i])) total += cat.options[optIdx].points;
    });
  }

  if (total === 0) return makeAcr(total, "TR1", "Benign", "≤2%", sizeCm, "TR1");
  // The chart lists TR2 as 2 points. A total of 1 needs a mixed nodule rated anechoic,
  // which the paper rules out (the solid part is rated, for at least 1 more point).
  if (total <= 2) return makeAcr(total, "TR2", "Not Suspicious", "≤2%", sizeCm, "TR2");
  if (total === 3) return makeAcr(total, "TR3", "Mildly Suspicious", "~5%", sizeCm, "TR3");
  if (total <= 6) return makeAcr(total, "TR4", "Moderately Suspicious", "5–20%", sizeCm, "TR4");
  return makeAcr(total, "TR5", "Highly Suspicious", "≥20%", sizeCm, "TR5");
}

function makeAcr(
  totalPoints: number,
  category: string,
  level: string,
  risk: string,
  sizeCm: number | null,
  cat: string,
): AcrResult {
  const rec = acrSizeRec(cat, sizeCm);
  return { totalPoints, category, level, risk, ...rec };
}

function acrSizeRec(cat: string, sizeCm: number | null): { fna: string; followUp: string } {
  if (sizeCm === null) {
    // Show thresholds when no size entered
    const thresholds: Record<string, { fna: string; followUp: string }> = {
      TR1: { fna: "No FNA", followUp: "No follow-up needed." },
      TR2: { fna: "No FNA", followUp: "No follow-up needed." },
      TR3: { fna: "FNA if \u2265 2.5 cm", followUp: "Follow-up if \u2265 1.5 cm." },
      TR4: { fna: "FNA if \u2265 1.5 cm", followUp: "Follow-up if \u2265 1.0 cm." },
      TR5: { fna: "FNA if \u2265 1.0 cm", followUp: "Follow-up if \u2265 0.5 cm." },
    };
    return thresholds[cat];
  }
  // Size-specific recommendation
  if (cat === "TR1" || cat === "TR2") return { fna: "No FNA", followUp: "No follow-up needed." };
  if (cat === "TR3") {
    if (sizeCm >= 2.5) return { fna: "FNA recommended", followUp: "" };
    if (sizeCm >= 1.5) return { fna: "FNA not indicated at this size", followUp: "Follow-up US recommended." };
    return { fna: "FNA not indicated", followUp: "No follow-up needed at this size." };
  }
  if (cat === "TR4") {
    if (sizeCm >= 1.5) return { fna: "FNA recommended", followUp: "" };
    if (sizeCm >= 1.0) return { fna: "FNA not indicated at this size", followUp: "Follow-up US recommended." };
    return { fna: "FNA not indicated", followUp: "No follow-up needed at this size." };
  }
  // TR5
  if (sizeCm >= 1.0) return { fna: "FNA recommended", followUp: "" };
  if (sizeCm >= 0.5) return { fna: "FNA not indicated at this size", followUp: "Follow-up US recommended." };
  return { fna: "FNA not indicated", followUp: "No follow-up needed at this size." };
}

// ── 2021 K-TIRADS (pattern-based, Ha et al. KJR 2021) ─────────────────────
// Based on Table 5 and Figure 9

// Step 1: Composition + Echogenicity → initial pattern
// Step 2: 3 suspicious US features → final category
// Step 3: Size → FNA threshold

export type KtiradsComposition =
  | "solid"
  | "predominantly_solid"
  | "predominantly_cystic"
  | "comet_tail"
  | "cystic"
  | "spongiform";

export type KtiradsEchogenicity =
  | "marked_hypo"
  | "mild_hypo"
  | "isoechoic"
  | "hyperechoic";

// The 3 suspicious US features per 2021 K-TIRADS (Fig. 9 footnote)
export interface KtiradsSuspiciousFeatures {
  punctateEchogenicFoci: boolean;  // microcalcifications / PEF
  nonparallelOrientation: boolean; // taller-than-wide
  irregularMargin: boolean;        // spiculated, microlobulated
}

export interface KtiradsResult {
  category: string;   // "K-TIRADS 1" ~ "K-TIRADS 5"
  level: string;
  risk: string;
  fna: string;
  followUp: string;
  pattern: string;     // description of the US pattern match
}

/** K-TIRADS 2 patterns. The suspicious features are not asked for and do not count. */
export function isKtiradsBenignPattern(
  composition: KtiradsComposition | null,
  echogenicity: KtiradsEchogenicity | null,
): boolean {
  return (
    composition === "cystic" ||
    composition === "comet_tail" ||
    (composition === "spongiform" && (echogenicity === "isoechoic" || echogenicity === "hyperechoic"))
  );
}

export function scoreKtirads(
  composition: KtiradsComposition | null,
  echogenicity: KtiradsEchogenicity | null,
  suspicious: KtiradsSuspiciousFeatures,
  entirelyCalcified: boolean,
  sizeCm: number | null,
): KtiradsResult | null {
  if (!composition) return null;

  const suspCount = [
    suspicious.punctateEchogenicFoci,
    suspicious.nonparallelOrientation,
    suspicious.irregularMargin,
  ].filter(Boolean).length;
  const hasSusp = suspCount > 0;

  const isCystic = composition === "cystic" || composition === "comet_tail";

  // --- Entirely calcified nodule → K-TIRADS 4 ---
  if (entirelyCalcified && !isCystic) {
    return makeKtirads("K-TIRADS 4", "Intermediate Suspicion", "10–40%",
      "Entirely calcified nodule",
      ktSizeRec("4", sizeCm));
  }

  // --- K-TIRADS 1: No nodule (not scored, just informational) ---

  // --- K-TIRADS 2: Benign ---
  // 1) Iso-/hyperechoic spongiform
  // 2) Partially cystic nodule with intracystic echogenic foci + comet-tail
  // 3) Pure cyst
  if (composition === "cystic") {
    return makeKtirads("K-TIRADS 2", "Benign", "<3%",
      "Pure cyst",
      ktSizeRec("2", sizeCm));
  }
  if (composition === "comet_tail") {
    return makeKtirads("K-TIRADS 2", "Benign", "<3%",
      "Partially cystic nodule with intracystic echogenic foci and comet-tail artifact",
      ktSizeRec("2", sizeCm));
  }
  if (isKtiradsBenignPattern(composition, echogenicity)) {
    return makeKtirads("K-TIRADS 2", "Benign", "<3%",
      "Iso-/hyperechoic spongiform nodule",
      ktSizeRec("2", sizeCm));
  }

  // Need echogenicity for remaining categories
  if (!echogenicity) return null;

  // "Solid hypoechoic" path vs "partially cystic or iso-/hyperechoic" path. Solid means no
  // obvious cystic component (Table 1), so a predominantly solid nodule is partially cystic:
  // Fig. 1 and Fig. 3C show hypoechoic examples in K-TIRADS 3 and 4, not 4 and 5.
  const isSolid = composition === "solid";
  const isHypoechoic = echogenicity === "marked_hypo" || echogenicity === "mild_hypo";
  const isSolidHypo = isSolid && isHypoechoic;
  const isPartiallyCysticOrIsoHyper =
    composition === "predominantly_solid" ||
    composition === "predominantly_cystic" ||
    (isSolid && !isHypoechoic);

  // --- K-TIRADS 5: High suspicion ---
  // Solid hypoechoic + any of the 3 suspicious features
  if (isSolidHypo && hasSusp) {
    return makeKtirads("K-TIRADS 5", "High Suspicion", ">60%",
      "Solid hypoechoic with suspicious US feature(s)",
      ktSizeRec("5", sizeCm));
  }

  // --- K-TIRADS 4: Intermediate suspicion ---
  // 1) Solid hypoechoic WITHOUT suspicious features
  // 2) Partially cystic or iso-/hyperechoic WITH any suspicious features
  if (isSolidHypo && !hasSusp) {
    return makeKtirads("K-TIRADS 4", "Intermediate Suspicion", "10–40%",
      "Solid hypoechoic without suspicious features",
      ktSizeRec("4", sizeCm));
  }
  if (isPartiallyCysticOrIsoHyper && hasSusp) {
    return makeKtirads("K-TIRADS 4", "Intermediate Suspicion", "10–40%",
      "Partially cystic or iso-/hyperechoic with suspicious US feature(s)",
      ktSizeRec("4", sizeCm));
  }

  // --- K-TIRADS 3: Low suspicion ---
  // Partially cystic or iso-/hyperechoic WITHOUT suspicious features
  if (isPartiallyCysticOrIsoHyper && !hasSusp) {
    return makeKtirads("K-TIRADS 3", "Low Suspicion", "3–10%",
      "Partially cystic or iso-/hyperechoic without suspicious features",
      ktSizeRec("3", sizeCm));
  }

  // --- Fallback for edge cases (e.g., hypoechoic spongiform) ---
  // Spongiform with hypoechoic = per guideline, malignancy risk may be increased
  if (composition === "spongiform" && isHypoechoic) {
    if (hasSusp) {
      return makeKtirads("K-TIRADS 4", "Intermediate Suspicion", "10–40%",
        "Hypoechoic spongiform with suspicious feature(s)",
        ktSizeRec("4", sizeCm));
    }
    return makeKtirads("K-TIRADS 3", "Low Suspicion", "3–10%",
      "Hypoechoic spongiform without suspicious features",
      ktSizeRec("3", sizeCm));
  }

  return null;
}

function makeKtirads(
  category: string,
  level: string,
  risk: string,
  pattern: string,
  rec: { fna: string; followUp: string },
): KtiradsResult {
  return { category, level, risk, pattern, ...rec };
}

function ktSizeRec(cat: string, sizeCm: number | null): { fna: string; followUp: string } {
  // Per Table 5 of 2021 K-TIRADS
  if (sizeCm === null) {
    const thresholds: Record<string, { fna: string; followUp: string }> = {
      "2": { fna: "Biopsy not routinely indicated", followUp: "US follow-up at 2\u20135 years depending on size." },
      "3": { fna: "FNA if > 2.0 cm", followUp: "US at 1, 3, and 5 years." },
      "4": { fna: "FNA if > 1.0\u20131.5 cm", followUp: "US at 1, 3, and 5 years." },
      "5": { fna: "FNA if > 1.0 cm", followUp: "US every 6 months for 1\u20132 years, then yearly." },
    };
    return thresholds[cat] ?? { fna: "", followUp: "" };
  }

  if (cat === "2") {
    return { fna: "Biopsy not routinely indicated", followUp: "US follow-up may be performed at 2\u20135 years." };
  }
  if (cat === "3") {
    if (sizeCm > 2.0) return { fna: "FNA recommended", followUp: "" };
    return { fna: "FNA not indicated at this size", followUp: "US follow-up at 1, 3, and 5 years." };
  }
  if (cat === "4") {
    if (sizeCm > 1.5) return { fna: "FNA recommended", followUp: "" };
    if (sizeCm > 1.0) return { fna: "FNA may be considered (1.0\u20131.5 cm range)", followUp: "Consider clinical risk factors, location, and patient preference." };
    return { fna: "FNA not indicated at this size", followUp: "US follow-up at 1, 3, and 5 years." };
  }
  // cat === "5"
  if (sizeCm > 1.0) return { fna: "FNA recommended", followUp: "" };
  if (sizeCm > 0.5) {
    return {
      fna: "FNA recommended with high-risk features (attached to the trachea, or posteromedial along the recurrent laryngeal nerve); otherwise may be considered in adults and should be considered in children",
      followUp: "If FNA is not done, US every 6 months for 1\u20132 years, then yearly.",
    };
  }
  return { fna: "FNA not routinely indicated", followUp: "US follow-up every 6 months for 1\u20132 years, then yearly." };
}

// ── EU-TIRADS (Russ et al. Eur Thyroid J 2017) ────────────────────────────

export type EutiradsComposition =
  | "cystic"
  | "spongiform"
  | "solid_iso_hyper"
  | "mildly_hypo"
  | "markedly_hypo";

export interface EutiradsResult {
  category: string;
  level: string;
  risk: string;
  fna: string;
  followUp: string;
}

// EU-TIRADS 1 is a normal gland without a nodule, so a nodule never scores 1.
// hasHighRisk: non-oval shape, irregular margins or microcalcifications.
// Marked hypoechogenicity is the fourth high-suspicion feature.
export function scoreEutirads(
  composition: EutiradsComposition | null,
  hasHighRisk: boolean,
  sizeCm: number | null,
): EutiradsResult | null {
  if (!composition) return null;

  if (composition === "cystic" || composition === "spongiform")
    return makeEu("EU-TIRADS 2", "Benign", "~0%", euSizeRec("2", sizeCm));
  if (composition === "markedly_hypo" || hasHighRisk)
    return makeEu("EU-TIRADS 5", "High Risk", "26–87%", euSizeRec("5", sizeCm));
  if (composition === "mildly_hypo")
    return makeEu("EU-TIRADS 4", "Intermediate Risk", "6–17%", euSizeRec("4", sizeCm));
  return makeEu("EU-TIRADS 3", "Low Risk", "2–4%", euSizeRec("3", sizeCm));
}

function makeEu(
  category: string,
  level: string,
  risk: string,
  rec: { fna: string; followUp: string },
): EutiradsResult {
  return { category, level, risk, ...rec };
}

// The guideline sets FNA sizes but no US follow-up interval for nodules without FNA.
function euSizeRec(cat: string, sizeCm: number | null): { fna: string; followUp: string } {
  if (cat === "2") {
    return { fna: "FNA not indicated, except for treatment or relief of compression", followUp: "" };
  }
  const small5 = "Active surveillance if there is no abnormal lymph node and the patient accepts regular US; FNA is the alternative.";
  const cutoff = cat === "3" ? 2.0 : cat === "4" ? 1.5 : 1.0;
  if (sizeCm === null) {
    return {
      fna: `FNA if > ${cutoff.toFixed(1)} cm`,
      followUp: cat === "5" ? `If \u2264 1.0 cm: ${small5}` : "",
    };
  }
  if (sizeCm > cutoff) return { fna: "FNA recommended", followUp: "" };
  if (cat === "5") return { fna: "Active surveillance or FNA", followUp: small5 };
  return { fna: "FNA not usually indicated at this size", followUp: "" };
}

// ── Feature description helpers (for report text generation) ──────────────

export function describeAcrFeatures(selections: AcrSelections): string {
  if (isAcrSpongiform(selections)) return ACR_FEATURES[0].options[ACR_SPONGIFORM].label;
  return ACR_FEATURES.flatMap((cat, i) =>
    (selections[i] ?? []).map((optIdx) => cat.options[optIdx].label),
  ).join(", ");
}

export function describeKtiradsFeatures(
  composition: KtiradsComposition | null,
  echogenicity: KtiradsEchogenicity | null,
  suspicious: KtiradsSuspiciousFeatures,
  entirelyCalcified: boolean,
): string {
  const parts: string[] = [];
  const isCystic = composition === "cystic" || composition === "comet_tail";
  if (entirelyCalcified && !isCystic) return "Entirely calcified nodule";
  const compMap: Record<string, string> = {
    solid: "Solid",
    predominantly_solid: "Predominantly solid",
    predominantly_cystic: "Predominantly cystic",
    comet_tail: "Partially cystic with intracystic echogenic foci and comet-tail artifact",
    cystic: "Pure cyst",
    spongiform: "Spongiform",
  };
  if (composition) parts.push(compMap[composition] ?? composition);
  const echoMap: Record<string, string> = {
    marked_hypo: "markedly hypoechoic",
    mild_hypo: "mildly hypoechoic",
    isoechoic: "isoechoic",
    hyperechoic: "hyperechoic",
  };
  // The form keeps answers to questions that no longer apply; leave them out.
  if (echogenicity && !isCystic) parts.push(echoMap[echogenicity] ?? echogenicity);
  if (isKtiradsBenignPattern(composition, echogenicity)) return parts.join(", ");
  if (suspicious.punctateEchogenicFoci) parts.push("punctate echogenic foci");
  if (suspicious.nonparallelOrientation) parts.push("nonparallel orientation");
  if (suspicious.irregularMargin) parts.push("irregular margin");
  return parts.join(", ");
}

export function describeEutiradsFeatures(
  composition: EutiradsComposition | null,
  hasHighRisk: boolean,
  someHypoechoicTissue = false,
): string {
  const compMap: Record<string, string> = {
    cystic: "Purely cystic",
    spongiform: "Spongiform",
    solid_iso_hyper: "Isoechoic/hyperechoic",
    mildly_hypo: someHypoechoicTissue ? "Isoechoic/hyperechoic with some hypoechoic tissue" : "Hypoechoic",
    markedly_hypo: "Markedly hypoechoic",
  };
  const parts: string[] = [];
  if (composition) parts.push(compMap[composition] ?? composition);
  if (hasHighRisk && composition !== "cystic" && composition !== "spongiform")
    parts.push("with high-suspicion feature(s)");
  return parts.join(", ");
}

// ── Risk color helpers ────────────────────────────────────────────────────

export function riskBg(category: string): string {
  if (/[12]/.test(category) && !/[345]/.test(category.replace(/TIRADS/g, "")))
    return "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800";
  if (/3/.test(category))
    return "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-800";
  if (/4/.test(category))
    return "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800";
  return "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800";
}

// Simple numeric extraction for color coding
export function categoryNumber(category: string): number {
  const m = category.match(/(\d)/);
  return m ? parseInt(m[1], 10) : 0;
}

// ── Extra-thyroidal extension in K-TIRADS ────────────────────────────────

/**
 * K-TIRADS 2021, footnote of the biopsy criteria table: with obvious extension to adjacent structures the
 * most suspicious nodule is biopsied whatever its size. EU-TIRADS 2017 (Recommendation R7) only asks for
 * the extension to be described in the report, so it gets no advice here.
 */
export const KTIRADS_EXTENSION_ADVICE =
  "If extension to adjacent structures (trachea, larynx, pharynx, recurrent laryngeal nerve or perithyroidal vessels) is obvious, consider biopsy of the most suspicious nodule regardless of size (K-TIRADS 2021).";

// ── Abnormal cervical lymph node ─────────────────────────────────────────

/**
 * With a suspicious lymph node both guidelines sample the most suspicious nodule even below its size
 * threshold: K-TIRADS 2021, footnote of Table 5; EU-TIRADS 2017, Recommendation R6 and the algorithm.
 * Which nodule that is stays the reader's judgement, so the advice is conditional on every nodule.
 */
export const LYMPH_NODE_ADVICE: Record<TiradsSystem, { nodule: string; node: string }> = {
  acr: { nodule: "", node: "Consider further evaluation." },
  ktirads: {
    nodule: "Abnormal lymph node: biopsy regardless of size if this is the most suspicious nodule (K-TIRADS 2021).",
    node: "Consider further evaluation. If metastasis is suspected, K-TIRADS 2021 recommends biopsy of the most suspicious nodule regardless of size.",
  },
  eutirads: {
    nodule: "Abnormal lymph node: FNA is also advised if this is the most suspicious nodule (EU-TIRADS 2017).",
    node: "If the node is suspicious and of thyroid origin, EU-TIRADS 2017 recommends FNA of the node and of the most suspicious thyroid nodule(s).",
  },
};

// ── Several nodules in ACR TI-RADS ───────────────────────────────────────

/** Tessler 2017: at most two nodules for FNA and four for follow-up, those with the highest point totals. */
export function acrNoduleLimitNotes(results: (AcrResult | null)[]): string[] {
  const fna = results.filter((r) => r?.fna === "FNA recommended").length;
  const followUp = results.filter((r) => r?.followUp === "Follow-up US recommended.").length;
  const notes: string[] = [];
  if (fna > 2)
    notes.push(`${fna} nodules meet the FNA criteria. ACR TI-RADS recommends FNA of no more than two, those with the highest point totals.`);
  if (followUp > 4)
    notes.push(`${followUp} nodules meet the follow-up criteria. ACR TI-RADS recommends follow-up of no more than four, those with the highest point totals.`);
  return notes;
}
