import { LIRADS_SEGMENTS } from "@/lib/rads/lirads";
import { maxSize } from "@/lib/rads/measure";
import { TRA_EXCLUSIONS, TRA_MODALITIES, TRA_TREATMENTS, scoreTra, traAlgorithm, traAncillaryApplies, type AncillaryState } from "@/lib/rads/liradsTra";
import type { ScoredTraLesion, TraLesion, TraReportState } from "./types";

export function scoreTraLesion(state: TraReportState, lesion: TraLesion): ScoredTraLesion {
  return { lesion, result: scoreTra({ ...lesion, exclusion: state.exclusion || lesion.exclusion, modality: state.modality, combinedSystemic: state.combinedSystemic }) };
}

const mm = (value: string): string => {
  const n = maxSize(value, "mm");
  return n === null ? "" : `${n} mm`;
};

const ENHANCEMENT = {
  "": "",
  none: "No masslike enhancement",
  uncertain: "Uncertain masslike enhancement",
  present: "Masslike enhancement",
  not_assessable: "Masslike enhancement cannot be assessed",
} as const;

const CHANGE = {
  "": "",
  decreased: "decreased in size since prior",
  stable: "stable in size since prior",
  increased: "increased in size since prior",
  new: "new since prior",
  uncertain: "change since prior uncertain",
} as const;

function ancillary(name: string, value: AncillaryState): string {
  if (value === "absent") return `No ${name}`;
  if (value === "present") return `${name[0].toUpperCase()}${name.slice(1)} present`;
  if (value === "new_or_increased") return `${name[0].toUpperCase()}${name.slice(1)}, new or increased`;
  return "";
}

function treatmentText(lesion: TraLesion): string {
  const treatment = TRA_TREATMENTS.find((t) => t.value === lesion.treatment)?.label;
  if (!treatment) return "";
  return `Treatment: ${treatment}${lesion.treatmentDate.trim() ? `, ${lesion.treatmentDate.trim()}` : ""}`;
}

function location(lesion: TraLesion): string {
  return lesion.segment ? LIRADS_SEGMENTS.find((s) => s.value === lesion.segment)!.label : "";
}

function findings({ lesion, result }: ScoredTraLesion, state: TraReportState, num: number): string {
  const where = location(lesion);
  const lines = [`${num}. ${lesion.label}${where ? ` (${where})` : ""}:`];
  const add = (text: string) => text && lines.push(`   ${text}.`);

  // The other answers are hidden once the algorithm does not apply, so they stay out of the report.
  if (result?.kind === "not_applicable") {
    lines.push(`   LI-RADS treatment response algorithm not applied. ${result.reason}`);
    return lines.join("\n");
  }

  const before = [lesion.pretreatmentCategory, mm(lesion.pretreatmentSizeMm)].filter(Boolean).join(", ");
  add(before && `Pretreatment: ${before}`);
  add(treatmentText(lesion));

  const measured = lesion.enhancement === "uncertain" || lesion.enhancement === "present";
  add([
    ENHANCEMENT[lesion.enhancement],
    measured && mm(lesion.sizeMm) && `largest component ${mm(lesion.sizeMm)}`,
    measured && !(lesion.enhancement === "uncertain" && traAlgorithm(lesion.treatment) === "radiation") && CHANGE[lesion.change],
  ].filter(Boolean).join(", "));
  if (lesion.enhancement === "not_assessable") add(lesion.limitation.trim() && `Limitation: ${lesion.limitation.trim().replace(/\.$/, "")}`);
  if (traAncillaryApplies({ ...lesion, modality: state.modality })) {
    add(ancillary("diffusion restriction", lesion.diffusionRestriction));
    add(ancillary("mild-moderate T2 hyperintensity", lesion.t2Hyperintensity));
  }

  if (!result) {
    lines.push("   Response category not assigned: findings incomplete.");
    return lines.join("\n");
  }
  lines.push(`   Category: ${result.category} (${result.algorithm} algorithm).`);
  if (result.upgraded) lines.push("   Upgraded to LR-TR Viable by ancillary features (optional).");
  return lines.join("\n");
}

/** One line for the impression. */
export function traImpressionLine({ lesion, result }: ScoredTraLesion): string {
  const where = location(lesion);
  const name = `${lesion.label}${where ? ` (${where})` : ""}`;
  if (!result) return `${name}: response category not assigned, findings incomplete.`;
  if (result.kind === "not_applicable") return `${name}: LI-RADS treatment response algorithm not applied. ${result.reason}`;
  const size = result.reportSize ? mm(lesion.sizeMm) : "";
  return `${name}: ${result.category}${size ? `, ${size}` : ""}. ${result.management}`;
}

/** The active lesion on its own, with the caution that the impression states once for all lesions. */
export function traLine(scored: ScoredTraLesion): string {
  const note = scored.result?.kind === "category" ? scored.result.note : undefined;
  return [traImpressionLine(scored), note].filter(Boolean).join(" ");
}

/** The statement for an exam to which the algorithm does not apply, whatever the lesion. */
function examExclusion(state: TraReportState): string {
  const reason = TRA_EXCLUSIONS.find((e) => e.value === state.exclusion)?.reason;
  return reason ? `LI-RADS treatment response algorithm not applied. ${reason}` : "";
}

export function generateTraImpression(state: TraReportState): string {
  if (state.exclusion) return `1. ${examExclusion(state)}`;
  const scored = state.lesions.map((l) => scoreTraLesion(state, l));
  const lines = scored.map(traImpressionLine);
  // The caution applies to the patient, so it is stated once.
  if (state.combinedSystemic) {
    const note = scored.map((s) => (s.result?.kind === "category" ? s.result.note : undefined)).find(Boolean);
    if (note) lines.push(note);
  }
  return lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
}

export function generateTraReport(state: TraReportState): string {
  const scored = state.lesions.map((l) => scoreTraLesion(state, l));
  const modality = TRA_MODALITIES.find((m) => m.value === state.modality)?.label;
  const algorithms = new Set(state.lesions.map((l) => (state.exclusion || l.exclusion ? null : traAlgorithm(l.treatment))).filter(Boolean));

  const lines = [
    "LIVER CT/MRI, TREATMENT RESPONSE ASSESSMENT",
    ...(state.exclusion ? [] : [`Classification: LI-RADS CT/MRI ${algorithms.size === 1 ? `${[...algorithms][0] === "radiation" ? "Radiation" : "Nonradiation"} ` : ""}TRA v2024`]),
    "",
  ];
  if (modality) lines.push(`MODALITY: ${modality}`);
  if (state.comparison.trim()) lines.push(`COMPARISON: ${state.comparison.trim()}`);
  if (state.combinedSystemic && algorithms.size > 0) lines.push("SYSTEMIC THERAPY: Yes");
  if (lines.at(-1) !== "") lines.push("");

  if (!state.exclusion) lines.push("FINDINGS:", ...scored.map((s, i) => findings(s, state, i + 1)), "");
  if (state.otherFindings.trim()) lines.push(`Other findings: ${state.otherFindings.trim()}`, "");
  lines.push("IMPRESSION:", generateTraImpression(state));
  return lines.join("\n");
}
