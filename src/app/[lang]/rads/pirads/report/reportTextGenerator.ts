import type { PiradsReportState, ScoredPiradsLesion } from "./types";
import { PIRADS_INDICATIONS } from "./types";
import { PIRADS_STAGING_ONLY, PROSTATE_SIDES, PROSTATE_LEVELS, isPiradsStagingOnly } from "@/lib/rads/pirads";

/** v2.1 p. 15 asks for this limitation in the report. */
const NO_DWI_NOTE = "Assessed without adequate DWI, which is a substantial limitation.";

export function generatePiradsReportText(
  state: PiradsReportState,
  scored: ScoredPiradsLesion[],
): string {
  const lines: string[] = [];

  const bp = state.protocol === "bp";
  // The reader chooses the protocol; a DCE answer other than "unavailable" shows that DCE was read.
  const noDce =
    !bp &&
    scored.some((s) => s.input.dce === "unavailable") &&
    !scored.some((s) => s.input.dce === "positive" || s.input.dce === "negative");
  // An inadequate DWI series must not be listed as if it had been read. A lesion without a DWI answer yet
  // says nothing about the series.
  const noDwi =
    scored.some((s) => s.input.dwi === "X") && scored.every((s) => s.input.dwi === "X" || s.input.dwi === null);
  lines.push(`${noDwi ? "" : bp ? "BIPARAMETRIC " : noDce ? "" : "MULTIPARAMETRIC "}MRI OF THE PROSTATE — PI-RADS v2.1`);
  lines.push("");
  lines.push(
    noDwi
      ? bp || noDce
        ? "TECHNIQUE: MRI with T2-weighted imaging. Diffusion-weighted and dynamic contrast-enhanced imaging inadequate or absent."
        : "TECHNIQUE: MRI with T2-weighted and dynamic contrast-enhanced imaging. Diffusion-weighted imaging inadequate or absent."
      : bp
      ? "TECHNIQUE: Biparametric MRI (T2-weighted and diffusion-weighted imaging, without dynamic contrast-enhanced imaging)."
      : noDce
        ? "TECHNIQUE: MRI with T2-weighted and diffusion-weighted imaging. Dynamic contrast-enhanced imaging unavailable or inadequate."
        : "TECHNIQUE: Multiparametric MRI (T2-weighted, diffusion-weighted, and dynamic contrast-enhanced imaging).",
  );

  const ind = formatIndication(state);
  if (ind) lines.push(`CLINICAL INDICATION: ${ind}`);
  const psaLine = formatPsa(state);
  if (psaLine) lines.push(psaLine);
  // Nothing entered is not the same as no prior exam.
  if (state.clinicalInfo.comparison) lines.push(`COMPARISON: ${state.clinicalInfo.comparison}`);

  lines.push("");
  lines.push("FINDINGS:");
  lines.push("");
  lines.push("Prostate lesions:");
  if (scored.length === 0) {
    lines.push("No discrete lesion identified.");
  } else {
    scored.forEach((sn, idx) => lines.push(formatLesionLine(sn, idx + 1)));
  }
  lines.push("");

  if (state.otherFindings.trim()) {
    lines.push(`Other Findings: ${state.otherFindings.trim()}`);
    lines.push("");
  }

  lines.push("IMPRESSION:");
  lines.push(state.impressionOverride ?? generateAutoImpression(state, scored));

  return lines.join("\n");
}

