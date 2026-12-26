// ---------------------------------------------------------------------------
// LI-RADS CT/MRI treatment response assessment (TRA) v2024 engine
//   • Nonradiation algorithm: ablation, embolization, surgical margin
//   • Radiation algorithm: SBRT, TARE
// All logic runs client-side. Zero server calls.
//
// References (page numbers are those printed on the documents):
//   ACR LI-RADS CT/MRI Nonradiation TRA v2024 Core (July 2024)
//   ACR LI-RADS CT/MRI Radiation TRA v2024 Core (July 2024)
//
// The wording below is Aperivue's own. Incomplete input returns null.
// ---------------------------------------------------------------------------

export type TraAlgorithm = "nonradiation" | "radiation";

export type TraTreatment =
  | ""
  | "rfa"
  | "mwa"
  | "cryoablation"
  | "pea"
  | "tae"
  | "ctace"
  | "deb_tace"
  | "nonradiation_other"
  | "resection"
  | "sbrt"
  | "tare"
  | "radiation_other";

/** In the order of the buttons, so that the number keys reach the common treatments. `label` is the report wording. */
export const TRA_TREATMENTS: { value: Exclude<TraTreatment, "">; short: string; label: string; algorithm: TraAlgorithm }[] = [
  { value: "rfa", short: "RFA", label: "Radiofrequency ablation (RFA)", algorithm: "nonradiation" },
  { value: "mwa", short: "MWA", label: "Microwave ablation (MWA)", algorithm: "nonradiation" },
  { value: "ctace", short: "cTACE", label: "Conventional TACE (cTACE)", algorithm: "nonradiation" },
  { value: "deb_tace", short: "DEB-TACE", label: "Drug-eluting bead TACE (DEB-TACE)", algorithm: "nonradiation" },
  { value: "tare", short: "TARE", label: "Transarterial radioembolization (TARE)", algorithm: "radiation" },
  { value: "sbrt", short: "SBRT", label: "Stereotactic body radiotherapy (SBRT)", algorithm: "radiation" },
  { value: "resection", short: "Resection margin", label: "Resection (surgical margin)", algorithm: "nonradiation" },
  { value: "cryoablation", short: "Cryoablation", label: "Cryoablation", algorithm: "nonradiation" },
  { value: "pea", short: "PEA", label: "Percutaneous ethanol ablation (PEA)", algorithm: "nonradiation" },
  { value: "tae", short: "TAE", label: "Transarterial embolization (TAE)", algorithm: "nonradiation" },
  { value: "nonradiation_other", short: "Other nonradiation", label: "Other nonradiation-based treatment", algorithm: "nonradiation" },
  { value: "radiation_other", short: "Other radiation", label: "Other radiation-based treatment", algorithm: "radiation" },
];

export function traAlgorithm(treatment: TraTreatment): TraAlgorithm | null {
  return TRA_TREATMENTS.find((t) => t.value === treatment)?.algorithm ?? null;
}

// Situations in which the TRA algorithms must not be used (p. 2 of both Cores).
export type TraExclusion = "" | "not_high_risk" | "not_multiphase" | "outside_zone" | "systemic_only";

/** The reasons that concern the patient or the exam rather than one lesion. */
export type TraExamExclusion = "not_high_risk" | "not_multiphase";
export const isExamExclusion = (e: TraExclusion): e is TraExamExclusion => e === "not_high_risk" || e === "not_multiphase";

export const TRA_EXCLUSIONS: { value: Exclude<TraExclusion, "">; label: string; reason: string }[] = [
  {
    value: "not_high_risk",
    label: "Patient not at high risk for HCC",
    reason: "The algorithms apply only to patients at high risk for HCC: cirrhosis, chronic hepatitis B, or current or prior HCC.",
  },
  {
    value: "not_multiphase",
    label: "Noncontrast or single-phase CT/MRI",
    reason: "Treatment response needs a multiphase contrast-enhanced CT or MRI.",
  },
  {
    value: "outside_zone",
    label: "New or untreated lesion, or away from the surgical margin",
    reason: "Use the CT/MRI diagnostic algorithm for this observation.",
  },
  {
    value: "systemic_only",
    label: "Systemic therapy alone",
    reason: "The algorithms cover locoregional treatment and the surgical margin, not systemic therapy alone.",
  },
];

