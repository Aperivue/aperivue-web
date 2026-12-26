// ---------------------------------------------------------------------------
// VI-RADS (2018): risk of muscle invasion by bladder cancer on MRI
// All logic runs client-side. Zero server calls.
// Reference: Panebianco V, et al. Multiparametric Magnetic Resonance Imaging
// for Bladder Cancer: Development of VI-RADS (Vesical Imaging-Reporting And
// Data System). Eur Urol. 2018;74(3):294-306.
//
// Each tumor gets a structural category on T2W (SC), a diffusion category (DW)
// and a contrast-enhancement category (CE), 1 to 5. The paper combines them
// twice: in the text of section 3.2.5 (p. 301) and in Figure 4 (p. 300).
//
// Precedence:
//  1. Earlier treatment other than diagnostic TURBT: VI-RADS does not apply.
//  2. A sequence that is missing or non-diagnostic: no score. The paper has no
//     rule for fewer than three sequences.
//  3. A tumor size that contradicts a category (1 is <1 cm, 2 is >1 cm): no score.
//  4. SCORES below. It holds the combinations that the text and the figure give,
//     or that one gives and the other does not contradict. Any other
//     combination has no score; it is never filled in by a guess.
// ---------------------------------------------------------------------------

export type ViradsSetting = "" | "untreated" | "after_turbt" | "treated";
/** "" is not selected yet. "unavailable" is a sequence not acquired or not diagnostic. */
export type SequenceCategory = "" | "1" | "2" | "3" | "4" | "5" | "unavailable";
type ViradsScore = 1 | 2 | 3 | 4 | 5;

export const VIRADS_SETTINGS: { value: Exclude<ViradsSetting, "">; label: string }[] = [
  { value: "untreated", label: "Untreated" },
  { value: "after_turbt", label: "After diagnostic TURBT only" },
  { value: "treated", label: "After other bladder cancer treatment" },
];

export interface CategoryOption {
  value: Exclude<SequenceCategory, "">;
  label: string;
  desc?: string;
}

const UNAVAILABLE: CategoryOption = { value: "unavailable", label: "Not available or non-diagnostic" };

export const T2W_CATEGORIES: CategoryOption[] = [
  { value: "1", label: "1", desc: "Muscle line intact, tumor <1 cm" },
  { value: "2", label: "2", desc: "Muscle line intact, tumor >1 cm with a stalk or a high-signal thickened inner layer" },
  { value: "3", label: "3", desc: "No stalk or high-signal thickened inner layer, muscle line not clearly disrupted" },
  { value: "4", label: "4", desc: "Muscle line interrupted by tumor" },
  { value: "5", label: "5", desc: "Tumor extends into extravesical fat" },
  UNAVAILABLE,
];

export const DWI_CATEGORIES: CategoryOption[] = [
  { value: "1", label: "1", desc: "Muscle signal continuous, tumor <1 cm" },
  { value: "2", label: "2", desc: "Muscle signal continuous, tumor >1 cm with a low-signal stalk or a thickened inner layer" },
  { value: "3", label: "3", desc: "No category 2 findings, muscle not clearly disrupted" },
  { value: "4", label: "4", desc: "High-DWI, low-ADC tumor extends focally into muscle" },
  { value: "5", label: "5", desc: "High-DWI, low-ADC tumor extends through the wall into extravesical fat" },
  UNAVAILABLE,
];

export const DCE_CATEGORIES: CategoryOption[] = [
  { value: "1", label: "1", desc: "No early muscle enhancement, tumor as in T2W 1" },
  { value: "2", label: "2", desc: "No early muscle enhancement, early enhancement of the inner layer" },
  { value: "3", label: "3", desc: "No category 2 findings, muscle not clearly disrupted" },
  { value: "4", label: "4", desc: "Early tumor enhancement extends focally into muscle" },
  { value: "5", label: "5", desc: "Early tumor enhancement extends through the wall into extravesical fat" },
  UNAVAILABLE,
];

