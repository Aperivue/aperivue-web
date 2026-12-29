// ---------------------------------------------------------------------------
// PI-RADS v2.1 scoring engine (prostate multiparametric MRI)
// All logic runs client-side. Zero server calls.
// Reference: Turkbey B, et al. Prostate Imaging Reporting and Data System
// Version 2.1: 2019 Update of PI-RADS Version 2. Eur Urol. 2019;76(3):340-351.
//
// Assessment is per lesion and zone-dependent:
//  - Peripheral zone (PZ): DWI is the dominant sequence. DCE is used only to
//    resolve a DWI score of 3 (positive -> 4, negative -> 3).
//  - Transition zone (TZ): T2W is the dominant sequence. DWI upgrades a T2W
//    score of 2 (DWI >= 4 -> PI-RADS 3) and resolves a T2W score of 3
//    (DWI 5 -> 4, otherwise -> 3).
//  - Without adequate DWI (score X, v2.1 p. 16): T2W sets the category in both
//    zones and DCE resolves a T2W score of 3 (positive -> 4, negative -> 3).
//    Without DWI and DCE there is no category, only staging for EPE.
// ---------------------------------------------------------------------------

export type PiradsCategory = "PI-RADS 1" | "PI-RADS 2" | "PI-RADS 3" | "PI-RADS 4" | "PI-RADS 5";

export type ProstateZone = "" | "pz" | "tz";

// "" = not yet selected (incomplete). "unavailable" = DCE not performed or
// non-diagnostic; per PI-RADS v2.1 the DWI category is then final (DWI 3 -> 3).
export type DceResult = "" | "negative" | "positive" | "unavailable";

// ── Zone / location ────────────────────────────────────────────────────────

export const PROSTATE_ZONES: { value: ProstateZone; label: string; desc: string }[] = [
  { value: "pz", label: "Peripheral zone (PZ)", desc: "DWI is the dominant sequence." },
  { value: "tz", label: "Transition zone (TZ)", desc: "T2W is the dominant sequence." },
];

export type ProstateSide = "" | "right" | "left" | "bilateral" | "midline";
export const PROSTATE_SIDES: { value: ProstateSide; label: string }[] = [
  { value: "", label: "Not specified" },
  { value: "right", label: "Right" },
  { value: "left", label: "Left" },
  { value: "bilateral", label: "Bilateral" },
  { value: "midline", label: "Midline" },
];

export type ProstateLevel = "" | "base" | "mid" | "apex";
export const PROSTATE_LEVELS: { value: ProstateLevel; label: string }[] = [
  { value: "", label: "Not specified" },
  { value: "base", label: "Base" },
  { value: "mid", label: "Mid gland" },
  { value: "apex", label: "Apex" },
];

// ── Per-sequence score option lists (1–5) ──────────────────────────────────

export const T2W_PZ_SCORES: { value: number; label: string }[] = [
  { value: 1, label: "1 — Uniform hyperintense (normal)" },
  { value: 2, label: "2 — Linear/wedge hypointense or diffuse mild hypointensity" },
  { value: 3, label: "3 — Heterogeneous or non-circumscribed, rounded, moderate hypointensity" },
  { value: 4, label: "4 — Circumscribed hypointense <1.5 cm, confined to prostate" },
  { value: 5, label: "5 — Same as 4 but ≥1.5 cm or definite extraprostatic extension" },
];

export const T2W_TZ_SCORES: { value: number; label: string }[] = [
  { value: 1, label: "1 — Normal TZ (rare) or round, completely encapsulated nodule" },
  { value: 2, label: "2 — Mostly encapsulated nodule, homogeneous circumscribed nodule without capsule, or homogeneous mildly hypointense area between nodules" },
  { value: 3, label: "3 — Heterogeneous signal, obscured margins" },
  { value: 4, label: "4 — Lenticular/non-circumscribed hypointense <1.5 cm" },
  { value: 5, label: "5 — Same as 4 but ≥1.5 cm or definite extraprostatic extension" },
];

