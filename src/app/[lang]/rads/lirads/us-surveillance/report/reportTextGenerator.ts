import { LIRADS_SEGMENTS } from "@/lib/rads/lirads";
import { maxSize } from "@/lib/rads/measure";
import { US_VIS_SCORES, parseAfp, resolveAfp, scoreUsSurveillance, type UsSurveillanceResult } from "@/lib/rads/liradsUs";
import type { UsReportState } from "./types";

const resolvedAfp = (state: UsReportState) => resolveAfp(state.afp, parseAfp(state.afpValue));

export function scoreUsState(state: UsReportState): UsSurveillanceResult | null {
  return scoreUsSurveillance({ ...state, sizeMm: maxSize(state.sizeMm, "mm"), afp: resolvedAfp(state) });
}

const sentence = (text: string) => text.trim().replace(/\.$/, "");

function observationText(state: UsReportState): string {
  const { observation } = state;
  if (observation === "") return "";
  if (observation === "none") return "No focal observation";
  const size = maxSize(state.sizeMm, "mm");
  // Below 10 mm the area does not meet the definition of distortion (p. 16).
  const kind = observation === "distortion" && size !== null && size < 10 ? "not_benign" : observation;
  const name = {
    benign_only: "Definitely benign observation(s) only",
    not_benign: "Observation, not definitely benign",
    distortion: "Area of parenchymal distortion",
  }[kind];
  const segment = state.segment && LIRADS_SEGMENTS.find((s) => s.value === state.segment)!.label;
  return [name, segment, size && `${size} mm`, sentence(state.description)].filter(Boolean).join(", ");
}

function followUpText(state: UsReportState): string {
  const size = maxSize(state.sizeMm, "mm");
  if (!["not_benign", "distortion"].includes(state.observation) || size === null || size >= 10) return "";
  return {
    "": "",
    first: "First detected on this exam",
    one_stable: "First follow-up exam, still < 10 mm",
    two_stable: "Second consecutive follow-up exam, still < 10 mm",
  }[state.followUp];
}

function visText(state: UsReportState): string {
  const vis = US_VIS_SCORES.find((v) => v.value === state.vis);
  if (!vis) return "";
  const level = { A: "no or minimal limitations", B: "moderate limitations", C: "severe limitations" }[vis.value];
  const reason = state.vis === "A" ? "" : sentence(state.visReason);
  return `${vis.label}, ${level}${reason ? ` (${reason})` : ""}`;
}

const AFP_REMINDER = "Referring clinician to review AFP; a positive AFP changes this recommendation to diagnostic CT or MRI.";

export function generateUsImpression(state: UsReportState): string {
  const result = scoreUsState(state);
  if (!result) return "1. US category not assigned: findings incomplete.";
  if (result.kind === "not_applicable") return `1. LI-RADS US category not assigned. ${result.reason}`;
  const lines = [`US category: ${result.category} ${result.level}. ${result.rationale}`];
  const vis = visText(state);
  lines.push(vis ? `Visualization score: ${vis}.` : "Visualization score: not assigned.");
  if (result.management) {
    // AFP does not change the recommendation once the exam is US-3.
    const reminder = result.category !== "US-3" && resolvedAfp(state) === "" ? ` ${AFP_REMINDER}` : "";
    lines.push(`Recommendation: ${result.management}${reminder}`);
  }
  return lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
}

export function generateUsReport(state: UsReportState): string {
  // The findings are hidden for a patient outside the surveillance population, so they stay out of the report.
  const applies = state.population !== "not_high_risk";
  const lines = applies ? ["LIVER ULTRASOUND, HCC SURVEILLANCE", "Classification: LI-RADS US Surveillance v2024", ""] : ["LIVER ULTRASOUND", ""];
  if (state.liverDisease.trim()) lines.push(`HISTORY: ${state.liverDisease.trim()}`);
  if (state.comparison.trim()) lines.push(`COMPARISON: ${state.comparison.trim()}`);
  const afpValue = parseAfp(state.afpValue)?.text;
  const afp = [afpValue, { "": "", negative: "not positive", positive: "positive" }[resolvedAfp(state)]].filter(Boolean).join(", ");
  if (applies && afp) lines.push(`AFP: ${afp}`);
  if (lines.at(-1) !== "") lines.push("");

  if (applies || state.otherFindings.trim()) lines.push("FINDINGS:");
  const add = (label: string, text: string) => text && lines.push(`${label}: ${text}.`);
  if (applies) {
    add("Visualization", visText(state));
    add("Liver observation", observationText(state));
    add("Follow-up", followUpText(state));
  }
  if (applies && state.newThrombus) lines.push("Vessels: New thrombus in a portal or hepatic vein.");
  if (state.otherFindings.trim()) lines.push(`Other findings: ${state.otherFindings.trim()}`);
  if (lines.at(-1) !== "") lines.push("");
  lines.push("IMPRESSION:", generateUsImpression(state));
  return lines.join("\n");
}

/** The impression in one line. */
export function generateUsLine(state: UsReportState): string {
  return generateUsImpression(state).split("\n").map((l) => l.replace(/^\d+\. /, "")).join(" ");
}