export interface ViradsInput {
  setting: ViradsSetting;
  t2w: SequenceCategory;
  dwi: SequenceCategory;
  dce: SequenceCategory;
  /** Largest diameter in mm. Optional; used only to check categories 1 and 2. */
  sizeMm: number | null;
  /** The tumor lies in a bladder diverticulum, which has no muscularis propria. */
  diverticulum: boolean;
}

export interface ViradsResult {
  /** null when the answers are complete but VI-RADS gives no score for them. */
  score: ViradsScore | null;
  category: `VI-RADS ${ViradsScore}` | "No VI-RADS score";
  /** Likelihood of muscle invasion. Empty without a score. */
  risk: string;
  /** Why this score, or why there is none. */
  rationale: string;
  notes: string[];
}

export const VIRADS_RISK: Record<ViradsScore, string> = {
  1: "Muscle invasion is highly unlikely.",
  2: "Muscle invasion is unlikely.",
  3: "The presence of muscle invasion is equivocal.",
  4: "Muscle invasion is likely.",
  5: "Invasion of muscle and beyond the bladder is very likely.",
};

/** Score by T2W category, then by the DWI and DCE categories in rising order, which are interchangeable. */
const SCORES: Record<string, Record<string, ViradsScore>> = {
  "1": { "11": 1 },
  "2": { "22": 2 },
  "3": { "22": 2, "23": 3, "33": 3, "24": 4, "34": 4, "44": 4 },
  "4": { "34": 4, "44": 4, "45": 5, "55": 5 },
  "5": { "24": 4, "34": 4, "44": 4, "45": 5, "55": 5 },
};

export function scoreVirads(input: ViradsInput): ViradsResult | null {
  const { setting, t2w, dwi, dce, sizeMm } = input;
  if (setting === "treated")
    return noScore("VI-RADS applies to untreated tumors and to tumors after diagnostic TURBT only.");
  if (setting === "") return null;

  const sequences = [["T2W", t2w], ["DWI", dwi], ["DCE", dce]] as const;
  const missing = sequences.filter(([, c]) => c === "unavailable").map(([name]) => name);
  if (missing.length > 0)
    return noScore(`${missing.join(" and ")} not available or non-diagnostic. VI-RADS 2018 needs T2W, DWI and DCE.`);
  if (t2w === "" || dwi === "" || dce === "") return null;

  // The paper leaves exactly 1 cm undefined, so 10 mm contradicts neither category.
  const has = (category: SequenceCategory) => sequences.some(([, c]) => c === category);
  if (sizeMm !== null && sizeMm > 10 && has("1"))
    return noScore("Category 1 is for a tumor smaller than 1 cm. Check the size and the categories.");
  if (sizeMm !== null && sizeMm < 10 && has("2"))
    return noScore("Category 2 is for a tumor larger than 1 cm. Check the size and the categories.");

  const combination = `T2W ${t2w}, DWI ${dwi}, DCE ${dce}`;
  const score = SCORES[t2w][[dwi, dce].sort().join("")];
  if (!score) return noScore(`VI-RADS 2018 does not clearly define a score for ${combination}. Check the categories.`);

  const notes: string[] = [];
  if (Math.abs(Number(dwi) - Number(dce)) >= 2)
    notes.push("DWI and DCE differ by two categories. Check the image quality of both.");
  if (setting === "after_turbt")
    notes.push("Reactive change after TURBT can cause overestimation of stage. MRI is best done at least 2 weeks after TURBT.");
  if (input.diverticulum)
    notes.push("A bladder diverticulum has no muscularis propria, so VI-RADS may not reflect the depth of invasion.");
  return { score, category: `VI-RADS ${score}`, risk: VIRADS_RISK[score], rationale: `${combination}.`, notes };
}

function noScore(rationale: string): ViradsResult {
  return { score: null, category: "No VI-RADS score", risk: "", rationale, notes: [] };
}