export const DWI_SCORES: { value: number; label: string }[] = [
  { value: 1, label: "1 — No abnormality on ADC and high-b DWI" },
  { value: 2, label: "2 — Linear/wedge-shaped hypointensity on ADC and/or hyperintensity on high-b DWI" },
  { value: 3, label: "3 — Focal ADC low and/or high-b hyperintensity; may be marked on one, not both" },
  { value: 4, label: "4 — Focal marked ADC low and marked high-b, <1.5 cm" },
  { value: 5, label: "5 — Same as 4 but ≥1.5 cm or definite extraprostatic extension" },
];

/** Score of a sequence that was inadequate or not performed (v2.1 p. 15). */
export const DWI_X = { value: "X", label: "X", desc: "Inadequate or absent" } as const;

export const DCE_OPTIONS: { value: Exclude<DceResult, "">; label: string; desc: string }[] = [
  { value: "negative", label: "DCE negative", desc: "No early/contemporaneous focal enhancement, or enhancement not corresponding to a T2W/DWI finding." },
  { value: "positive", label: "DCE positive", desc: "Focal enhancement earlier than or contemporaneous with adjacent normal prostate, corresponding to a T2W/DWI finding." },
  { value: "unavailable", label: "DCE unavailable / inadequate", desc: "DCE not performed or non-diagnostic. The DWI category is final (a DWI 3 stays PI-RADS 3)." },
];

// ── Engine input / result ──────────────────────────────────────────────────

export interface PiradsInput {
  zone: ProstateZone;
  t2w: number | null; // 1–5
  dwi: number | "X" | null; // 1–5, X = inadequate or absent
  dce: DceResult;     // PZ with DWI 3, and every lesion with DWI X
}

export interface PiradsResult {
  category: PiradsCategory;
  score: number; // 1–5
  risk: string;
  rationale: string;
  clinicalNote: string;
}

const RISK: Record<number, string> = {
  1: "Clinically significant cancer is highly unlikely.",
  2: "Clinically significant cancer is unlikely.",
  3: "The presence of clinically significant cancer is equivocal (intermediate).",
  4: "Clinically significant cancer is likely.",
  5: "Clinically significant cancer is highly likely.",
};

// PI-RADS v2.1 itself does not prescribe management; biopsy decisions are
// clinical. These are framed as clinical notes, not directives.
const CLINICAL_NOTE: Record<number, string> = {
  1: "PI-RADS is a risk category; manage per clinical risk factors and local protocol.",
  2: "PI-RADS is a risk category; manage per clinical risk factors and local protocol.",
  3: "Equivocal; correlate with PSA density and clinical risk factors per local protocol.",
  4: "Correlate with PSA density and clinical risk factors; targeted biopsy may be considered per local protocol.",
  5: "Correlate with PSA density and clinical risk factors; targeted biopsy may be considered per local protocol.",
};

// ── Main scoring function ──────────────────────────────────────────────────

export function scorePirads(input: PiradsInput): PiradsResult | null {
  const { zone, t2w, dwi, dce } = input;
  if (zone === "") return null;
  if (dwi === "X") return scoreWithoutDwi(zone, t2w, dce);

  if (zone === "pz") {
    // Peripheral zone — DWI is dominant.
    if (dwi === null) return null;
    if (dwi === 3) {
      if (dce === "") return null; // DCE must be selected to resolve DWI 3
      if (dce === "positive") return make(4, "PZ, DWI 3 with positive DCE → upgraded to PI-RADS 4.");
      // negative OR unavailable/inadequate → the DWI category is final (PI-RADS 3)
      const why = dce === "unavailable" ? "unavailable/inadequate DCE" : "negative DCE";
      return make(3, `PZ, DWI 3 with ${why} → PI-RADS 3 (DWI category is final).`);
    }
    return make(dwi, `PZ, DWI ${dwi} (dominant sequence) → PI-RADS ${dwi}.`);
  }

  // Transition zone — T2W is dominant. DWI upgrades T2W 2 and resolves T2W 3.
  if (t2w === null) return null;
  if (t2w === 1) return make(1, "TZ, T2W 1 (dominant sequence) → PI-RADS 1.");
  if (t2w === 4) return make(4, "TZ, T2W 4 (dominant sequence) → PI-RADS 4.");
  if (t2w === 5) return make(5, "TZ, T2W 5 (dominant sequence) → PI-RADS 5.");
  // T2W 2 and 3 both require DWI to finalize the category.
  if (dwi === null) return null;
  if (t2w === 2) {
    if (dwi >= 4) return make(3, "TZ, T2W 2 with DWI ≥4 → upgraded to PI-RADS 3.");
    return make(2, `TZ, T2W 2 with DWI ${dwi} → PI-RADS 2.`);
  }
  // t2w === 3
  if (dwi === 5) return make(4, "TZ, T2W 3 with DWI 5 → upgraded to PI-RADS 4.");
  return make(3, `TZ, T2W 3 with DWI ${dwi} → PI-RADS 3.`);
}

