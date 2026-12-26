// ---------------------------------------------------------------------------
// LI-RADS US Surveillance v2024 engine
// US category (US-1 to US-3), visualization score (VIS-A to VIS-C), and the
// recommendation that follows from both, with AFP when it is known.
// All logic runs client-side. Zero server calls.
//
// Reference (page numbers are those printed on the document):
//   ACR LI-RADS US Surveillance v2024 Core (April 2024)
//
// The wording below is Aperivue's own. The category and the score apply to the
// whole exam. Incomplete input returns null.
// ---------------------------------------------------------------------------

export type UsPopulation = "" | "high_risk" | "not_high_risk";

export const US_POPULATIONS: { value: Exclude<UsPopulation, "">; label: string }[] = [
  { value: "high_risk", label: "At high risk for HCC" },
  { value: "not_high_risk", label: "Not at high risk" },
];

// The most suspicious observation of the exam.
export type UsObservation = "" | "none" | "benign_only" | "not_benign" | "distortion";

export const US_OBSERVATIONS: { value: Exclude<UsObservation, "">; label: string; desc: string }[] = [
  { value: "none", label: "None", desc: "No observation." },
  { value: "benign_only", label: "Definitely benign only", desc: "Simple cyst, focal fat sparing at the gallbladder fossa, or a hemangioma confirmed before." },
  { value: "not_benign", label: "Not definitely benign", desc: "Solid nodule of any echogenicity. If unsure, choose this. If there are several, enter the largest one; if all are < 10 mm, enter the newest one." },
  { value: "distortion", label: "Parenchymal distortion", desc: "Area ≥ 10 mm that is ill-defined and heterogeneous, casts refractive edge shadows, or loses normal architecture." },
];

export type UsFollowUp = "" | "first" | "one_stable" | "two_stable";

// US-2 follow-up. Two stable follow-up exams return the patient to US-1.
export const US_FOLLOW_UPS: { value: Exclude<UsFollowUp, "">; label: string }[] = [
  { value: "first", label: "First detected on this exam" },
  { value: "one_stable", label: "First follow-up, still < 10 mm" },
  { value: "two_stable", label: "Second consecutive follow-up, still < 10 mm" },
];

export type UsVisScore = "" | "A" | "B" | "C";

export const US_VIS_SCORES: { value: Exclude<UsVisScore, "">; label: string; desc: string }[] = [
  { value: "A", label: "VIS-A", desc: "No or minimal limitation. Nearly the whole liver is seen." },
  { value: "B", label: "VIS-B", desc: "Moderate limitation. Observations < 10 mm may be hidden." },
  { value: "C", label: "VIS-C", desc: "Severe limitation, such as > 50% of a lobe or of the diaphragm not seen. Sensitivity is clearly lower." },
];

// Whether a repeat exam is likely to be VIS-C again (pp. 1-2).
export type UsVisCContext = "" | "no_risk_factor" | "risk_factor" | "repeat_vis_c";

export const US_VIS_C_CONTEXTS: { value: Exclude<UsVisCContext, "">; label: string; desc: string }[] = [
  { value: "no_risk_factor", label: "First VIS-C, no risk factor", desc: "" },
  { value: "risk_factor", label: "First VIS-C with a risk factor", desc: "MASH or alcohol-related cirrhosis, Child-Pugh B or C, or BMI ≥ 35 kg/m²." },
  { value: "repeat_vis_c", label: "VIS-C again on repeat US", desc: "" },
];

export type UsAfp = "" | "negative" | "positive";

export const US_AFP_OPTIONS: { value: Exclude<UsAfp, "">; label: string }[] = [
  { value: "negative", label: "Not positive" },
  { value: "positive", label: "Positive" },
];

export const US_AFP_DEFINITION = "Positive: ≥ 20 ng/mL, at least doubled, or rising on two consecutive tests.";

export type AfpValue = { sign: "" | "<" | "≤" | ">" | "≥"; ngMl: number; text: string };

/** Reads one AFP value in ng/mL, such as "4.2", "1,200" or "<2.0". Null for anything else, another unit included. */
export function parseAfp(input: string): AfpValue | null {
  const m = /^(<=|>=|[<>≤≥])?\s*(\d+(?:\.\d+)?|\d{1,3}(?:,\d{3})+(?:\.\d+)?)\s*(?:ng\/ml)?$/i.exec(input.trim());
  if (!m) return null;
  const sign = ((m[1] ?? "").replace("<=", "≤").replace(">=", "≥")) as AfpValue["sign"];
  return { sign, ngMl: Number(m[2].replace(/,/g, "")), text: `${sign && `${sign} `}${m[2]} ng/mL` };
}