export type TraModality = "" | "ct" | "mri_eca" | "mri_hba";

export const TRA_MODALITIES: { value: Exclude<TraModality, "">; label: string }[] = [
  { value: "ct", label: "CT" },
  { value: "mri_eca", label: "MRI, extracellular agent" },
  { value: "mri_hba", label: "MRI, hepatobiliary agent" },
];

export type MasslikeEnhancement = "" | "not_assessable" | "none" | "uncertain" | "present";

export const MASSLIKE_OPTIONS: { value: Exclude<MasslikeEnhancement, "">; label: string; desc: string }[] = [
  { value: "none", label: "Absent", desc: "Includes a lesion that disappeared, a smooth perilesional rim, or perfusional change only." },
  { value: "uncertain", label: "Uncertain", desc: "Unsure whether it is there, or whether its shape is masslike." },
  { value: "present", label: "Present", desc: "Space-occupying enhancement of any degree in any phase: nodular, irregular peripheral, or thick rim." },
  { value: "not_assessable", label: "Cannot be assessed", desc: "Artifact, missing phase, failed injection, or gross arterial mistiming. Not for unusual imaging features alone." },
];

// Change of the masslike enhancement over time after radiation-based treatment.
export type EnhancementChange = "" | "decreased" | "stable" | "increased" | "new" | "uncertain";

export const CHANGE_OPTIONS: { value: Exclude<EnhancementChange, "">; label: string }[] = [
  { value: "decreased", label: "Decreased" },
  { value: "stable", label: "Stable" },
  { value: "increased", label: "Increased" },
  { value: "new", label: "New" },
  { value: "uncertain", label: "Unsure" },
];

// "new_or_increased" is asked only after radiation, where an unchanged feature does not count.
export type AncillaryState = "" | "absent" | "present" | "new_or_increased";

export interface TraInput {
  treatment: TraTreatment;
  exclusion: TraExclusion;
  combinedSystemic: boolean;
  modality: TraModality;
  enhancement: MasslikeEnhancement;
  change: EnhancementChange; // radiation algorithm only
  diffusionRestriction: AncillaryState;
  t2Hyperintensity: AncillaryState;
  /** The upgrade by ancillary features is optional, so the reader has to ask for it. */
  applyUpgrade: boolean;
}

export type TraCategory =
  | "LR-TR Nonevaluable"
  | "LR-TR Nonviable"
  | "LR-TR Equivocal"
  | "LR-TR Nonprogressing"
  | "LR-TR Viable";

export interface TraCategorized {
  kind: "category";
  category: TraCategory;
  algorithm: TraAlgorithm;
  rationale: string;
  management: string;
  /** Ancillary features allow an upgrade to LR-TR Viable that has not been applied. */
  upgradeAvailable: boolean;
  upgraded: boolean;
  /** The size of the masslike enhancing component belongs in the report. */
  reportSize: boolean;
  note?: string;
}

export interface TraNotApplicable {
  kind: "not_applicable";
  reason: string;
}

export type TraResult = TraCategorized | TraNotApplicable;

const MANAGEMENT: Record<TraCategory, string> = {
  "LR-TR Nonevaluable": "Repeat multiphase CT or MRI within 3 months, with the same or another modality.",
  "LR-TR Nonviable": "Continue monitoring in about 3 months.",
  "LR-TR Equivocal":
    "Continue monitoring in about 3 months. Multidisciplinary discussion if the case is unusual or complex.",
  "LR-TR Nonprogressing":
    "Continue monitoring in about 3 months. Multidisciplinary discussion if the case is unusual or complex.",
  "LR-TR Viable": "Multidisciplinary discussion to agree on management, which often includes retreatment.",
};

const SYSTEMIC_NOTE = "Combined with systemic therapy: apply the treatment response algorithm with caution.";

