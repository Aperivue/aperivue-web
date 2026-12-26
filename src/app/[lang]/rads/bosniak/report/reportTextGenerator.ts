import { visibleBosniakInput, type BosniakClass, type BosniakInput, type BosniakResult } from "@/lib/rads/bosniak";
import { toInput } from "./form";
import type { BosniakMass, BosniakReportState, ScoredBosniakMass } from "./types";

const EXAM_TEXT = {
  ct_protocol: "Renal mass protocol CT.",
  ct_portal: "Portal venous phase CT only.",
  ct_noncontrast: "Noncontrast CT only.",
  mri_protocol: "Renal mass protocol MRI.",
  mri_noncontrast: "Noncontrast MRI only.",
} as const;

const APPLICABILITY_TEXT = {
  cystic: "",
  solid: "Solid or necrotic mass",
  other_cause: "Infectious, inflammatory or vascular cause",
  syndrome: "Patient with a hereditary renal cancer syndrome",
} as const;

const CONTENTS_TEXT = {
  simple: "homogeneous simple fluid",
  hyperattenuating: "homogeneous, >20 HU, nonenhancing",
  hu_21_30: "homogeneous, 21 to 30 HU",
  hu_70: "homogeneous, ≥70 HU",
  too_small: "homogeneous, low attenuation, too small to characterize",
  t2_bright: "homogeneous, markedly T2 hyperintense",
  t1_bright: "homogeneous, markedly T1 hyperintense",
  t1_heterogeneous: "heterogeneously hyperintense on unenhanced fat-saturated T1-weighted images",
} as const;

const WALL_TEXT = {
  thin: "Thin smooth wall (≤2 mm).",
  minimal: "Minimally thickened enhancing wall (3 mm).",
  thick: "Thick enhancing wall (≥4 mm).",
  nonenhancing: "Nonenhancing wall ≥3 mm.",
} as const;

const THICKNESS_TEXT = { thin: "≤2 mm", minimal: "3 mm", thick: "≥4 mm" } as const;

const PROTRUSION_TEXT = {
  none: "No enhancing nodule or irregular thickening.",
  irregular: "Enhancing irregular thickening (≤3 mm, obtuse margins).",
  nodule_obtuse: "Enhancing nodule (≥4 mm, obtuse margins).",
  nodule_acute: "Enhancing nodule (acute margins).",
} as const;

/** English report for PACS. A field that was not entered is left out. */
export function generateBosniakReportText(state: BosniakReportState, scored: ScoredBosniakMass[]): string {
  const lines = ["CYSTIC RENAL MASS: BOSNIAK CLASSIFICATION, VERSION 2019"];
  if (state.exam) lines.push(`EXAM: ${EXAM_TEXT[state.exam]}`);
  if (state.comparison.trim()) lines.push(`COMPARISON: ${state.comparison.trim()}`);

  const findings = scored.filter(isDescribed).flatMap((s) => findingLines(s, state));
  if (state.otherFindings.trim()) findings.push(`Other findings: ${state.otherFindings.trim()}`);
  if (findings.length > 0) lines.push("", "FINDINGS:", ...findings);

  lines.push("", "IMPRESSION:", state.impressionOverride ?? generateBosniakImpression(scored));
  return lines.join("\n");
}

export function generateBosniakImpression(scored: ScoredBosniakMass[]): string {
  const items = [...scored.filter(isDescribed)].sort((a, b) => rank(b) - rank(a)).map(impressionItem);
  if (items.length === 0) return "Incomplete input. No Bosniak class is given.";
  return items.map((item, i) => `${i + 1}. ${item}`).join("\n");
}

const CLASS_RANK: Record<BosniakClass, number> = { I: 0, II: 1, IIF: 3, III: 4, IV: 5 };

/** Most important first. A solid mass leads; a mass without a class stands above the benign classes, because it is unsettled. */
function rank({ mass, result }: ScoredBosniakMass): number {
  if (mass.applicability === "solid") return 6;
  return result?.class ? CLASS_RANK[result.class] : 2;
}

