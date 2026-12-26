// ---------------------------------------------------------------------------
// BI-RADS lexicon and assessment categories: mammography, ultrasound and MRI.
// All logic runs client-side. Zero server calls.
// Reference: ACR BI-RADS v2025 Manual, lexicon summary forms
//   Mammography pp. 173-176, Ultrasound pp. 488-492, MRI pp. 717-720.
// The radiologist picks the category; nothing here derives it from the descriptors.
// ---------------------------------------------------------------------------

export type BiRadsModality = "mammo" | "us" | "mri";

// ── Assessment categories ────────────────────────────────────────────────

/** Category 0 has two assessments, each with its own management. */
export type BiRadsCategory =
  | "0-imaging" | "0-prior" | "1" | "2" | "3" | "4A" | "4B" | "4C" | "5" | "6";

export interface BiRadsCategoryInfo {
  category: BiRadsCategory;
  label: string;         // "BI-RADS 0"
  button: string;        // short name on the category buttons
  level: string;         // "Negative"
  malignancyRisk: string;
  management: string;
}

type PerModality = Record<BiRadsModality, string>;
const all = (text: string): PerModality => ({ mammo: text, us: text, mri: text });

const ROUTINE_SCREENING: PerModality = {
  mammo: "Routine mammography screening.",
  us: "Routine screening.",
  mri: "Routine breast screening, including MRI if appropriate according to major guidelines.",
};
const FOLLOW_UP_12_MONTH = "Short-interval (6-month) follow-up or continued surveillance (12-month).";

const CATEGORIES: (Omit<BiRadsCategoryInfo, "level" | "management"> & { level: PerModality; management: PerModality })[] = [
  {
    category: "0-imaging",
    label: "BI-RADS 0",
    button: "0 (imaging)",
    level: all("Incomplete: Need Additional Imaging Evaluation"),
    malignancyRisk: "N/A",
    management: all("Recall for additional imaging."),
  },
  {
    category: "0-prior",
    label: "BI-RADS 0",
    button: "0 (priors)",
    level: {
      ...all("Incomplete: Need Prior Imaging for Comparison"),
      mammo: "Incomplete: Need Prior Mammograms for Comparison",
    },
    malignancyRisk: "N/A",
    management: all("Comparison to prior examination(s) needed."),
  },
  {
    category: "1",
    label: "BI-RADS 1",
    button: "1",
    level: all("Negative"),
    malignancyRisk: "Essentially 0%",
    management: ROUTINE_SCREENING,
  },
  {
    category: "2",
    label: "BI-RADS 2",
    button: "2",
    level: all("Benign"),
    malignancyRisk: "Essentially 0%",
    management: ROUTINE_SCREENING,
  },
  {
    category: "3",
    label: "BI-RADS 3",
    button: "3",
    level: all("Probably Benign"),
    malignancyRisk: ">0% but ≤2%",
    management: {
      mammo: "Short-interval (6-month) follow-up or continued surveillance mammography.",
      us: FOLLOW_UP_12_MONTH,
      mri: FOLLOW_UP_12_MONTH,
    },
  },
  {
    category: "4A",
    label: "BI-RADS 4A",
    button: "4A",
    level: all("Low Suspicion for Malignancy"),
    malignancyRisk: ">2% to ≤10%",
    management: all("Tissue diagnosis."),
  },
  {
    category: "4B",
    label: "BI-RADS 4B",
    button: "4B",
    level: all("Moderate Suspicion for Malignancy"),
    malignancyRisk: ">10% to ≤50%",
    management: all("Tissue diagnosis."),
  },
  {
    category: "4C",
    label: "BI-RADS 4C",
    button: "4C",
    level: all("High Suspicion for Malignancy"),
    malignancyRisk: ">50% to <95%",
    management: all("Tissue diagnosis."),
  },
  {
    category: "5",
    label: "BI-RADS 5",
    button: "5",
    level: all("Highly Suggestive of Malignancy"),
    malignancyRisk: "≥95%",
    management: all("Tissue diagnosis."),
  },
  {
    category: "6",
    label: "BI-RADS 6",
    button: "6",
    level: all("Known Biopsy-Proven Malignancy"),
    malignancyRisk: "N/A",
    management: all(
      "Clinical follow-up with surgeon and/or oncologist, and definitive local therapy (usually surgery) when clinically appropriate.",
    ),
  },
];

