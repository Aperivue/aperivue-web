import type { LungReportState, ScoredLungNodule } from "./types";
import { LUNG_INDICATIONS } from "./types";
import { LUNG_NODULE_LOCATIONS, NO_SUSPICIOUS_FEATURES, SPECIAL_CATEGORIES, meanDiameterMm, scoreLungRads } from "@/lib/rads/lungrads";

/**
 * A report needs a category 0 or 1 choice, or a scored result for every nodule.
 * Untouched inputs are not a negative study. A typed impression also counts, so
 * that a nodule the table does not classify can still be reported.
 */
export function isLungReportReady(state: LungReportState, scored: ScoredLungNodule[]): boolean {
  return (
    state.specialCategory !== "" ||
    (scored.length > 0 && scored.every((sn) => sn.result !== null)) ||
    !!state.impressionOverride?.trim()
  );
}

/** Returns an empty string until the report is ready. */
export function generateLungReportText(state: LungReportState, scored: ScoredLungNodule[]): string {
  if (!isLungReportReady(state, scored)) return "";

  const lines: string[] = [];

  lines.push("LOW-DOSE CHEST CT — LUNG CANCER SCREENING");
  lines.push("");

  // Clinical info
  const ind = formatIndication(state);
  if (ind) lines.push(`CLINICAL INDICATION: ${ind}`);
  const smoking = formatSmoking(state);
  if (smoking) lines.push(`SMOKING HISTORY: ${smoking}`);
  // Nothing entered is not the same as no prior exam.
  if (state.clinicalInfo.comparison) lines.push(`COMPARISON: ${state.clinicalInfo.comparison}`);
  lines.push("");
  lines.push("FINDINGS:");
  lines.push("");

  // Special category
  if (state.specialCategory) {
    const spec = SPECIAL_CATEGORIES.find((s) => s.value === state.specialCategory);
    if (spec) {
      lines.push(`Lung-RADS Category ${spec.category}: ${spec.label}.`);
      lines.push("");
    }
  }

  // Nodules
  if (!state.specialCategory) {
    lines.push("Pulmonary Nodules:");
    scored.forEach((sn, idx) => {
      lines.push(formatNoduleLine(sn, idx + 1));
    });
    lines.push("");
  }

  // Mediastinum
  const mediastinum = formatMediastinum(state, scored);
  if (mediastinum) {
    lines.push(mediastinum);
    lines.push("");
  }

  // Other findings
  if (state.otherFindings.trim()) {
    lines.push(`Other Findings: ${state.otherFindings.trim()}`);
    lines.push("");
  }

  // Impression
  lines.push("IMPRESSION:");
  const impression = state.impressionOverride ?? generateAutoImpression(state, scored);
  lines.push(impression);

  return lines.join("\n");
}

// ── Auto-impression ───────────────────────────────────────────────────────

/** Returns an empty string until every nodule is scored or a category 0 or 1 choice is made. */
export function generateAutoImpression(state: LungReportState, scored: ScoredLungNodule[]): string {
  if (!isLungReportReady({ ...state, impressionOverride: null }, scored)) return "";

  const items: string[] = [];
  let num = 1;

  // Special category impression
  if (state.specialCategory) {
    const spec = SPECIAL_CATEGORIES.find((s) => s.value === state.specialCategory);
    if (spec) {
      const result = scoreLungRads({
        specialCategory: state.specialCategory,
        noduleType: "",
        scanType: "baseline",
        sizeMm: null,
        solidComponentMm: null,
        priorCategory: "",
        priorSizeMm: null,
        priorSolidMm: null, solidGrew: "",
        suspicious: NO_SUSPICIOUS_FEATURES,
        significantFinding: state.significantFinding,
      });
      if (result) {
        items.push(`${num}. ${result.displayCategory} (${result.level}). ${result.recommendation}`);
        num++;
      }
    }
  } else {
    // Nodule impressions — sort by highest category
    const sortedScored = [...scored].sort((a, b) => {
      const order = ["1", "2", "3", "4A", "4B", "4X"];
      const ai = order.indexOf(a.result?.category ?? "1");
      const bi = order.indexOf(b.result?.category ?? "1");
      return bi - ai; // highest first
    });

    // The exam has one category: that of the nodule with the highest suspicion (Note 1).
    const highest = sortedScored[0]?.result;
    if (highest && sortedScored.length > 1) {
      items.push(`${num}. Exam category: ${highest.displayCategory} (${highest.level}), from the nodule with the highest category.`);
      num++;
    }

    sortedScored.forEach((sn) => {
      if (!sn.result) return;
      const loc = locLabel(sn.nodule.location);
      const size = sn.sizeMmNum ? `${sn.sizeMmNum} mm` : "";
      const where = [loc, size].filter(Boolean).join(", ");
      const cat = sn.result.displayCategory;
      const level = sn.result.level;
      const rec = sn.result.recommendation;
      items.push(`${num}. ${sn.nodule.label}${where ? ` (${where})` : ""}: ${cat} (${level}). ${rec}`);
      num++;
    });
  }

  if (state.mediastinum.lymphNodeStatus === "abnormal") {
    items.push(`${num}. Mediastinal/hilar lymphadenopathy. Correlate clinically.`);
    num++;
  }

  if (state.significantFinding) {
    items.push(`${num}. S modifier: clinically significant or potentially significant finding unrelated to lung cancer. Manage as appropriate to the specific finding.`);
    num++;
  }

  return items.join("\n");
}

