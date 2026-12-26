import { scoreSins, SINS_COMPONENTS, sinsChoice, sinsMissing, sinsRegion } from "@/lib/rads/sins";
import { notScored, pointsLine, scoreImpression, scoreReport, type LesionText } from "@/lib/rads/scoreReport";
import type { SinsForm, SinsLesion } from "./types";

function lesionText(lesion: SinsLesion): LesionText {
  const result = scoreSins(lesion);
  return {
    place: lesion.level && `${lesion.level} (${sinsRegion(lesion.level).label})`,
    findings: SINS_COMPONENTS.flatMap((c) => sinsChoice(lesion, c.field)?.finding ?? []),
    points: result ? pointsLine(result.points, result.total, 18) : "",
    conclusion: result
      ? `SINS ${result.total}/18, ${result.category.toLowerCase()} (${result.range}). ${result.recommendation}`
      : notScored("SINS", sinsMissing(lesion)),
  };
}

export const generateSinsImpression = (lesions: SinsLesion[]): string =>
  scoreImpression(lesions.map(lesionText), "Incomplete input. No SINS is given.");

export const generateSinsReportText = (form: SinsForm): string =>
  scoreReport("SPINAL INSTABILITY NEOPLASTIC SCORE (SINS)", form, form.lesions.map(lesionText), generateSinsImpression(form.lesions));