/** The categories as worded for one modality. */
export function getCategories(modality: BiRadsModality): BiRadsCategoryInfo[] {
  return CATEGORIES.map((c) => ({ ...c, level: c.level[modality], management: c.management[modality] }));
}

export function getCategoryInfo(category: BiRadsCategory, modality: BiRadsModality): BiRadsCategoryInfo {
  return getCategories(modality).find((c) => c.category === category)!;
}

export const CATEGORY_CONFLICT =
  "The category does not fit the finding type. An examination without a finding cannot be category 3, 4 or 5, and an abnormal finding such as a mass cannot be category 1. Correct one of them.";

/** Lymph nodes, ducts, skin lesions, implants and benign special cases are not here: they may be left as normal. */
const ABNORMAL_FINDINGS = [
  "mass", "calcifications", "architectural_distortion", "asymmetry", "associated_only", "non_mass", "nme",
];

/**
 * Categories 3 to 5 assess a finding, so they contradict "no finding". 0 and 6 can stand without a visible one.
 * Category 1 is negative, so it contradicts an abnormal finding.
 */
export function hasCategoryConflict(findingType: string, category: BiRadsCategory | ""): boolean {
  if (category === "1") return ABNORMAL_FINDINGS.includes(findingType);
  return findingType === "no_finding" && ["3", "4A", "4B", "4C", "5"].includes(category);
}

/** Distance from the nipple in cm: 0 or more, with or without the unit. Empty when the text is anything else. */
function readDistance(text: string): string {
  const value = text.replace(/\s*cm\s*$/i, "").trim();
  return /^(\d+\.?\d*|\.\d+)$/.test(value) ? value : "";
}

// ── Risk color helpers ────────────────────────────────────────────────────

export function biRadsRiskBg(category: BiRadsCategory): string {
  if (category === "0-imaging" || category === "0-prior")
    return "bg-gray-50 border-gray-200 dark:bg-gray-950/30 dark:border-gray-800";
  if (category === "1" || category === "2")
    return "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800";
  if (category === "3")
    return "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-800";
  if (category === "4A")
    return "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800";
  if (category === "4B" || category === "4C")
    return "bg-red-50 border-red-100 dark:bg-red-950/30 dark:border-red-800";
  if (category === "5")
    return "bg-red-100 border-red-300 dark:bg-red-900/40 dark:border-red-700";
  if (category === "6")
    return "bg-purple-50 border-purple-200 dark:bg-purple-950/30 dark:border-purple-800";
  return "bg-gray-50 border-gray-200 dark:bg-gray-950/30 dark:border-gray-800";
}

// ── Lexicon structure ────────────────────────────────────────────────────

export interface LexiconOption {
  value: string;
  label: string;
  /** Wording in the report when it is not the label in lower case. */
  report?: string;
  /** Second line on the tissue buttons. */
  desc?: string;
}

export interface LexiconField {
  /** Unique within the modality, so a value never carries over to a field that means something else. */
  key: string;
  label: string;
  options: LexiconOption[];
  /** "Select all that apply" on the ACR form. */
  multi?: true;
  /** Reading aid under the field. */
  hint?: string;
  /** Builds the report phrase from the chosen wording. */
  phrase?: (text: string) => string;
  /** Puts the value on its own report line, such as "Associated features". */
  line?: string;
  /** Choosing here clears this field: the form allows one or the other. */
  excludes?: string;
}

export interface LexiconFinding {
  value: string;
  label: string;
  desc?: string;
  /** Name of the finding in the report. */
  report: string;
  /** The descriptors already name the finding, so the report leaves the name out when one is chosen. */
  bare?: true;
  fields: LexiconField[];
}

const opt = (value: string, label: string, report?: string): LexiconOption => ({ value, label, report });

const ASSOCIATED = "Associated features";
const NORMAL_ABNORMAL = [opt("normal", "Normal"), opt("abnormal", "Abnormal")];

const MASS_SHAPES = [
  opt("oval", "Oval"),
  opt("lobulated", "Lobulated"),
  opt("round", "Round"),
  opt("irregular", "Irregular"),
];

const margin = (text: string) => `${text} margin`;
const distribution = (text: string) => `${text} distribution`;

// ── Breast tissue (one entry per study) ──────────────────────────────────

