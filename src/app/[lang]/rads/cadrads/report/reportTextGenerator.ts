import { cadradsConflicts, CTP_RESULTS, HRP_FEATURES, isHighRiskPlaque, isValidCac, isValidSis, scoreCadrads, type CadradsResult, type Stenosis } from "@/lib/rads/cadrads";
import { toCadradsInput, type CadradsReportState } from "./types";

const STENOSIS_TEXT: Record<Exclude<Stenosis, "">, string> = {
  "0": "No visible coronary stenosis",
  "1-24": "Minimal stenosis (1-24%)",
  "25-49": "Mild stenosis (25-49%)",
  "50-69": "Moderate stenosis (50-69%)",
  "70-99": "Severe stenosis (70-99%)",
  "100": "Coronary occlusion (100%)",
  unreadable: "Stenosis cannot be graded; non-diagnostic study",
};

const PLAQUE_TEXT = { P1: "mild", P2: "moderate", P3: "severe", P4: "extensive" } as const;

/** Full English report. A field that was not entered is left out. */
export function generateCadradsReportText(state: CadradsReportState): string {
  const result = scoreCadrads(toCadradsInput(state));
  const lines = ["CORONARY CT ANGIOGRAPHY - CAD-RADS 2.0", ""];
  if (state.presentation) lines.push(`CLINICAL INFORMATION: ${state.presentation === "stable" ? "Stable" : "Acute"} chest pain.`);
  if (state.comparison.trim()) lines.push(`COMPARISON: ${state.comparison.trim()}`);
  lines.push("", "FINDINGS:", ...findings(state));
  if (state.otherFindings.trim()) lines.push(`Other cardiac and extracardiac findings: ${state.otherFindings.trim()}`);
  lines.push("", "IMPRESSION:", ...(state.impressionOverride === null ? impression(state, result) : [state.impressionOverride]));
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

/** The code with its meaning, the next step and every note that limits it, or nothing while there is no code. */
export function generateCadradsLine(state: CadradsReportState): string {
  const result = scoreCadrads(toCadradsInput(state));
  if (!result) return "";
  const m = result.management;
  return [`${result.code}.`, ...(m ? [`${m.interpretation}.`, ...m.investigation] : []), ...result.notes].join(" ");
}

/** Impression only: the code, what it means and the management considerations. */
export const generateCadradsImpression = (state: CadradsReportState) =>
  impression(state, scoreCadrads(toCadradsInput(state))).join("\n");

function impression(state: CadradsReportState, result: CadradsResult | null): string[] {
  if (!result) {
    const problem = cadradsConflicts(toCadradsInput(state)).length > 0 ? "Contradictory" : "Incomplete";
    return [`${problem} input: no CAD-RADS category assigned.`];
  }
  const m = result.management;
  if (!m) return [`${result.code}.`, ...result.notes.map((n) => `- ${n}`)];
  const setting = [...m.investigation, ...m.treatment].map((line) => `- ${line}`);
  return [`${result.code}. ${m.interpretation}.`, "Management considerations:", ...setting, ...result.notes.map((n) => `- ${n}`)];
}

function findings(state: CadradsReportState): string[] {
  const input = toCadradsInput(state);
  const { stenosis } = state;
  const lines: string[] = [];

  if (stenosis) {
    const where = state.location.trim() && stenosis !== "0" && stenosis !== "unreadable" ? `, ${state.location.trim()}` : "";
    lines.push(`Stenosis: ${STENOSIS_TEXT[stenosis]}${where}.`);
    const obstructive = stenosis === "50-69" || stenosis === "70-99";
    if (obstructive && state.leftMain === "yes") lines.push("Left main stenosis of 50% or more.");
    if (stenosis === "70-99" && state.leftMain !== "yes" && state.threeVessel === "yes") lines.push("Stenosis of 70% or more in three vessels.");
    if (stenosis === "70-99" && state.over90) lines.push("Stenosis exceeds 90%.");
    if (stenosis !== "unreadable" && state.nonDiagnosticSegment === "yes") lines.push("At least one segment is non-diagnostic.");
  }

  const measured = [
    input.cac !== null && isValidCac(input.cac) && `calcium score ${input.cac}`,
    input.sis !== null && isValidSis(input.sis) && `segment involvement score ${input.sis}`,
  ].filter(Boolean);
  const { plaqueVisual } = state;
  const visual =
    plaqueVisual === "" ? "" : plaqueVisual === "none" ? "no plaque" : plaqueVisual === "unreliable" ? "total burden cannot be assessed reliably" : `${PLAQUE_TEXT[plaqueVisual]} amount on visual estimate`;
  if (visual || measured.length) lines.push(`Plaque: ${[visual, ...measured].filter(Boolean).join(", ")}.`);

  const features = HRP_FEATURES.filter((f) => state.hrp[f.key]).map((f) => f.label.toLowerCase());
  if (features.length)
    lines.push(`High-risk plaque features: ${features.join(", ")}${isHighRiskPlaque(state.hrp) ? "" : " (one feature only; HRP needs two)"}.`);

  const mismatch =
    state.ischemiaMismatch === "false_positive"
      ? " No matching stenosis; read as false positive."
      : state.ischemiaMismatch === "indeterminate"
        ? " No matching stenosis; indeterminate."
        : "";
  if (state.ischemiaTest === "ctffr" && input.ctffr !== null && input.ctffr > 0 && input.ctffr <= 1)
    lines.push(input.ctffr <= 0.8 && mismatch ? `CT-FFR: value ${input.ctffr}.${mismatch}` : `CT-FFR: lesion-specific value ${input.ctffr}.`);
  if (state.ischemiaTest === "ctp" && state.ctp) {
    const abnormal = state.ctp !== "none" && state.ctp !== "fixed";
    lines.push(`Stress CT perfusion: ${CTP_RESULTS.find((o) => o.value === state.ctp)!.label.toLowerCase()}.${abnormal ? mismatch : ""}`);
  }
  if (state.ischemiaTest === "nondiagnostic") lines.push("CT-FFR or stress CT perfusion: non-diagnostic.");

  if (state.stent) lines.push("Coronary stent present.");
  if (state.graft) lines.push("Coronary artery bypass graft present.");
  if (state.exception) lines.push("Non-atherosclerotic coronary abnormality present.");
  return lines;
}