/** "Assessment Without Adequate DWI", v2.1 p. 16: one table for both zones. */
function scoreWithoutDwi(zone: "pz" | "tz", t2w: number | null, dce: DceResult): PiradsResult | null {
  // DCE is needed for every T2W score: without it the table does not apply.
  if (t2w === null || dce === "" || dce === "unavailable") return null;
  const score = t2w === 3 && dce === "positive" ? 4 : t2w;
  const resolved = t2w === 3 ? ` with ${dce} DCE` : "";
  return make(score, `${zone.toUpperCase()}, no adequate DWI: T2W ${t2w}${resolved} → PI-RADS ${score}.`);
}

/** Why a lesion with complete input has no category. */
export const PIRADS_STAGING_ONLY =
  "DWI and DCE are both inadequate or absent. PI-RADS v2.1 then gives no category and limits the assessment to staging for extraprostatic extension.";

export function isPiradsStagingOnly({ zone, dwi, dce }: PiradsInput): boolean {
  return zone !== "" && dwi === "X" && dce === "unavailable";
}

/**
 * In v2.1 a sequence score of 4 is for a lesion <1.5 cm, and 5 is "same as 4 but ≥1.5 cm in greatest
 * dimension or definite extraprostatic extension/invasive behavior". Compares the size and the
 * extension with the dominant sequence. A reminder only: the size may come from another sequence.
 */
export function piradsSizeWarning(
  { zone, t2w, dwi }: Pick<PiradsInput, "zone" | "t2w" | "dwi">, sizeMm: number | null, epe: boolean,
): string | undefined {
  const score = zone === "pz" ? (dwi === "X" ? t2w : dwi) : zone === "tz" ? t2w : null;
  if (score === 4 && (epe || (sizeMm !== null && sizeMm >= 15)))
    return "A score of 4 is for a lesion <1.5 cm without definite extraprostatic extension. Otherwise the score is 5. Check the size and the score.";
  if (score === 5 && !epe && sizeMm !== null && sizeMm < 15)
    return "A score of 5 needs a lesion ≥1.5 cm, or definite extraprostatic extension or invasive behavior. Check the size and the score.";
  return undefined;
}

function make(score: number, rationale: string): PiradsResult {
  return {
    category: `PI-RADS ${score}` as PiradsCategory,
    score,
    risk: RISK[score],
    rationale,
    clinicalNote: CLINICAL_NOTE[score],
  };
}

// ── Feature description (for report text) ──────────────────────────────────

export function describePiradsFeatures(input: PiradsInput): string {
  const parts: string[] = [];
  if (input.zone) parts.push(input.zone === "pz" ? "peripheral zone" : "transition zone");
  if (input.t2w !== null) parts.push(`T2W ${input.t2w}`);
  if (input.dwi !== null) parts.push(input.dwi === "X" ? "DWI inadequate or absent" : `DWI ${input.dwi}`);
  if (input.dce) parts.push(`DCE ${input.dce === "unavailable" ? "unavailable or inadequate" : input.dce}`);
  return parts.join(", ");
}

// ── Risk color helpers (reuse tirads/lungrads pattern) ─────────────────────

export function piradsRiskBg(score: number): string {
  switch (score) {
    case 1:
    case 2:
      return "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800";
    case 3:
      return "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-800";
    case 4:
      return "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800";
    case 5:
      return "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800";
    default:
      return "bg-gray-50 border-gray-200 dark:bg-gray-950/30 dark:border-gray-800";
  }
}