export const TISSUE_FIELDS: Record<BiRadsModality, LexiconField[]> = {
  mammo: [
    {
      key: "density",
      label: "Breast Density",
      options: [
        { value: "a", label: "Category A", desc: "Almost entirely fatty", report: "A (almost entirely fatty)" },
        {
          value: "b",
          label: "Category B",
          desc: "Scattered areas of fibroglandular density",
          report: "B (scattered areas of fibroglandular density)",
        },
        {
          value: "c",
          label: "Category C",
          desc: "Heterogeneously dense (may obscure small masses)",
          report: "C (heterogeneously dense, which may obscure small masses)",
        },
        {
          value: "d",
          label: "Category D",
          desc: "Extremely dense (lowers sensitivity of mammography)",
          report: "D (extremely dense, which lowers the sensitivity of mammography)",
        },
      ],
    },
  ],
  us: [
    {
      key: "tissuePattern",
      label: "Tissue Pattern",
      options: [
        {
          value: "homogeneous_fat",
          label: "Homogeneous — Fat",
          report: "homogeneous background echotexture, fat",
        },
        {
          value: "homogeneous_fibroglandular",
          label: "Homogeneous — Fibroglandular",
          report: "homogeneous background echotexture, fibroglandular",
        },
        { value: "heterogeneous", label: "Heterogeneous", report: "heterogeneous background echotexture" },
      ],
    },
    {
      key: "gtc",
      label: "Glandular Tissue Component",
      options: [
        { value: "minimal", label: "Minimal", desc: "<25% of fibroglandular tissue" },
        { value: "mild", label: "Mild", desc: "25–49% of fibroglandular tissue" },
        { value: "moderate", label: "Moderate", desc: "50–74% of fibroglandular tissue" },
        { value: "marked", label: "Marked", desc: "≥75% of fibroglandular tissue" },
      ],
    },
  ],
  mri: [
    {
      key: "fgt",
      label: "Amount of Fibroglandular Tissue (FGT)",
      options: [
        { value: "a", label: "Category A", desc: "Almost entirely fatty", report: "almost entirely fatty" },
        {
          value: "b",
          label: "Category B",
          desc: "Scattered fibroglandular tissue",
          report: "scattered fibroglandular tissue",
        },
        {
          value: "c",
          label: "Category C",
          desc: "Heterogeneous fibroglandular tissue",
          report: "heterogeneous fibroglandular tissue",
        },
        { value: "d", label: "Category D", desc: "Extreme fibroglandular tissue", report: "extreme fibroglandular tissue" },
      ],
    },
    {
      key: "bpe",
      label: "Background Parenchymal Enhancement (BPE)",
      options: [
        { value: "minimal", label: "Minimal", desc: "Includes no enhancement" },
        { value: "mild", label: "Mild" },
        { value: "moderate", label: "Moderate" },
        { value: "marked", label: "Marked" },
      ],
    },
    {
      key: "bpeSymmetry",
      label: "BPE Symmetry",
      options: [opt("symmetric", "Symmetric"), opt("asymmetric", "Asymmetric")],
    },
  ],
};

// ── Mammography findings ─────────────────────────────────────────────────

const MAMMO_ASSOCIATED: LexiconField = {
  key: "associated",
  label: ASSOCIATED,
  line: ASSOCIATED,
  multi: true,
  options: [
    opt("skin_retraction", "Skin retraction"),
    opt("nipple_retraction", "Nipple retraction"),
    opt("skin_thickening", "Skin thickening"),
    opt("trabecular_thickening", "Trabecular thickening"),
  ],
};

/** Moved out of the associated features in v2025. */
const SECONDARY_OPTIONS = [
  opt("axillary_adenopathy", "Axillary adenopathy"),
  opt("architectural_distortion", "Architectural distortion"),
  opt("calcifications", "Calcifications"),
];
const secondary = (options: LexiconOption[]): LexiconField => ({
  key: "secondary",
  label: "Secondary findings",
  line: "Secondary findings",
  multi: true,
  options,
});

