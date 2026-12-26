// ---------------------------------------------------------------------------
// Mirels score: fracture risk of a metastasis in a long bone
// All logic runs client-side. Zero server calls.
// Original: Mirels H. Metastatic disease in long bones. A proposed scoring
// system for diagnosing impending pathologic fractures. Clin Orthop Relat Res.
// 1989;(249):256-264. Only its abstract could be opened.
// Table and advice taken from: Jawad MU, Scully SP. In Brief: Classifications
// in Brief: Mirels' Classification. Clin Orthop Relat Res. 2010 (PMC3049613),
// which reprints the original table with permission.
//
// Four components of 1 to 3 points are added, 4 to 12 points:
// 7 or less radiotherapy and observation, 8 clinical judgment, 9 or more
// prophylactic fixation.
//
// Reading choices:
//  - Score 8: the 1989 abstract asks for fixation from 8. The In Brief article
//    reports a 15% fracture rate and clinical judgment at 8, and fixation from
//    9. The second is used here, and the advice at 8 still names fixation.
//  - The table starts at mild pain and has no entry for a painless lesion, so
//    a painless lesion gets no total.
//  - Exactly 1/3 and exactly 2/3 belong to the middle size group.
//  - "Functional" is not defined in the table. Here it is any pain on using the
//    limb, as in a later study of the score (J Bone Joint Surg Open Access,
//    doi:10.2106/JBJS.OA.22.00070).
// ---------------------------------------------------------------------------

/** Long bones of the limbs. The site group, and so its points, follows from the bone. */
export const MIRELS_SITES = [
  { value: "femur_peritrochanteric", label: "Femur, peritrochanteric", points: 3 },
  { value: "femur_other", label: "Femur, other", points: 2 },
  { value: "tibia", label: "Tibia", points: 2 },
  { value: "fibula", label: "Fibula", points: 2 },
  { value: "humerus", label: "Humerus", points: 1 },
  { value: "radius", label: "Radius", points: 1 },
  { value: "ulna", label: "Ulna", points: 1 },
] as const;

export const MIRELS_PAIN = [
  { value: "functional", label: "Functional", desc: "pain on using the limb", points: 3, finding: "Functional pain" },
  { value: "moderate", label: "Moderate", points: 2, finding: "Moderate pain" },
  { value: "mild", label: "Mild", points: 1, finding: "Mild pain" },
  { value: "none", label: "No pain", desc: "not in the published table", points: null, finding: "No pain" },
] as const;

export const MIRELS_NATURE = [
  { value: "lytic", label: "Lytic", points: 3, finding: "Lytic lesion" },
  { value: "mixed", label: "Mixed", points: 2, finding: "Mixed lytic and blastic lesion" },
  { value: "blastic", label: "Blastic", points: 1, finding: "Blastic lesion" },
] as const;

export const MIRELS_SIZE = [
  { value: "over", label: ">2/3 of cortex", points: 3, finding: "Involves >2/3 of the cortex" },
  { value: "middle", label: "1/3–2/3 of cortex", points: 2, finding: "Involves 1/3–2/3 of the cortex" },
  { value: "under", label: "<1/3 of cortex", points: 1, finding: "Involves <1/3 of the cortex" },
] as const;

type Value<T extends readonly { value: string }[]> = "" | T[number]["value"];

/** "" means not entered. */
export interface MirelsInput {
  site: Value<typeof MIRELS_SITES>;
  pain: Value<typeof MIRELS_PAIN>;
  nature: Value<typeof MIRELS_NATURE>;
  size: Value<typeof MIRELS_SIZE>;
}

export const MIRELS_COMPONENTS: {
  field: keyof MirelsInput;
  label: string;
  options: readonly { value: string; label: string; points: number | null }[];
}[] = [
  { field: "site", label: "Site", options: MIRELS_SITES },
  { field: "pain", label: "Pain", options: MIRELS_PAIN },
  { field: "nature", label: "Lesion", options: MIRELS_NATURE },
  { field: "size", label: "Size", options: MIRELS_SIZE },
];

export interface MirelsResult {
  total: number;
  range: "≤7" | "8" | "≥9";
  /** Short form of the recommendation. */
  action: string;
  recommendation: string;
  points: { label: string; points: number }[];
}

export const MIRELS_NO_PAIN = "The published table has no entry for a painless lesion.";

/** Labels of the components that still have to be entered. "No pain" is entered, though it has no points. */
export function mirelsMissing(input: MirelsInput): string[] {
  return MIRELS_COMPONENTS.filter((c) => !c.options.some((o) => o.value === input[c.field])).map((c) => c.label);
}

const ADVICE = {
  low: { range: "≤7", action: "Radiotherapy and observation", recommendation: "Radiotherapy and observation." },
  borderline: {
    range: "8",
    action: "Clinical judgment",
    recommendation: "Use clinical judgment and consider prophylactic fixation. The fracture rate at this score was 15% in the original series.",
  },
  high: { range: "≥9", action: "Prophylactic fixation", recommendation: "Prophylactic fixation is recommended." },
} as const;

/** Null while a component is missing, and for a painless lesion. */
export function scoreMirels(input: MirelsInput): MirelsResult | null {
  const points: MirelsResult["points"] = [];
  for (const { field, label, options } of MIRELS_COMPONENTS) {
    const value = options.find((o) => o.value === input[field])?.points;
    if (value == null) return null;
    points.push({ label, points: value });
  }
  const total = points.reduce((sum, p) => sum + p.points, 0);
  return { total, ...ADVICE[total >= 9 ? "high" : total === 8 ? "borderline" : "low"], points };
}