export function generateAutoImpression(
  state: PiradsReportState,
  scored: ScoredPiradsLesion[],
): string {
  const items: string[] = [];
  let num = 1;

  // Index lesion = highest PI-RADS; ties broken by extraprostatic extension,
  // then by larger size (PI-RADS reporting guidance).
  const sorted = [...scored]
    .filter((s) => s.result)
    .sort((a, b) => {
      if (b.result!.score !== a.result!.score) return b.result!.score - a.result!.score;
      const ae = a.lesion.epe ? 1 : 0;
      const be = b.lesion.epe ? 1 : 0;
      if (be !== ae) return be - ae;
      return (b.sizeMmNum ?? 0) - (a.sizeMmNum ?? 0);
    });

  // Index-lesion tagging follows PI-RADS reporting guidance, which centers on
  // findings scoring ≥3; do not tag an index lesion when all findings are <3.
  const significant = sorted.filter((s) => s.result!.score >= 3).length;

  sorted.forEach((sn, i) => {
    const where = locationText(sn);
    const r = sn.result!;
    const indexTag = i === 0 && sorted.length > 1 && significant > 0 ? " (index lesion)" : "";
    const epeTag = sn.lesion.epe ? ", EPE present" : "";
    items.push(`${num}. ${sn.lesion.label}${where ? ` (${where}${epeTag})` : epeTag ? ` (${epeTag.slice(2)})` : ""}${indexTag}: ${r.category}. ${sn.input.dwi === "X" ? `${NO_DWI_NOTE} ` : ""}${r.clinicalNote}`);
    num++;
  });

  if (items.length === 0 && !scored.some((s) => isPiradsStagingOnly(s.input))) {
    return "No categorizable lesion. Complete the dominant-sequence scores to assign PI-RADS.";
  }

  scored.filter((s) => !s.result).forEach((sn) => {
    const where = locationText(sn);
    const epe = sn.lesion.epe ? " Extraprostatic extension present." : "";
    items.push(`${num}. ${sn.lesion.label}${where ? ` (${where})` : ""}:${epe} Category not assigned. ${isPiradsStagingOnly(sn.input) ? PIRADS_STAGING_ONLY : "Complete the sequence scores."}`);
    num++;
  });

  if (significant > 4) {
    items.push(
      `${num}. PI-RADS recommends reporting up to four findings with a score ≥3; ${significant} such findings were entered — confirm prioritization.`,
    );
    num++;
  }

  items.push(
    `${num}. PI-RADS is a risk category for clinically significant cancer; biopsy decisions are made clinically.`,
  );
  return items.join("\n");
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatIndication(state: PiradsReportState): string {
  const { indication, customIndication } = state.clinicalInfo;
  if (!indication) return "";
  if (indication === "other") return customIndication || "Other";
  return PIRADS_INDICATIONS.find((i) => i.value === indication)?.label ?? indication;
}

function formatPsa(state: PiradsReportState): string {
  const { psa, prostateVolumeMl } = state.clinicalInfo;
  const parts: string[] = [];
  if (psa) parts.push(`PSA ${psa} ng/mL`);
  if (prostateVolumeMl) parts.push(`prostate volume ${prostateVolumeMl} mL`);
  const psaNum = parseFloat(psa);
  const volNum = parseFloat(prostateVolumeMl);
  if (!isNaN(psaNum) && !isNaN(volNum) && volNum > 0) {
    parts.push(`PSA density ${(psaNum / volNum).toFixed(2)} ng/mL²`);
  }
  return parts.length ? `CLINICAL: ${parts.join(", ")}.` : "";
}

function formatLesionLine(sn: ScoredPiradsLesion, num: number): string {
  const where = locationText(sn);
  const header = `${num}. ${sn.lesion.label}${where ? ` (${where})` : ""}:`;
  const parts = [header];
  if (sn.featureDescription) parts.push(`   ${sn.featureDescription}.`);
  if (sn.result) {
    parts.push(`   ${sn.result.category}. ${sn.result.risk}`);
    if (sn.lesion.epe) parts.push("   Extraprostatic extension present.");
    parts.push(`   Rationale: ${sn.result.rationale}`);
    parts.push(`   Clinical note: ${sn.result.clinicalNote}`);
  } else {
    if (sn.lesion.epe) parts.push("   Extraprostatic extension present.");
    parts.push(isPiradsStagingOnly(sn.input) ? `   ${PIRADS_STAGING_ONLY}` : "   Incomplete input — select the zone and the sequence scores it needs to categorize.");
  }
  return parts.join("\n");
}

function locationText(sn: ScoredPiradsLesion): string {
  const side = sn.lesion.side && PROSTATE_SIDES.find((s) => s.value === sn.lesion.side)?.label;
  const level = sn.lesion.level && PROSTATE_LEVELS.find((l) => l.value === sn.lesion.level)?.label;
  const zone = sn.lesion.zone === "pz" ? "peripheral zone" : sn.lesion.zone === "tz" ? "transition zone" : "";
  const size = sn.sizeMmNum ? `${sn.sizeMmNum} mm` : "";
  return [side && level ? `${side} ${level.toLowerCase()}` : side || level || "", zone, size]
    .filter(Boolean)
    .join(", ");
}