const MAMMO_FINDINGS: LexiconFinding[] = [
  { value: "no_finding", label: "No finding (BI-RADS 1)", report: "No abnormality", fields: [] },
  {
    value: "mass",
    label: "Mass",
    report: "Mass",
    fields: [
      { key: "massShape", label: "Shape", options: MASS_SHAPES },
      {
        key: "massMargin",
        label: "Margin",
        options: [
          opt("circumscribed", "Circumscribed"),
          opt("obscured", "Obscured"),
          opt("indistinct", "Indistinct"),
          opt("spiculated", "Spiculated"),
        ],
        hint: "Circumscribed: ≥75% of the margin sharply demarcated. Obscured: ≥25% hidden, visible part circumscribed. Microlobulated is now reported as indistinct.",
        phrase: margin,
      },
      {
        key: "massDensity",
        label: "Density",
        options: [
          opt("fat_containing", "Fat-containing"),
          opt("low", "Low density"),
          opt("equal", "Equal density"),
          opt("high", "High density"),
        ],
      },
      secondary(SECONDARY_OPTIONS),
      MAMMO_ASSOCIATED,
    ],
  },
  {
    value: "calcifications",
    label: "Calcifications",
    report: "Calcifications",
    fields: [
      {
        key: "calcBenign",
        label: "Typically benign",
        multi: true,
        excludes: "calcSuspicious",
        options: [
          opt("skin", "Skin"),
          opt("vascular", "Vascular"),
          opt("coarse", "Coarse"),
          opt("large_rod_like", "Large rod-like"),
          opt("round", "Round"),
          opt("rim", "Rim"),
          opt("layering", "Layering"),
          opt("suture", "Suture"),
        ],
        hint: "Coarse now includes popcorn-like and dystrophic. Layering replaces milk of calcium.",
      },
      {
        key: "calcSuspicious",
        label: "Suspicious morphology",
        excludes: "calcBenign",
        options: [
          opt("amorphous", "Amorphous"),
          opt("coarse_heterogeneous", "Coarse heterogeneous"),
          opt("fine_pleomorphic", "Fine pleomorphic"),
          opt("fine_linear", "Fine linear or fine linear-branching"),
        ],
      },
      {
        key: "calcDistribution",
        label: "Distribution",
        options: [
          opt("diffuse", "Diffuse"),
          opt("regional", "Regional"),
          opt("grouped", "Grouped"),
          opt("linear", "Linear"),
          opt("segmental", "Segmental"),
        ],
        phrase: distribution,
      },
      secondary(SECONDARY_OPTIONS.filter((o) => o.value !== "calcifications")),
      MAMMO_ASSOCIATED,
    ],
  },
  {
    value: "architectural_distortion",
    label: "Architectural distortion",
    report: "Architectural distortion",
    fields: [MAMMO_ASSOCIATED],
  },
  {
    value: "asymmetry",
    label: "Asymmetry",
    report: "Asymmetry",
    bare: true,
    fields: [
      {
        key: "asymmetryType",
        label: "Asymmetry type",
        options: [
          opt("global", "Global asymmetry"),
          opt("asymmetry", "Asymmetry"),
          opt("focal", "Focal asymmetry"),
        ],
        hint: "Developing asymmetry is no longer a descriptor. Describe a focal asymmetry that is new or more conspicuous in the notes and view it with suspicion.",
      },
      secondary(SECONDARY_OPTIONS),
      MAMMO_ASSOCIATED,
    ],
  },
  {
    value: "lymph_node",
    label: "Lymph node",
    report: "Lymph node",
    fields: [
      {
        key: "nodeSite",
        label: "Lymph node site",
        options: [opt("intramammary", "Intramammary"), opt("axillary", "Axillary")],
      },
      { key: "nodeStatus", label: "Lymph node appearance", options: NORMAL_ABNORMAL },
    ],
  },
  { value: "skin_lesion", label: "Skin lesion", report: "Skin lesion", fields: [] },
  {
    value: "dilated_ducts",
    label: "Dilated ducts",
    report: "Dilated ducts",
    bare: true,
    fields: [
      {
        key: "ductType",
        label: "Duct type",
        options: [opt("multiple", "Multiple dilated ducts"), opt("solitary", "Solitary dilated duct")],
        hint: "Multiple dilated ducts are typically benign. A solitary dilated duct may be benign or suspicious.",
      },
    ],
  },
  {
    value: "associated_only",
    label: "Associated features only",
    report: "Associated features only",
    fields: [MAMMO_ASSOCIATED],
  },
  {
    value: "special_case",
    label: "Special case",
    report: "Special case",
    bare: true,
    fields: [
      {
        key: "specialCase",
        label: "Special case",
        multi: true,
        options: [
          opt("gynecomastia", "Gynecomastia"),
          opt("implant_saline", "Saline implant"),
          opt("implant_silicone", "Silicone implant"),
          opt("augmentation_other", "Other augmentation"),
          opt("mastectomy", "Mastectomy"),
        ],
      },
    ],
  },
];

