import { roundMm } from "@/lib/rads/fleischner";
import { meanSize, parseSizes } from "@/lib/rads/measure";
import { FLEISCHNER_LOCATIONS, scoreForm, sizeProblem, toFleischnerInput, type FleischnerForm } from "./types";

const TYPE_TEXT = { solid: "solid", part_solid: "part-solid", ground_glass: "pure ground-glass" } as const;

/** English report for PACS. A field that was not entered is left out. */
export function generateFleischnerReportText(form: FleischnerForm): string {
  const lines = ["CHEST CT: PULMONARY NODULE ASSESSMENT, FLEISCHNER SOCIETY 2017"];
  if (form.comparison.trim()) lines.push(`COMPARISON: ${form.comparison.trim()}`);
  const findings = findingLines(form);
  if (form.otherFindings.trim()) findings.push(`Other findings: ${form.otherFindings.trim()}`);
  if (findings.length > 0) lines.push("", "FINDINGS:", ...findings);
  lines.push("", "IMPRESSION:", form.impressionOverride ?? generateFleischnerImpression(form));
  return lines.join("\n");
}

/** An edited impression is dropped once new findings change what it was based on. */
export function editForm(state: FleischnerForm, patch: Partial<FleischnerForm>): FleischnerForm {
  const next = { ...state, ...patch };
  const outdated = state.impressionOverride !== null && generateFleischnerImpression(next) !== generateFleischnerImpression(state);
  return outdated ? { ...next, impressionOverride: null } : next;
}

export function generateFleischnerImpression(form: FleischnerForm): string {
  const result = scoreForm(form);
  if (!result) return "Incomplete input. No Fleischner Society 2017 recommendation is given.";
  if (!result.applies) return `${result.rationale} The Fleischner Society 2017 guideline does not apply. ${result.recommendation}`;
  return [
    result.rationale,
    `Fleischner Society 2017 recommendation: ${result.recommendation}`,
    result.note,
  ].filter(Boolean).join("\n");
}

/** "8 x 6 mm (mean 7 mm)", or "mean diameter 7 mm" when only one number was typed. */
function sizeText(text: string): string {
  const mean = meanSize(text);
  if (mean === null) return "";
  const axes = parseSizes(text).slice(0, 2);
  return axes.length === 2 ? `${axes.join(" x ")} mm (mean ${roundMm(mean)} mm)` : `mean diameter ${roundMm(mean)} mm`;
}

function findingLines(form: FleischnerForm): string[] {
  const input = toFleischnerInput(form);
  const type = form.type && TYPE_TEXT[form.type];
  const place = FLEISCHNER_LOCATIONS.find((l) => l.value === form.location)?.label.toLowerCase();
  // Sizes that cannot be right are left out rather than printed.
  const problem = sizeProblem(form)?.field;
  const size = problem === "size" ? "" : sizeText(form.size);
  if (!type && !place && !size) return [];

  const subject = form.count === "multiple" ? "Multiple pulmonary nodules. Most suspicious nodule:" : "Pulmonary nodule:";
  const lines = [`${subject} ${[type, place && `in the ${place}`, size].filter(Boolean).join(", ")}.`];
  if (input.solidMm !== null && !problem) lines.push(`Solid component: ${sizeText(form.solidSize)}.`);
  if (input.suspicious)
    lines.push(input.suspicious === "yes" ? "Lobulated margin or cystic component present." : "No lobulated margin or cystic component.");
  if (input.otherSixMm)
    lines.push(input.otherSixMm === "yes" ? "At least one other nodule is 6 mm or larger." : "No other nodule is 6 mm or larger.");
  if (input.risk) lines.push(`Clinical risk of lung cancer: ${input.risk}.`);
  return lines;
}
