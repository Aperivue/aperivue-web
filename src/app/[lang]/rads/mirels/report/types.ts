import type { MirelsInput } from "@/lib/rads/mirels";
import type { ScoreReportForm } from "@/lib/rads/scoreReport";

export interface MirelsLesion extends MirelsInput {
  id: string;
  side: "" | "right" | "left";
}

export type MirelsForm = ScoreReportForm<MirelsLesion>;

export const createMirelsLesion = (id: string): MirelsLesion => ({ id, side: "", site: "", pain: "", nature: "", size: "" });

export const createBlankForm = (): MirelsForm => ({
  lesions: [createMirelsLesion("1")], activeLesionId: "1", comparison: "", otherFindings: "", impressionOverride: null,
});