// ── Ultrasound findings ──────────────────────────────────────────────────

const US_CALC_OPTIONS = [
  opt("macro", "Macrocalcifications"),
  opt("micro", "Microcalcifications"),
  opt("in_lesion", "In a mass or non-mass lesion"),
  opt("outside_lesion", "Outside of a mass or non-mass lesion"),
  opt("intraductal", "Intraductal"),
];

/** Shown with a mass or non-mass lesion, where the form's location terms are already answered. */
const US_CALC_IN_LESION: LexiconField = {
  key: "lesionCalcifications",
  label: "Calcifications",
  line: "Calcifications",
  multi: true,
  options: US_CALC_OPTIONS.slice(0, 2),
};

const US_POSTERIOR: LexiconOption[] = [
  opt("none", "No posterior features"),
  opt("enhancement", "Enhancement", "posterior enhancement"),
  opt("shadowing", "Shadowing", "posterior shadowing"),
];
const POSTERIOR_HINT = "Any shadowing is reported as shadowing. The combined pattern was removed.";

const US_ASSOCIATED: LexiconField[] = [
  {
    key: "associated",
    label: ASSOCIATED,
    line: ASSOCIATED,
    multi: true,
    options: [
      opt("echogenic_pseudocapsule", "Echogenic pseudocapsule"),
      opt("echogenic_rind", "Echogenic rind"),
      opt("architectural_distortion", "Architectural distortion"),
      opt("duct_changes", "Duct changes"),
      opt("edema", "Edema"),
    ],
  },
  {
    key: "skinChanges",
    label: "Skin changes",
    line: ASSOCIATED,
    options: [opt("thickening", "Skin thickening"), opt("retraction", "Skin retraction")],
  },
  {
    key: "vascularity",
    label: "Vascularity",
    line: ASSOCIATED,
    options: [
      opt("avascular", "Avascular"),
      opt("internal", "Internal vascularity"),
      opt("peripheral", "Peripheral hypervascularity"),
    ],
  },
  {
    key: "elasticity",
    label: "Elasticity assessment",
    line: ASSOCIATED,
    options: [
      opt("soft", "Soft", "soft on elastography"),
      opt("intermediate", "Intermediate", "intermediate on elastography"),
      opt("hard", "Hard", "hard on elastography"),
    ],
  },
];