/** A value of 20 ng/mL or more is positive by definition (p. 13). A lower one may still be, by its rise, so the reader decides. */
export function resolveAfp(choice: UsAfp, value: AfpValue | null): UsAfp {
  const reaches20 = value !== null && !["<", "≤"].includes(value.sign) && value.ngMl >= 20;
  return reaches20 ? "positive" : choice;
}

export interface UsSurveillanceInput {
  population: UsPopulation;
  observation: UsObservation;
  sizeMm: number | null; // largest diameter of the observation
  newThrombus: boolean; // new thrombus in a portal or hepatic vein
  followUp: UsFollowUp; // observation < 10 mm only
  vis: UsVisScore;
  visCContext: UsVisCContext; // VIS-C only
  afp: UsAfp; // "" = not known; optional in the radiology report
}

export type UsCategory = "US-1" | "US-2" | "US-3";

export interface UsCategorized {
  kind: "category";
  category: UsCategory;
  level: string;
  rationale: string;
  vis: Exclude<UsVisScore, ""> | null;
  /** Null while the visualization score that decides it is missing. */
  management: string | null;
}

export type UsSurveillanceResult = UsCategorized | { kind: "not_applicable"; reason: string };

const LEVEL: Record<UsCategory, string> = { "US-1": "Negative", "US-2": "Subthreshold", "US-3": "Positive" };

function categorize(input: UsSurveillanceInput): { category: UsCategory; rationale: string } | null {
  const { observation, sizeMm, newThrombus, followUp } = input;

  // A new thrombus is US-3 on its own, even when no observation has been entered.
  if (newThrombus) {
    return { category: "US-3", rationale: "New thrombus in a portal or hepatic vein." };
  }
  if (observation === "none") return { category: "US-1", rationale: "No observation." };
  if (observation === "benign_only") return { category: "US-1", rationale: "Only definitely benign observations." };

  const size = sizeMm !== null && sizeMm > 0 ? sizeMm : null;
  // Distortion is ≥ 10 mm by definition (p. 16), so its size is needed only when it is smaller than that.
  if (observation === "distortion" && (size === null || size >= 10)) {
    return { category: "US-3", rationale: "Area of parenchymal distortion." };
  }
  if (observation === "" || size === null) return null;
  if (size >= 10) return { category: "US-3", rationale: "Observation ≥ 10 mm, not definitely benign." };
  if (followUp === "two_stable") {
    return { category: "US-1", rationale: "Observation still < 10 mm on two consecutive follow-up exams, recategorized from US-2." };
  }
  return { category: "US-2", rationale: "Observation < 10 mm, not definitely benign." };
}

// Order of the management chart (p. 1): US-3, then positive AFP, then VIS-C, then US-2, then US-1.
function manage(category: UsCategory, input: UsSurveillanceInput): string | null {
  if (category === "US-3") return "Diagnostic multiphase contrast-enhanced CT or MRI, or CEUS.";
  if (input.afp === "positive") {
    return "Diagnostic multiphase CT or MRI because of positive AFP. CEUS is unlikely to help without a US-3 finding.";
  }
  if (input.vis === "") return null;
  if (input.vis === "C") {
    switch (input.visCContext) {
      case "no_risk_factor":
        return "Repeat US within 3 months. If it is VIS-C again, consider another surveillance modality, such as abbreviated MRI or multiphase CT.";
      case "risk_factor":
        return "Consider another surveillance modality now, such as abbreviated MRI or multiphase CT, because a repeat US is likely to be VIS-C again.";
      case "repeat_vis_c":
        return "Consider another surveillance modality, such as abbreviated MRI or multiphase CT.";
      default:
        return "Repeat US within 3 months, or consider another surveillance modality, such as abbreviated MRI or multiphase CT.";
    }
  }
  if (category === "US-2") {
    return input.followUp === "one_stable"
      ? "Repeat US once more in 3 to 6 months. If the observation is still < 10 mm or no longer seen, return to US every 6 months."
      : "Repeat US in 3 to 6 months, up to two times. If the observation stays < 10 mm or is no longer seen, return to US every 6 months.";
  }
  return "Repeat US in 6 months.";
}

export function scoreUsSurveillance(input: UsSurveillanceInput): UsSurveillanceResult | null {
  if (input.population === "not_high_risk") {
    return { kind: "not_applicable", reason: "LI-RADS US Surveillance applies only to patients at high risk for HCC." };
  }
  // The follow-up is asked for a nodule only. An answer left over from one must not decide about distortion.
  const current: UsSurveillanceInput = input.observation === "not_benign" ? input : { ...input, followUp: "" };
  const result = categorize(current);
  if (!result) return null;
  return {
    kind: "category",
    ...result,
    level: LEVEL[result.category],
    vis: input.vis || null,
    management: manage(result.category, current),
  };
}
