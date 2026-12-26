/** What the report of a point score needs beside its lesions. "" and null mean not entered. */
export interface ScoreReportForm<L> {
  lesions: L[];
  activeLesionId: string;
  comparison: string;
  otherFindings: string;
  impressionOverride: string | null;
}

/** Report text of one lesion. */
export interface LesionText {
  /** Place of the lesion, "" when it is not entered. */
  place: string;
  /** Sentences for the findings that were entered. */
  findings: string[];
  /** Points per component and the total, "" while there is no score. */
  points: string;
  /** The score and the advice, or why there is no score. */
  conclusion: string;
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Lesions with an entry, numbered by their position in the form so that both parts of the report agree. */
function entered(lesions: LesionText[]) {
  return lesions.flatMap((lesion, i) => {
    if (!lesion.place && lesion.findings.length === 0) return [];
    const name = lesion.place ? capital(lesion.place) : lesions.length > 1 ? `Lesion ${i + 1}` : "Lesion";
    return [{ ...lesion, head: `${lesions.length > 1 ? `${i + 1}. ` : ""}${name}:` }];
  });
}

export function scoreImpression(lesions: LesionText[], incomplete: string): string {
  return entered(lesions).map((l) => `${l.head} ${l.conclusion}`).join("\n") || incomplete;
}

/** English report for PACS. A field that was not entered is left out. */
export function scoreReport<L>(title: string, form: ScoreReportForm<L>, lesions: LesionText[], impression: string): string {
  const lines = [title];
  if (form.comparison.trim()) lines.push(`COMPARISON: ${form.comparison.trim()}`);
  const findings = entered(lesions).flatMap((l) => [
    [l.head, ...l.findings.map((f) => `${f}.`)].join(" "),
    ...(l.points ? [`   ${l.points}`] : []),
  ]);
  if (form.otherFindings.trim()) findings.push(`Other findings: ${form.otherFindings.trim()}`);
  if (findings.length > 0) lines.push("", "FINDINGS:", ...findings);
  lines.push("", "IMPRESSION:", form.impressionOverride ?? impression);
  return lines.join("\n");
}

/** "Location 1 + pain 3 = 4/18". */
export function pointsLine(points: { label: string; points: number }[], total: number, max: number): string {
  return `${capital(points.map((p) => `${p.label.toLowerCase()} ${p.points}`).join(" + "))} = ${total}/${max}.`;
}

export const notScored = (name: string, missing: string[]) =>
  `${name} not given. Not entered: ${missing.map((m) => m.toLowerCase()).join(", ")}.`;
