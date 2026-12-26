import { isCradsPolypSize, scoreCrads, visibleCradsInput } from "@/lib/rads/crads";
import { BENIGN_COLONIC_FINDINGS, COLON_SEGMENTS, type ColonSegment, type CradsReportInput } from "./types";

const QUALITY_TEXT = {
  adequate: "Adequate.",
  preparation: "Inadequate preparation. Lesions ≥10 mm cannot be excluded.",
  insufflation: "Inadequate insufflation. At least one segment is collapsed on both views.",
  awaiting_prior: "Prior studies are awaited for comparison.",
} as const;

const DIVERTICULAR_TEXT = {
  none: "No mass-like diverticular area.",
  likely_benign: "Mass-like diverticular area, likely benign",
  uncertain: "Mass-like diverticular area, uncertain but probably benign",
  high_concern: "Mass-like diverticular area with high concern for malignancy",
} as const;

/** English report for PACS. A field that was not entered is left out. */
export function generateCradsReportText(report: CradsReportInput): string {
  const lines = ["CT COLONOGRAPHY: C-RADS v2023"];
  if (report.comparison.trim()) lines.push(`COMPARISON: ${report.comparison.trim()}`);
  const colon = colonLines(report);
  if (colon.length > 0) lines.push("", "COLONIC FINDINGS:", ...colon);
  if (report.extracolonicFindings.trim()) lines.push("", "EXTRACOLONIC FINDINGS:", report.extracolonicFindings.trim());
  lines.push("", "IMPRESSION:", report.impressionOverride ?? generateCradsImpression(report));
  return lines.join("\n");
}

export function generateCradsImpression(report: CradsReportInput): string {
  const { colonic, extracolonic } = scoreCrads(report);
  if (!colonic && !extracolonic) return "Incomplete input. No C-RADS category is given.";
  const first = colonic
    ? [`C-RADS ${colonic.category}: ${colonic.meaning}.`, ...colonic.rationale, `Recommendation: ${colonic.management}`, ...colonic.notes]
    : ["Colonic findings: incomplete input. No C category is given."];
  const second = extracolonic
    ? [`C-RADS ${extracolonic.category}: ${extracolonic.meaning}.`, extracolonic.management]
    : ["Extracolonic findings: no E category entered."];
  return [`1. ${first.join(" ")}`, `2. ${second.filter(Boolean).join(" ")}`].join("\n");
}

const place = (segment: ColonSegment) => {
  const label = COLON_SEGMENTS.find((s) => s.value === segment)?.label.toLowerCase();
  return label ? ` in the ${label}` : "";
};

function colonLines(report: CradsReportInput): string[] {
  const r = visibleCradsInput(report);
  const lines: string[] = [];
  if (r.quality) lines.push(`Study quality: ${QUALITY_TEXT[r.quality]}`);
  if (r.malignantMass) lines.push(r.malignantMass === "yes" ? `Malignant-appearing mass${place(report.massSegment)}.` : "No malignant-appearing mass.");
  if (r.polyps === "none") lines.push("No polyp ≥6 mm.");
  if (r.polyps === "present") lines.push(...polypLines(report));
  if (r.subepithelial) lines.push(r.subepithelial === "yes" ? `Subepithelial lesion ≥10 mm${place(report.subepithelialSegment)}.` : "No subepithelial lesion ≥10 mm.");
  if (r.diverticular)
    lines.push(r.diverticular === "none" ? DIVERTICULAR_TEXT.none : `${DIVERTICULAR_TEXT[r.diverticular]}${place(report.diverticularSegment)}.`);
  const benign = BENIGN_COLONIC_FINDINGS.filter((b) => report.benign.includes(b.value)).map((b) => b.label.toLowerCase());
  if (benign.length > 0) lines.push(`Benign findings: ${benign.join(", ")}.`);
  return lines;
}

function polypLines(report: CradsReportInput): string[] {
  const r = visibleCradsInput(report);
  // A size that cannot be right is left out rather than printed.
  if (r.polypMm === null || !isCradsPolypSize(r.polypMm)) return [];
  const view = report.measuredOn === "mpr" ? " on 2D MPR" : report.measuredOn === "3d" ? " on 3D view" : "";
  const kind = r.polypMm >= 30 ? "lesion" : "polyp";
  const subject = r.polypCount === "1" ? "Polyp" : `Largest ${kind}`;
  const lines = [`${subject}: ${[r.morphology, `${r.polypMm} mm${view}${place(report.polypSegment)}`].filter(Boolean).join(", ")}.`];
  if (r.polypCount) lines.push(`Number of polyps of 6–9 mm: ${r.polypCount === "3+" ? "3 or more" : r.polypCount}.`);
  // "No" also means that there was no such polyp, so only growth is printed.
  if (r.grownC2a === "yes") lines.push("Unequivocal growth of a polyp previously categorized as C2a.");
  return lines;
}