const US_FINDINGS: LexiconFinding[] = [
  { value: "no_finding", label: "No abnormality (BI-RADS 1)", report: "No abnormality", fields: [] },
  {
    value: "mass",
    label: "Mass",
    report: "Mass",
    fields: [
      { key: "massShape", label: "Shape", options: MASS_SHAPES },
      {
        key: "massOrientation",
        label: "Orientation",
        options: [opt("parallel", "Parallel"), opt("non_parallel", "Non-parallel")],
        phrase: (text) => `${text} orientation`,
      },
      {
        key: "massMargin",
        label: "Margin",
        options: [
          opt("circumscribed", "Circumscribed"),
          opt("indistinct", "Non-circumscribed — Indistinct", "indistinct"),
          opt("angular", "Non-circumscribed — Angular", "angular"),
          opt("microlobulated", "Non-circumscribed — Microlobulated", "microlobulated"),
          opt("spiculated", "Non-circumscribed — Spiculated", "spiculated"),
        ],
        hint: "Circumscribed on ultrasound means that the entire margin is sharply defined.",
        phrase: margin,
      },
      {
        key: "massEcho",
        label: "Echo Pattern",
        options: [
          opt("anechoic", "Anechoic"),
          opt("hyperechoic", "Hyperechoic"),
          opt("isoechoic", "Isoechoic"),
          opt("hypoechoic", "Hypoechoic"),
          opt("heterogeneous", "Heterogeneous"),
          opt("mixed", "Mixed solid and cystic"),
        ],
        phrase: (text) => `${text} echo pattern`,
      },
      { key: "massPosterior", label: "Posterior Features", options: US_POSTERIOR, hint: POSTERIOR_HINT },
      US_CALC_IN_LESION,
      ...US_ASSOCIATED,
    ],
  },
  {
    value: "non_mass",
    label: "Non-mass lesion",
    report: "Non-mass lesion",
    fields: [
      {
        key: "nmlDistribution",
        label: "Distribution",
        options: [
          opt("regional", "Regional"),
          opt("focal", "Focal"),
          opt("linear", "Linear"),
          opt("segmental", "Segmental"),
        ],
        phrase: distribution,
      },
      {
        key: "nmlEcho",
        label: "Echo Pattern",
        options: [
          opt("hyperechoic", "Hyperechoic"),
          opt("heterogeneous", "Heterogeneous"),
          opt("hypoechoic", "Hypoechoic"),
        ],
        phrase: (text) => `${text} echo pattern`,
      },
      { key: "nmlPosterior", label: "Posterior Features", options: US_POSTERIOR },
      US_CALC_IN_LESION,
      ...US_ASSOCIATED,
    ],
  },
  {
    value: "calcifications",
    label: "Calcifications",
    report: "Calcifications",
    fields: [{ key: "calcifications", label: "Calcifications", multi: true, options: US_CALC_OPTIONS }, ...US_ASSOCIATED],
  },
  {
    value: "lymph_node",
    label: "Lymph node",
    report: "Lymph node",
    fields: [
      {
        key: "nodeSite",
        label: "Lymph node site",
        multi: true,
        options: [
          opt("intramammary", "Intramammary"),
          opt("axillary_1", "Axillary level I", "axillary level I"),
          opt("axillary_2", "Axillary level II", "axillary level II"),
          opt("axillary_3", "Axillary level III", "axillary level III"),
          opt("internal_mammary", "Internal mammary"),
          opt("supraclavicular", "Supraclavicular"),
        ],
      },
    ],
  },
  {
    value: "special_case",
    label: "Special case",
    report: "Special case",
    bare: true,
    fields: [
      {
        key: "specialCase",
        label: "Special case",
        multi: true,
        options: [
          opt("simple_cyst", "Simple cyst"),
          opt("clustered_microcysts", "Clustered microcysts"),
          opt("complicated_cyst", "Complicated cyst"),
          opt("mass_in_or_on_skin", "Mass in or on skin"),
          opt("foreign_body", "Foreign body"),
          opt("implant", "Implant"),
          opt("postsurgical", "Postsurgical changes, including fluid collection"),
          opt("fat_necrosis", "Fat necrosis"),
          opt("post_traumatic", "Post-traumatic (non-surgical) changes"),
          opt("abscess", "Abscess"),
          opt("avm", "AVM / pseudoaneurysm", "AVM or pseudoaneurysm"),
          opt("mondor", "Superficial thrombophlebitis (Mondor disease)", "superficial thrombophlebitis (Mondor disease)"),
        ],
      },
    ],
  },
];

// ── MRI findings ─────────────────────────────────────────────────────────

const MRI_ASSOCIATED: LexiconField = {
  key: "associated",
  label: ASSOCIATED,
  line: ASSOCIATED,
  multi: true,
  options: [
    opt("nipple_retraction", "Nipple retraction"),
    opt("nipple_involvement", "Nipple involvement"),
    opt("skin_retraction", "Skin retraction"),
    opt("skin_thickening", "Skin thickening"),
    opt("skin_involvement", "Skin involvement"),
    opt("pectoralis_involvement", "Pectoralis muscle involvement"),
    opt("chest_wall_involvement", "Chest wall involvement"),
    opt("peritumoral_edema", "Peritumoral edema"),
  ],
};

const MRI_KINETICS: LexiconField[] = [
  {
    key: "kineticEarly",
    label: "Early Phase Enhancement",
    options: [
      opt("slow", "Slow (<50%)", "slow"),
      opt("medium", "Medium (50–100%)", "medium"),
      opt("fast", "Fast (>100%)", "fast"),
    ],
    hint: "Signal increase within the first 60–120 seconds after injection.",
    phrase: (text) => `${text} early phase enhancement`,
  },
  {
    key: "kineticDelayed",
    label: "Delayed Phase Enhancement",
    options: [
      opt("persistent", "Persistent (>10% increase)", "persistent"),
      opt("plateau", "Plateau (≤10% change)", "plateau"),
      opt("washout", "Washout (>10% decrease)", "washout"),
    ],
    hint: "Signal change compared with the early phase.",
    phrase: (text) => `${text} delayed phase`,
  },
];