/**
 * Whether ancillary features matter for this lesion: an area of uncertain enhancement after nonradiation
 * treatment, or of stable or decreased enhancement after radiation (p. 7 of both Cores). MRI only, so the
 * modality has to be chosen first.
 */
export function traAncillaryApplies(
  { modality, treatment, enhancement, change }: Pick<TraInput, "modality" | "treatment" | "enhancement" | "change">,
): boolean {
  if (modality !== "mri_eca" && modality !== "mri_hba") return false;
  const algorithm = traAlgorithm(treatment);
  if (algorithm === "nonradiation") return enhancement === "uncertain";
  return algorithm === "radiation" && enhancement === "present" && (change === "stable" || change === "decreased");
}

/** Whether the optional upgrade is open. After radiation the feature has to be new or increased. */
export function traUpgradeEligible(input: TraInput): boolean {
  const counts = (f: AncillaryState) =>
    f === "new_or_increased" || (f === "present" && traAlgorithm(input.treatment) === "nonradiation");
  return traAncillaryApplies(input) && (counts(input.diffusionRestriction) || counts(input.t2Hyperintensity));
}

export function scoreTra(input: TraInput): TraResult | null {
  const { treatment, exclusion, combinedSystemic, enhancement, change, applyUpgrade } = input;

  // 1. Not covered by the algorithms, whatever else is entered.
  const excluded = TRA_EXCLUSIONS.find((e) => e.value === exclusion);
  if (excluded) return { kind: "not_applicable", reason: excluded.reason };

  const algorithm = traAlgorithm(treatment);
  if (!algorithm || enhancement === "") return null;

  const eligible = traUpgradeEligible(input);
  const make = (category: TraCategory, rationale: string): TraCategorized => {
    const upgraded = eligible && applyUpgrade;
    const final = upgraded ? "LR-TR Viable" : category;
    return {
      kind: "category",
      category: final,
      algorithm,
      rationale: upgraded
        ? `${rationale} Upgraded from ${category} to LR-TR Viable by ancillary features (optional).`
        : rationale,
      management: MANAGEMENT[final],
      upgradeAvailable: eligible && !applyUpgrade,
      upgraded,
      reportSize: final !== "LR-TR Nonevaluable" && final !== "LR-TR Nonviable",
      note: combinedSystemic ? SYSTEMIC_NOTE : undefined,
    };
  };

  // 2. Decision tree shared by both algorithms.
  if (enhancement === "not_assessable") {
    return make("LR-TR Nonevaluable", "Masslike enhancement cannot be assessed because of image degradation or omission.");
  }
  if (enhancement === "none") {
    return make("LR-TR Nonviable", "No masslike enhancement.");
  }

  // 3. Nonradiation: any masslike enhancement is viable; uncertainty is equivocal.
  if (algorithm === "nonradiation") {
    return enhancement === "uncertain"
      ? make("LR-TR Equivocal", "Uncertain masslike enhancement after nonradiation-based treatment or resection.")
      : make("LR-TR Viable", "Masslike enhancement after nonradiation-based treatment or resection.");
  }

  // 4. Radiation: there is no equivocal category. The tiebreaking rule sends any doubt to Nonprogressing.
  if (enhancement === "uncertain") {
    return make("LR-TR Nonprogressing", "Uncertain masslike enhancement after radiation-based treatment (tiebreaking rule).");
  }
  switch (change) {
    case "new":
      return make("LR-TR Viable", "New masslike enhancement after radiation-based treatment.");
    case "increased":
      return make("LR-TR Viable", "Masslike enhancement that increased in size after radiation-based treatment.");
    case "stable":
      return make("LR-TR Nonprogressing", "Masslike enhancement that is stable in size after radiation-based treatment.");
    case "decreased":
      return make("LR-TR Nonprogressing", "Masslike enhancement that decreased in size after radiation-based treatment.");
    case "uncertain":
      return make(
        "LR-TR Nonprogressing",
        "Masslike enhancement with uncertain change after radiation-based treatment (tiebreaking rule).",
      );
    default:
      return null;
  }
}
