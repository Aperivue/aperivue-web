import type { BiRadsReportState, BiRadsLesion } from "./types";
import { BIRADS_INDICATIONS } from "./types";
import {
  TISSUE_FIELDS,
  describeExtraLines,
  describeField,
  describeFinding,
  describeLocation,
  getCategoryInfo,
  hasCategoryConflict,
  isValidSize,
} from "@/lib/rads/birads";

// ── Main generator ────────────────────────────────────────────────────────

export function generateBiRadsReportText(state: BiRadsReportState): string {
  const lines: string[] = [];
  const modalityLabel =
    state.modality === "mammo"
      ? "MAMMOGRAPHY"
      : state.modality === "mri"
        ? "BREAST MRI"
        : "BREAST ULTRASOUND";

  lines.push(modalityLabel);
  lines.push("");

  // Clinical info
  const ind = formatIndication(state);
  if (ind) lines.push(`CLINICAL INDICATION: ${ind}`);
  if (state.clinicalInfo.comparison) lines.push(`COMPARISON: ${state.clinicalInfo.comparison}`);
  if (ind || state.clinicalInfo.comparison) lines.push("");
  lines.push("FINDINGS:");
  lines.push("");

  // Breast tissue: only what was selected
  const tissue = TISSUE_FIELDS[state.modality].flatMap((field) => {
    const text = describeField(field, state.tissue[state.modality]);
    return text ? [`${field.label}: ${text}.`] : [];
  });
  if (tissue.length > 0) lines.push(...tissue, "");

  // Lesions
  if (state.lesions.length === 0) {
    lines.push("No significant finding identified.");
  } else {
    state.lesions.forEach((lesion, idx) => {
      lines.push(formatLesionBlock(lesion, idx + 1, state.modality));
      lines.push("");
    });
  }

  // Other findings
  if (state.otherFindings.trim()) {
    lines.push(`Additional Findings: ${state.otherFindings.trim()}`);
    lines.push("");
  }

  // Impression
  lines.push("IMPRESSION:");
  const impression = state.impressionOverride ?? generateAutoImpression(state);
  lines.push(impression);

  return lines.join("\n");
}

// ── Auto-impression ───────────────────────────────────────────────────────

export function generateAutoImpression(state: BiRadsReportState): string {
  if (!state.lesions.some((l) => l.selectedCategory[state.modality])) {
    return "No BI-RADS category selected. Select a category to complete the impression.";
  }

  const items = state.lesions.map((lesion, idx) => {
    const locParts = formatLocationAndSize(lesion, state.modality);
    const descriptor = impressionFinding(lesion, state.modality);

    return `${idx + 1}. ${lesion.label}${locParts ? ` (${locParts})` : ""}${descriptor ? ` — ${descriptor}` : ""}. ${assessment(lesion, state.modality)}`;
  });

  return items.join("\n");
}

/** The finding, with the features named when they are the finding itself or the state of an implant. */
function impressionFinding(lesion: BiRadsLesion, modality: BiRadsReportState["modality"]): string {
  const type = lesion.findingType[modality];
  const finding = describeFinding(modality, type, lesion.descriptors[modality]);
  const extra = describeExtraLines(modality, type, lesion.descriptors[modality]);
  if (type === "associated_only" && extra.length > 0) return extra.join(". ");
  return type === "implant" ? [finding, ...extra].join(". ") : finding;
}

function assessment(lesion: BiRadsLesion, modality: BiRadsReportState["modality"]): string {
  const category = lesion.selectedCategory[modality];
  // The screen explains a conflict; the report only leaves the assessment open.
  if (!category || hasCategoryConflict(lesion.findingType[modality], category)) return "BI-RADS category pending.";
  const info = getCategoryInfo(category, modality);
  return `${info.label} (${info.level}). ${info.management}`;
}

/** What an impression is based on. It names the modality, because two empty examinations read the same. */
export function impressionSource(state: BiRadsReportState): string {
  return [state.modality, ...state.lesions.map((l, i) => formatLesionBlock(l, i + 1, state.modality)), state.otherFindings.trim()].join("\n");
}

/** An edited impression that was written before the findings or the modality changed. */
export function isImpressionOutdated(state: BiRadsReportState): boolean {
  return state.impressionOverride !== null && state.impressionBasis !== impressionSource(state);
}

// ── Helpers ───────────────────────────────────────────────────────────────

function formatIndication(state: BiRadsReportState): string {
  const { indication, customIndication } = state.clinicalInfo;
  if (!indication) return "";
  if (indication === "other") return customIndication || "Other";
  return BIRADS_INDICATIONS.find((i) => i.value === indication)?.label ?? indication;
}

function formatLocationAndSize(lesion: BiRadsLesion, modality: BiRadsReportState["modality"]): string {
  // Without a finding there is nothing to locate or measure; only the side still means something.
  if (lesion.findingType[modality] === "no_finding") {
    return describeLocation({ laterality: lesion.laterality, position: "", depth: "", distanceFromNippleCm: "" });
  }
  return [describeLocation(lesion), formatSize(lesion, modality)].filter(Boolean).join(", ");
}

function formatSize(lesion: BiRadsLesion, modality: BiRadsReportState["modality"]): string {
  // US: mm. Mammo and MRI: cm.
  const unit = modality === "us" ? "mm" : "cm";
  const dims = lesion.size[modality].filter(isValidSize);
  if (dims.length === 0) return "";
  return dims.join(" x ") + " " + unit;
}

function formatLesionBlock(
  lesion: BiRadsLesion,
  num: number,
  modality: BiRadsReportState["modality"],
): string {
  const lines: string[] = [];
  const locParts = formatLocationAndSize(lesion, modality);

  lines.push(`${num}. ${lesion.label}${locParts ? ` (${locParts})` : ""}:`);

  const descriptor = describeFinding(modality, lesion.findingType[modality], lesion.descriptors[modality]);
  if (descriptor) lines.push(`   ${descriptor}.`);

  for (const line of describeExtraLines(modality, lesion.findingType[modality], lesion.descriptors[modality])) {
    lines.push(`   ${line}.`);
  }

  // BI-RADS category
  const category = lesion.selectedCategory[modality];
  if (category && hasCategoryConflict(lesion.findingType[modality], category)) {
    lines.push("   BI-RADS category pending.");
  } else if (category) {
    const info = getCategoryInfo(category, modality);
    lines.push(`   ${info.label} — ${info.level}. Malignancy risk: ${info.malignancyRisk}.`);
    lines.push(`   Management: ${info.management}`);
  }

  if (lesion.notes.trim()) {
    lines.push(`   Note: ${lesion.notes.trim()}`);
  }

  return lines.join("\n");
}
