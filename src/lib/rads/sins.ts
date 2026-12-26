// ---------------------------------------------------------------------------
// Spinal Instability Neoplastic Score (SINS)
// All logic runs client-side. Zero server calls.
// Reference: Fisher CG, et al. A novel classification system for spinal
// instability in neoplastic disease: an evidence-based approach and expert
// consensus from the Spine Oncology Study Group. Spine. 2010;35(22):E1221-9.
//
// Six components are added, 0 to 18 points (Tables 2-7, summary in Table 8):
// 0-6 stability, 7-12 indeterminate (possibly impending) instability,
// 13-18 instability. Scores of 7 to 18 warrant surgical consultation.
//
// Each lesion is scored on its own; the scores of several lesions are not
// summed (p. E1228). No total is given until all six components are entered.
//
// Where the paper is not consistent:
//  - S5 scores 0. Table 2 gives the rigid region as S2-S5, its footnote S2-S4.
//  - The lowest total is 0. The scoring text says 0, the discussion says 2; a
//    painless blastic S2-S5 lesion with nothing else adds up to 0.
// ---------------------------------------------------------------------------

/** Vertebral levels from the occiput to S5. The region, and so its points, follows from the level. */
const REGIONS = [
  { label: "junctional", points: 3, levels: ["Occiput", "C1", "C2", "C7", "T1", "T2", "T11", "T12", "L1", "L5", "S1"] },
  { label: "mobile spine", points: 2, levels: ["C3", "C4", "C5", "C6", "L2", "L3", "L4"] },
  { label: "semirigid", points: 1, levels: ["T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10"] },
  { label: "rigid", points: 0, levels: ["S2", "S3", "S4", "S5"] },
] as const;

export type SinsLevel = (typeof REGIONS)[number]["levels"][number];

const numbered = (letter: string, count: number) => Array.from({ length: count }, (_, i) => `${letter}${i + 1}`);

/** Every level in anatomical order. */
export const SINS_LEVELS = [
  "Occiput", ...numbered("C", 7), ...numbered("T", 12), ...numbered("L", 5), ...numbered("S", 5),
] as SinsLevel[];

export const sinsRegion = (level: SinsLevel) => REGIONS.find((r) => (r.levels as readonly string[]).includes(level))!;

/** Points sit beside the wording that they belong to. `finding` is the sentence used in the report. */
export const SINS_PAIN = [
  { value: "mechanical", label: "Mechanical pain", desc: "relieved by recumbency, or caused by movement or loading", points: 3, finding: "Mechanical pain" },
  { value: "non_mechanical", label: "Occasional, not mechanical", points: 1, finding: "Occasional pain, not mechanical" },
  { value: "none", label: "Pain-free", points: 0, finding: "Pain-free lesion" },
] as const;

export const SINS_BONE = [
  { value: "lytic", label: "Lytic", points: 2, finding: "Lytic lesion" },
  { value: "mixed", label: "Mixed", points: 1, finding: "Mixed lytic and blastic lesion" },
  { value: "blastic", label: "Blastic", points: 0, finding: "Blastic lesion" },
] as const;

export const SINS_ALIGNMENT = [
  { value: "translation", label: "Subluxation or translation", points: 4, finding: "Subluxation or translation" },
  { value: "deformity", label: "De novo deformity", desc: "kyphosis or scoliosis", points: 2, finding: "De novo deformity (kyphosis or scoliosis)" },
  { value: "normal", label: "Normal", points: 0, finding: "Normal alignment" },
] as const;

/** The paper gives no row for exactly 50%, so the reader decides on which side it falls. */
export const SINS_COLLAPSE = [
  { value: "over50", label: ">50% collapse", points: 3, finding: "Vertebral body collapse >50%" },
  { value: "under50", label: "<50% collapse", points: 2, finding: "Vertebral body collapse <50%" },
  { value: "involved", label: "No collapse, >50% of body involved", points: 1, finding: "No vertebral body collapse, >50% of the body involved" },
  { value: "none", label: "None of these", points: 0, finding: "No vertebral body collapse, no more than 50% of the body involved" },
] as const;

/** Fracture of the facet, pedicle or costovertebral joint, or replacement by tumor (Table 8). */
export const SINS_POSTEROLATERAL = [
  { value: "bilateral", label: "Bilateral", points: 3, finding: "Bilateral posterolateral element involvement" },
  { value: "unilateral", label: "Unilateral", points: 1, finding: "Unilateral posterolateral element involvement" },
  { value: "none", label: "None", points: 0, finding: "No posterolateral element involvement" },
] as const;

type Value<T extends readonly { value: string }[]> = "" | T[number]["value"];

/** "" means not entered, which is not the same as absent. */
export interface SinsInput {
  level: "" | SinsLevel;
  pain: Value<typeof SINS_PAIN>;
  bone: Value<typeof SINS_BONE>;
  alignment: Value<typeof SINS_ALIGNMENT>;
  collapse: Value<typeof SINS_COLLAPSE>;
  posterolateral: Value<typeof SINS_POSTEROLATERAL>;
}

type OptionField = Exclude<keyof SinsInput, "level">;

export const SINS_COMPONENTS: {
  field: OptionField;
  label: string;
  options: readonly { value: string; points: number; finding: string }[];
}[] = [
  { field: "pain", label: "Pain", options: SINS_PAIN },
  { field: "bone", label: "Bone lesion", options: SINS_BONE },
  { field: "alignment", label: "Alignment", options: SINS_ALIGNMENT },
  { field: "collapse", label: "Vertebral body collapse", options: SINS_COLLAPSE },
  { field: "posterolateral", label: "Posterolateral involvement", options: SINS_POSTEROLATERAL },
];

/** The option chosen for a component, or undefined when it is not entered. */
export const sinsChoice = (input: SinsInput, field: OptionField) =>
  SINS_COMPONENTS.find((c) => c.field === field)!.options.find((o) => o.value === input[field]);

export type SinsCategory = "Stability" | "Indeterminate (possibly impending) instability" | "Instability";

export interface SinsResult {
  total: number;
  category: SinsCategory;
  range: "0–6" | "7–12" | "13–18";
  consult: boolean;
  recommendation: string;
  points: { label: string; points: number }[];
}

/** Labels of the components that still have to be entered. */
export function sinsMissing(input: SinsInput): string[] {
  return [
    ...(input.level ? [] : ["Location"]),
    ...SINS_COMPONENTS.filter((c) => !sinsChoice(input, c.field)).map((c) => c.label),
  ];
}

export function scoreSins(input: SinsInput): SinsResult | null {
  if (input.level === "" || sinsMissing(input).length > 0) return null;
  const points = [
    { label: "Location", points: sinsRegion(input.level).points as number },
    ...SINS_COMPONENTS.map((c) => ({ label: c.label, points: sinsChoice(input, c.field)!.points })),
  ];
  const total = points.reduce((sum, p) => sum + p.points, 0);
  const consult = total >= 7;
  return {
    total,
    ...(total >= 13
      ? { category: "Instability", range: "13–18" } as const
      : consult
        ? { category: "Indeterminate (possibly impending) instability", range: "7–12" } as const
        : { category: "Stability", range: "0–6" } as const),
    consult,
    recommendation: consult ? "Surgical consultation is recommended." : "Below the threshold for surgical consultation (7).",
    points,
  };
}
