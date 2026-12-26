import type { SequenceCategory } from "@/lib/rads/virads";
import { VIRADS_LOCATIONS, VIRADS_MORPHOLOGY, type ScoredViradsLesion, type ViradsReportState } from "./types";

const SETTING_TEXT = {
  untreated: "Untreated.",
  after_turbt: "After diagnostic TURBT only.",
  treated: "After other bladder cancer treatment.",
} as const;

/** English report for PACS. A field that was not entered is left out. */
export function generateViradsReportText(state: ViradsReportState, scored: ScoredViradsLesion[]): string {
  const lines = ["BLADDER MRI: VI-RADS 2018"];
  if (state.setting) lines.push(`TREATMENT STATUS: ${SETTING_TEXT[state.setting]}`);
  if (state.comparison.trim()) lines.push(`COMPARISON: ${state.comparison.trim()}`);

  const findings = scored.filter(isDescribed).flatMap(findingLines);
  if (state.otherFindings.trim()) findings.push(`Other findings: ${state.otherFindings.trim()}`);
  if (findings.length > 0) lines.push("", "FINDINGS:", ...findings);

  lines.push("", "IMPRESSION:", state.impressionOverride ?? generateViradsImpression(state, scored));
  return lines.join("\n");
}

export function generateViradsImpression(state: ViradsReportState, scored: ScoredViradsLesion[]): string {
  // Treatment status belongs to the exam, so it is stated once and not for each tumor.
  const treated = state.setting === "treated" ? scored.find((s) => s.result)?.result : undefined;
  if (treated) return `No VI-RADS score. ${treated.rationale}`;

  const items = byScore(scored.filter(isDescribed)).map((s, i, all) =>
    impressionItem(s, i === 0 && all.length > 1 && s.result?.score !== all[1].result?.score));
  if (items.length === 0) return "Incomplete input. No VI-RADS score is given.";
  return items.map((item, i) => `${i + 1}. ${item}`).join("\n");
}

/** Highest score first, then the larger tumor. Tumors without a score come last. */
function byScore(scored: ScoredViradsLesion[]): ScoredViradsLesion[] {
  return [...scored].sort(
    (a, b) => (b.result?.score ?? 0) - (a.result?.score ?? 0) || Math.max(0, ...b.sizesMm) - Math.max(0, ...a.sizesMm),
  );
}

function impressionItem({ lesion, sizesMm, result }: ScoredViradsLesion, first: boolean): string {
  const place = locationText(lesion.location);
  const details = [place, sizeText(sizesMm)].filter(Boolean).join(", ");
  const name = `${lesion.label}${details ? ` (${details})` : ""}`;
  if (!result) return `${name}: Incomplete input. No VI-RADS score is given.`;
  if (result.score === null) return `${name}: No VI-RADS score. ${forReport(result.rationale)}`;
  return [`${name}${first ? ", highest score" : ""}: ${result.category}. ${result.risk}`, ...result.notes.map(forReport)].join("\n   ");
}

function findingLines({ lesion, sizesMm, result }: ScoredViradsLesion): string[] {
  const morphology = VIRADS_MORPHOLOGY.find((m) => m.value === lesion.morphology)?.label.toLowerCase();
  const description = [locationText(lesion.location), morphology, sizeText(sizesMm)].filter(Boolean).join(", ");
  const categories = [["T2W", lesion.t2w], ["DWI", lesion.dwi], ["DCE", lesion.dce]] as const;
  const read = categories.filter(([, c]) => c !== "").map(([name, c]) => `${name} ${categoryText(c)}`).join(", ");
  return [
    `${lesion.label}${description ? `: ${description}` : ""}.`,
    ...(read ? [`   Categories: ${read}.`] : []),
    ...(result?.score ? [`   ${result.category}.`] : []),
  ];
}

/** Leaves out the advice to the reader at the screen, such as "Check the categories." */
const forReport = (text: string) => text.replace(/ Check [^.]*\./g, "");

const categoryText = (c: SequenceCategory) => (c === "unavailable" ? "not available or non-diagnostic" : c);

function locationText(location: string): string {
  return VIRADS_LOCATIONS.find((l) => l.value === location)?.label.toLowerCase() ?? "";
}

const sizeText = (sizes: number[]) => (sizes.length > 0 ? `${sizes.join(" x ")} mm` : "");

/** A tumor that was added but not described is not reported. */
function isDescribed({ lesion, sizesMm }: ScoredViradsLesion): boolean {
  return Boolean(lesion.location || lesion.morphology || lesion.t2w || lesion.dwi || lesion.dce) || sizesMm.length > 0;
}