function impressionItem({ mass, sizesMm, result }: ScoredBosniakMass): string {
  const details = [placeText(mass), sizeText(sizesMm)].filter(Boolean).join(", ");
  const name = `${mass.label}${details ? ` (${details})` : ""}`;
  if (!result) return `${name}: Incomplete input. No Bosniak class is given.`;
  const first = result.class ? `${name}: ${classText(result)}. ${result.meaning}` : `${name}: No Bosniak class.`;
  return [[first, ...result.rationale].join(" "), [result.management, ...result.notes].filter(Boolean).join(" ")]
    .filter(Boolean).join("\n   ");
}

/** "Cyst" is kept for class I and for a class II mass that was shown to be one; every other is a mass. */
function classText({ class: cls, category, meaning }: BosniakResult): string {
  if (cls === "I" || (cls === "II" && meaning === "Benign.")) return `${category} renal cyst`;
  return `${category} ${cls === "II" ? "renal mass" : "cystic renal mass"}`;
}

function findingLines(scored: ScoredBosniakMass, state: BosniakReportState): string[] {
  const { mass, sizesMm, result } = scored;
  const input = visibleBosniakInput(toInput(mass, state.exam));
  const description = [placeText(mass), sizeText(sizesMm)].filter(Boolean).join(", ");
  const read = [mass.applicability && APPLICABILITY_TEXT[mass.applicability] && `${APPLICABILITY_TEXT[mass.applicability]}.`, ...imagingText(input)]
    .filter(Boolean).join(" ");
  return [
    `${mass.label}${description ? `: ${description}` : ""}.`,
    ...(read ? [`   ${read}`] : []),
    ...(result?.class ? [`   ${result.category}.`] : []),
  ];
}

function imagingText(input: BosniakInput): string[] {
  const { contents, wall, enhancingSepta, septaThickness, nonenhancingSepta, protrusion, calcification } = input;
  const ct = input.exam.startsWith("ct");
  const lines: string[] = [];
  if (contents === "other_homogeneous")
    lines.push(ct ? "Homogeneous, attenuation outside the version 2019 ranges." : "Homogeneous, neither simple fluid nor markedly T1 hyperintense.");
  else if (contents === "heterogeneous")
    lines.push(input.exam === "ct_protocol" || input.exam === "mri_protocol" ? "Heterogeneous, nonenhancing." : "Not homogeneous.");
  else if (contents) lines.push(`Contents: ${CONTENTS_TEXT[contents]}.`);
  if (wall) lines.push(WALL_TEXT[wall]);

  const thickness = septaThickness ? `, thickest ${THICKNESS_TEXT[septaThickness]}` : "";
  if (enhancingSepta === "none" && nonenhancingSepta === "none") lines.push("No septa.");
  else {
    if (enhancingSepta === "none") lines.push("No enhancing septa.");
    if (enhancingSepta === "few") lines.push(`One to three enhancing septa${thickness}.`);
    if (enhancingSepta === "many") lines.push(`Four or more enhancing septa${thickness}.`);
    if (nonenhancingSepta === "few") lines.push(ct ? "Few thin nonenhancing septa." : "Nonenhancing septa.");
    if (nonenhancingSepta === "many") lines.push("Nonenhancing septa that are ≥3 mm thick or bring the total to four or more.");
  }
  if (protrusion) lines.push(PROTRUSION_TEXT[protrusion]);
  if (calcification === "none") lines.push("No calcification.");
  if (calcification === "present") lines.push("Calcification.");
  if (calcification === "obscuring") lines.push("Abundant, thick or nodular calcification.");
  return lines;
}

function placeText({ side, level }: BosniakMass): string {
  const kidney = side ? `${side} kidney` : "";
  const part = level === "interpolar" ? "interpolar region" : level ? `${level} pole` : "";
  return [kidney, part].filter(Boolean).join(", ");
}

const sizeText = (sizes: number[]) => (sizes.length > 0 ? `${sizes.join(" x ")} mm` : "");

/** A mass that was added but not described is not reported. */
function isDescribed({ mass, sizesMm }: ScoredBosniakMass): boolean {
  return Boolean(mass.side || mass.level || mass.applicability || mass.contents) || sizesMm.length > 0;
}