// ── Helpers ───────────────────────────────────────────────────────────────

function formatIndication(state: LungReportState): string {
  const { indication, customIndication } = state.clinicalInfo;
  if (!indication) return "";
  if (indication === "other") return customIndication || "Other";
  return LUNG_INDICATIONS.find((i) => i.value === indication)?.label ?? indication;
}

function formatSmoking(state: LungReportState): string {
  const { packYears, smokingStatus } = state.clinicalInfo;
  const parts: string[] = [];
  if (smokingStatus) {
    const statusMap: Record<string, string> = {
      current: "Current smoker",
      former: "Former smoker",
      never: "Never smoker",
    };
    parts.push(statusMap[smokingStatus] ?? smokingStatus);
  }
  if (packYears) parts.push(`${packYears} pack-years`);
  return parts.join(", ");
}

function formatNoduleLine(sn: ScoredLungNodule, num: number): string {
  const n = sn.nodule;
  const loc = locLabel(n.location);
  const sizeStr = sn.sizeMmNum ? `${sn.sizeMmNum} mm` : "";
  const where = [loc, sizeStr].filter(Boolean).join(", ");
  const header = `${num}. ${n.label}${where ? ` (${where})` : ""}:`;

  const desc = sn.featureDescription;
  const parts = [header];
  if (desc) parts.push(`   ${desc}.`);
  const prior = meanDiameterMm(n.priorSizeMm);
  if (prior && ["growing", "slow_growing", "stable"].includes(n.scanType)) {
    parts.push(`   Prior size: ${prior} mm.`);
  }
  const priorSolid = meanDiameterMm(n.priorSolidMm);
  if (priorSolid) parts.push(`   Prior solid component: ${priorSolid} mm.`);
  if (sn.result) {
    const r = sn.result;
    parts.push(`   ${r.displayCategory} (${r.level}).`);
    parts.push(`   Recommendation: ${r.recommendation}`);
  }

  return parts.join("\n");
}

/** Empty when nothing was entered: an unopened section is not a negative finding. */
function formatMediastinum(state: LungReportState, scored: ScoredLungNodule[]): string {
  const m = state.mediastinum;
  const parts: string[] = [];
  const nodule4x = !state.specialCategory && scored.some((sn) => sn.nodule.suspicious.lymphadenopathy);
  if (m.lymphNodeStatus === "abnormal") {
    parts.push("Mediastinal/hilar lymphadenopathy noted.");
    if (m.lymphNodes.trim()) parts.push(m.lymphNodes.trim());
  } else if (nodule4x) {
    parts.push("Lymphadenopathy, recorded as a suspicious feature above.");
  } else if (m.lymphNodeStatus === "normal") {
    parts.push("No significant mediastinal or hilar lymphadenopathy.");
  }
  if (m.other.trim()) parts.push(m.other.trim());
  return parts.length > 0 ? ["Mediastinum:", ...parts].join("\n") : "";
}

function locLabel(loc: string): string {
  if (!loc) return "";
  return LUNG_NODULE_LOCATIONS.find((l) => l.value === loc)?.label ?? "";
}