const MRI_FINDINGS: LexiconFinding[] = [
  {
    value: "no_finding",
    label: "No abnormal enhancement (BI-RADS 1)",
    report: "No abnormal enhancement",
    fields: [],
  },
  {
    value: "mass",
    label: "Mass",
    desc: "3D space-occupying lesion",
    report: "Mass",
    fields: [
      { key: "massShape", label: "Shape", options: MASS_SHAPES },
      {
        key: "massMargin",
        label: "Margin",
        options: [
          opt("circumscribed", "Circumscribed"),
          opt("indistinct", "Non-circumscribed — Indistinct", "indistinct"),
          opt("spiculated", "Non-circumscribed — Spiculated", "spiculated"),
        ],
        phrase: margin,
      },
      {
        key: "massEnhancement",
        label: "Internal Enhancement Pattern",
        options: [
          opt("homogeneous", "Homogeneous", "homogeneous enhancement"),
          opt("dark_septations", "Dark internal septations"),
          opt("heterogeneous", "Heterogeneous", "heterogeneous enhancement"),
          opt("thick_rim", "Thick rim enhancement"),
        ],
      },
      {
        key: "massT2",
        label: "T2 Signal Intensity",
        options: [opt("hyperintense", "Hyperintense"), opt("not_hyperintense", "Not hyperintense")],
        hint: "Hyperintense: uniformly bright, as bright as a lymph node.",
        phrase: (text) => `${text} on T2`,
      },
      ...MRI_KINETICS,
      MRI_ASSOCIATED,
    ],
  },
  {
    value: "nme",
    label: "Non-mass Enhancement (NME)",
    desc: "Enhancement that is not a mass and is distinct from BPE",
    report: "Non-mass enhancement",
    fields: [
      {
        key: "nmeDistribution",
        label: "Distribution",
        options: [
          opt("diffuse", "Diffuse"),
          opt("regional", "Regional"),
          opt("focal", "Focal"),
          opt("linear", "Linear"),
          opt("segmental", "Segmental"),
        ],
        phrase: distribution,
      },
      {
        key: "nmePattern",
        label: "Internal Enhancement Pattern",
        options: [
          opt("homogeneous", "Homogeneous"),
          opt("heterogeneous", "Heterogeneous"),
          opt("clumped", "Clumped"),
          opt("clustered_ring", "Clustered ring"),
        ],
        phrase: (text) => `${text} internal enhancement`,
      },
      ...MRI_KINETICS,
      MRI_ASSOCIATED,
    ],
  },
  {
    value: "lymph_node",
    label: "Lymph node",
    report: "Lymph node",
    fields: [
      {
        key: "nodeSite",
        label: "Lymph node site",
        options: [
          opt("intramammary", "Intramammary"),
          opt("axillary", "Axillary"),
          opt("internal_mammary", "Internal mammary"),
        ],
      },
      { key: "nodeStatus", label: "Lymph node appearance", options: NORMAL_ABNORMAL },
    ],
  },
  {
    value: "typically_benign",
    label: "Other finding, typically benign",
    report: "Other finding, typically benign",
    bare: true,
    fields: [
      {
        key: "benignType",
        label: "Other finding, typically benign",
        multi: true,
        options: [
          opt("high_t1_duct", "High T1 duct signal", "high T1 duct signal"),
          opt("cyst", "Cyst"),
          opt("postoperative_collection", "Postoperative fluid collection (hematoma/seroma)"),
          opt("post_therapy_thickening", "Post-therapy skin and trabecular thickening"),
          opt("non_enhancing_mass", "Non-enhancing mass"),
          opt("signal_void", "Signal void"),
          opt("fat_necrosis", "Fat necrosis"),
          opt("hamartoma", "Hamartoma"),
          opt("enhancing_skin_lesion", "Enhancing skin lesion"),
        ],
      },
    ],
  },
  {
    value: "implant",
    label: "Implant / augmentation",
    report: "Implant or augmentation",
    fields: [
      {
        key: "implantLocation",
        label: "Implant location",
        options: [opt("prepectoral", "Prepectoral"), opt("retropectoral", "Retropectoral")],
      },
      {
        key: "implantMaterial",
        label: "Material",
        options: [
          opt("saline", "Saline"),
          opt("silicone", "Silicone"),
          opt("other", "Other implant / augmentation material", "other implant or augmentation material"),
        ],
      },
      {
        key: "implantStatus",
        label: "Implant status",
        options: [opt("intact", "Intact"), opt("ruptured", "Ruptured")],
      },
      {
        key: "implantLumen",
        label: "Lumen type",
        options: [opt("single", "Single", "single lumen"), opt("double", "Double", "double lumen")],
      },
      {
        key: "implantFindings",
        label: "Implant findings",
        line: "Implant findings",
        multi: true,
        options: [
          opt("radial_folds", "Radial folds"),
          opt("subcapsular_line", "Subcapsular line sign"),
          opt("keyhole", "Keyhole sign"),
          opt("linguine", "Linguine sign"),
          opt("water_droplets", "Water droplets"),
          opt("extracapsular_breast", "Extracapsular silicone in the breast"),
          opt("extracapsular_nodes", "Silicone in lymph nodes"),
          opt("contour_bulge", "Focal contour bulge"),
          opt("peri_implant_fluid", "Peri-implant fluid"),
        ],
      },
    ],
  },
];

