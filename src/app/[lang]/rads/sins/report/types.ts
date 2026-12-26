import type { SinsInput } from "@/lib/rads/sins";
import type { ScoreReportForm } from "@/lib/rads/scoreReport";

/** One lesion, at the vertebra that is scored. */
export interface SinsLesion extends SinsInput {
  id: string;
}

export type SinsForm = ScoreReportForm<SinsLesion>;

export const createSinsLesion = (id: string): SinsLesion => ({
  id, level: "", pain: "", bone: "", alignment: "", collapse: "", posterolateral: "",
});

export const createBlankForm = (): SinsForm => ({
  lesions: [createSinsLesion("1")], activeLesionId: "1", comparison: "", otherFindings: "", impressionOverride: null,
});
