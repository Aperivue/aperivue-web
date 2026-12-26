import {
  MIRELS_NATURE, MIRELS_NO_PAIN, MIRELS_PAIN, MIRELS_SITES, MIRELS_SIZE, mirelsMissing, scoreMirels,
} from "@/lib/rads/mirels";
import { notScored, pointsLine, scoreImpression, scoreReport, type LesionText } from "@/lib/rads/scoreReport";
import type { MirelsForm, MirelsLesion } from "./types";

function conclusion(lesion: MirelsLesion): string {
  const result = scoreMirels(lesion);
  if (result) return `Mirels score ${result.total}/12 (${result.range}). ${result.recommendation}`;
  const missing = mirelsMissing(lesion);
  return missing.length > 0 ? notScored("Mirels score", missing) : `Mirels score not given. ${MIRELS_NO_PAIN}`;
}

function lesionText(lesion: MirelsLesion): LesionText {
  const result = scoreMirels(lesion);
  const site = MIRELS_SITES.find((s) => s.value === lesion.site);
  // "Femur, other" only means that the lesion is not peritrochanteric.
  const bone = site && (site.value === "femur_other" ? "femur, not peritrochanteric" : site.label.toLowerCase());
  return {
    // A side alone does not say where the lesion is.
    place: bone ? [lesion.side, bone].filter(Boolean).join(" ") : "",
    findings: [
      MIRELS_NATURE.find((o) => o.value === lesion.nature)?.finding,
      MIRELS_SIZE.find((o) => o.value === lesion.size)?.finding,
      MIRELS_PAIN.find((o) => o.value === lesion.pain)?.finding,
    ].filter((f) => f !== undefined),
    points: result ? pointsLine(result.points, result.total, 12) : "",
    conclusion: conclusion(lesion),
  };
}

export const generateMirelsImpression = (lesions: MirelsLesion[]): string =>
  scoreImpression(lesions.map(lesionText), "Incomplete input. No Mirels score is given.");

export const generateMirelsReportText = (form: MirelsForm): string =>
  scoreReport("MIRELS SCORE, LONG BONE METASTASIS", form, form.lesions.map(lesionText), generateMirelsImpression(form.lesions));