export const FINDINGS: Record<BiRadsModality, LexiconFinding[]> = {
  mammo: MAMMO_FINDINGS,
  us: US_FINDINGS,
  mri: MRI_FINDINGS,
};

// ── Location of finding ──────────────────────────────────────────────────

export const LATERALITY_OPTIONS: LexiconOption[] = [
  opt("right", "Right breast", "Right breast"),
  opt("left", "Left breast", "Left breast"),
  opt("bilateral", "Bilateral", "Bilateral"),
];

export const BREAST_LOCATIONS: LexiconOption[] = [
  ...["12", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"].map((h) => opt(h, `${h} o'clock`)),
  opt("upper_outer", "Upper outer quadrant"),
  opt("upper_inner", "Upper inner quadrant"),
  opt("lower_outer", "Lower outer quadrant"),
  opt("lower_inner", "Lower inner quadrant"),
  opt("retroareolar", "Retroareolar"),
  opt("central", "Central"),
  opt("axillary_tail", "Axillary tail"),
];

export const DEPTHS: LexiconOption[] = [
  opt("anterior", "Anterior third"),
  opt("middle", "Middle third"),
  opt("posterior", "Posterior third"),
];

export interface FindingLocation {
  laterality: string;
  position: string;
  depth: string;
  /** From the base of the nipple to the center of the finding, in whole cm. */
  distanceFromNippleCm: string;
}

// ── Report wording ───────────────────────────────────────────────────────

/** Values keyed by field key: one option value, or a list for a "select all that apply" field. */
export type LexiconValues = Record<string, string | string[] | undefined>;

const optionText = (o: LexiconOption) => o.report ?? o.label.toLowerCase();

/** Report wording of a field, or "" when nothing is selected. */
export function describeField(field: LexiconField, values: LexiconValues): string {
  const chosen = [values[field.key] ?? []].flat();
  // Form order, and only options this field has: a value kept from another finding type is dropped.
  const text = field.options.filter((o) => chosen.includes(o.value)).map(optionText).join(", ");
  return text && field.phrase ? field.phrase(text) : text;
}

export function describeLocation(location: FindingLocation): string {
  const pick = (options: LexiconOption[], value: string) => {
    const o = options.find((x) => x.value === value);
    return o ? optionText(o) : "";
  };
  const distance = readDistance(location.distanceFromNippleCm);
  return [
    pick(LATERALITY_OPTIONS, location.laterality),
    pick(BREAST_LOCATIONS, location.position),
    pick(DEPTHS, location.depth),
    distance && `${distance} cm from nipple`,
  ]
    .filter(Boolean)
    .join(", ");
}

/** One line for a finding, such as "Mass: oval, circumscribed margin". "" when no finding type is selected. */
export function describeFinding(modality: BiRadsModality, findingType: string, values: LexiconValues): string {
  const finding = FINDINGS[modality].find((f) => f.value === findingType);
  if (!finding) return "";
  const text = finding.fields
    .filter((f) => !f.line)
    .map((f) => describeField(f, values))
    .filter(Boolean)
    .join(", ");
  if (!text) return finding.report;
  return finding.bare ? text[0].toUpperCase() + text.slice(1) : `${finding.report}: ${text}`;
}

/** The lines below it, such as "Associated features: skin thickening". */
export function describeExtraLines(modality: BiRadsModality, findingType: string, values: LexiconValues): string[] {
  const lines = new Map<string, string[]>();
  for (const field of FINDINGS[modality].find((f) => f.value === findingType)?.fields ?? []) {
    const text = field.line && describeField(field, values);
    if (field.line && text) lines.set(field.line, [...(lines.get(field.line) ?? []), text]);
  }
  return [...lines].map(([name, texts]) => `${name}: ${texts.join(", ")}`);
}
