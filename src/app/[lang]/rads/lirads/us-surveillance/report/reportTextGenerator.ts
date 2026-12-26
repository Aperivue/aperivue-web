import { LIRADS_SEGMENTS } from "@/lib/rads/lirads";
import { maxSize } from "@/lib/rads/measure";
import { US_VIS_SCORES, scoreUsSurveillance, type UsSurveillanceResult } from "@/lib/rads/liradsUs";
import type { UsReportState } from "./types";

export function scoreUsState(state: UsReportState): UsSurveillanceResult | null {
  return scoreUsSurveillance({ ...state, sizeMm: maxSize(state.sizeMm) });
}

const sentence = (text: string) => text.trim().replace(/\.$/, "");

function observationText(state: UsReportState): string {
  const { observation } = state;
  if (observation === "") return "";
  if (observation === "none") return "No focal observation";
  const name = {
    benign_only: "Definitely benign observation(s) only",
    not_benign: "Observation, not definitely benign",
    distortion: "Area of parenchymal distortion",
  }[observation];
  const size = maxSize(state.sizeMm);
  const segment = state.segment && LIRADS_SEGMENTS.find((s) => s.value === state.segment)!.label;
  return [name, segment, size && `${size} mm`, sentence(state.description)].filter(Boolean).join(", ");
}

function followUpText(state: UsReportState): string {
  const size = maxSize(state.sizeMm);
  if (state.observation !== "not_benign" || size === null || size >= 10) return "";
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
    const reminder = result.category !== "US-3" && state.afp === "" ? ` ${AFP_REMINDER}` : "";
    lines.push(`Recommendation: ${result.management}${reminder}`);
  }
  return lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
}

export function generateUsReport(state: UsReportState): string {
  const lines = ["LIVER ULTRASOUND, HCC SURVEILLANCE", "Classification: LI-RADS US Surveillance v2024", ""];
  if (state.liverDisease.trim()) lines.push(`HISTORY: ${state.liverDisease.trim()}`);
  if (state.comparison.trim()) lines.push(`COMPARISON: ${state.comparison.trim()}`);
  const afpValue = maxSize(state.afpValue);
  const afp = [afpValue && `${afpValue} ng/mL`, { "": "", negative: "not positive", positive: "positive" }[state.afp]].filter(Boolean).join(", ");
  if (afp) lines.push(`AFP: ${afp}`);
  if (lines.at(-1) !== "") lines.push("");

  lines.push("FINDINGS:");
  const add = (label: string, text: string) => text && lines.push(`${label}: ${text}.`);
  add("Visualization", visText(state));
  add("Liver observation", observationText(state));
  add("Follow-up", followUpText(state));
  if (state.newThrombus) lines.push("Vessels: New thrombus in a portal or hepatic vein.");
  if (state.otherFindings.trim()) lines.push(`Other findings: ${state.otherFindings.trim()}`);
  lines.push("", "IMPRESSION:", generateUsImpression(state));
  return lines.join("\n");
}

/** The impression in one line. */
export function generateUsLine(state: UsReportState): string {
  return generateUsImpression(state).split("\n").map((l) => l.replace(/^\d+\. /, "")).join(" ");
}
