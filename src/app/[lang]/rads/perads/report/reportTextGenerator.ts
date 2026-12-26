import { PERADS_EXCEPTIONS, rvLvRatioText, scorePerads } from "@/lib/rads/perads";
import { PERADS_SIGNS, readRvLv, type PeradsForm } from "./types";

const EXAM_TEXT = { ct: "CT PULMONARY ANGIOGRAPHY", mr: "MR PULMONARY ANGIOGRAPHY" } as const;

const QUALITY_TEXT = {
  optimal: "Optimal. The pulmonary arteries can be assessed to the subsegmental level.",
  limited: "Limited. The segmental or subsegmental arteries cannot be fully assessed.",
  nondiagnostic: "Nondiagnostic at the level of the main or lobar arteries.",
} as const;

const LOCATION_TEXT = {
  none: "No acute PE identified.",
  subsegmental: "Acute PE, most proximal in a subsegmental artery.",
  segmental: "Acute PE, most proximal in a segmental artery.",
  lobar: "Acute PE, most proximal in a lobar or interlobar artery.",
  central: "Acute PE, most proximal in the main, right or left pulmonary artery.",
} as const;

const RV_TEXT = { no: "RV/LV ratio <1.0.", yes: "RV enlargement, RV/LV ratio ≥1.0.", not_assessed: "RV size not assessed." } as const;

/** English report for PACS. A field that was not entered is left out. */
export function generatePeradsReportText(form: PeradsForm): string {
  const lines = [`${EXAM_TEXT[form.exam]}: PE-RADS v2026`];
  if (form.comparison.trim()) lines.push(`COMPARISON: ${form.comparison.trim()}`);
  const findings = findingLines(form);
  if (findings.length > 0) lines.push("", "FINDINGS:", ...findings);
  lines.push("", "IMPRESSION:", form.impressionOverride ?? generatePeradsImpression(form));
  return lines.join("\n");
}

export function generatePeradsImpression(form: PeradsForm): string {
  const result = scorePerads(form);
  if (!result) return "Incomplete input. No PE-RADS category is given.";
  // The first reason repeats the meaning, except where it says what could not be assessed.
  const reasons = result.grade === "0L" || result.grade === "N" ? result.rationale : result.rationale.slice(1);
  const items = [
    [`PE-RADS ${result.category}: ${result.meaning}.`, ...reasons.map((r) => (r === "Filling defect that is not acute PE." ? exceptionText(form) : r))].join(" "),
    [...result.management, ...result.investigations].join(" "),
  ];
  return items.map((item, i) => `${i + 1}. ${i === 1 ? "Management considerations: " : ""}${item}`).join("\n");
}

function findingLines(form: PeradsForm): string[] {
  const lines: string[] = [];
  if (form.quality) lines.push(`Image quality: ${QUALITY_TEXT[form.quality]}`);
  if (form.location) lines.push(`Pulmonary arteries: ${[LOCATION_TEXT[form.location], sentence(form.clotDetails)].filter(Boolean).join(" ")}`);
  if (form.exception === "none") lines.push("No other filling defect in the pulmonary arteries.");
  else if (form.exception) lines.push(exceptionText(form));
  if (form.rv) {
    const read = readRvLv(form.rvLv);
    lines.push("rv" in read
      ? `Right ventricle: ${form.rv === "yes" ? "enlarged" : "not enlarged"}, RV ${read.rv} mm, LV ${read.lv} mm, RV/LV ratio ${rvLvRatioText(read.rv, read.lv)}.`
      : `Right ventricle: ${RV_TEXT[form.rv]}`);
  }
  if (form.thrombus)
    lines.push(form.thrombus === "yes"
      ? `Right heart: definite thrombus in the right atrium or right ventricle${form.crossesPfo === "yes" ? ", crossing a patent foramen ovale" : ""}.`
      : "Right heart: no definite thrombus identified.");
  const signs = PERADS_SIGNS.filter((s) => form.signs.includes(s.value)).map((s) => s.label);
  if (signs.length > 0) lines.push(`Other signs: ${signs.join("; ")}.`);
  if (form.otherFindings.trim()) lines.push(`Other findings: ${form.otherFindings.trim()}`);
  return lines;
}

function exceptionText({ exception, exceptionDetails }: PeradsForm): string {
  const label = PERADS_EXCEPTIONS.find((e) => e.value === exception)?.label;
  const kind = label && exception !== "other" ? `, presumed type: ${label.toLowerCase()}` : "";
  return [`Filling defect that is not acute PE${kind}.`, sentence(exceptionDetails)].filter(Boolean).join(" ");
}

const sentence = (text: string) => (text.trim() ? text.trim().replace(/\.?$/, ".") : "");
