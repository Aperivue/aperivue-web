import type { LiradsSegment } from "@/lib/rads/lirads";
import type {
  AncillaryState, EnhancementChange, MasslikeEnhancement, TraExamExclusion, TraExclusion, TraModality, TraResult, TraTreatment,
} from "@/lib/rads/liradsTra";

export const PRETREATMENT_CATEGORIES = [
  "LR-5", "LR-4", "LR-M", "Biopsy-proven HCC", "LR-3", "LR-TIV", "Not known",
] as const;

export interface TraLesion {
  id: string;
  label: string;
  segment: LiradsSegment;
  pretreatmentCategory: string;
  pretreatmentSizeMm: string;
  treatment: TraTreatment;
  treatmentDate: string;
  /** A reason that concerns this lesion only. The others are kept once, for the exam. */
  exclusion: Exclude<TraExclusion, TraExamExclusion>;
  enhancement: MasslikeEnhancement;
  change: EnhancementChange;
  /** Largest masslike enhancing component, one dimension, without nonenhancing areas. */
  sizeMm: string;
  diffusionRestriction: AncillaryState;
  t2Hyperintensity: AncillaryState;
  applyUpgrade: boolean;
  /** Cause of a nonevaluable exam. */
  limitation: string;
}

export interface TraReportState {
  /** A reason that concerns the patient or the exam, and so every lesion. */
  exclusion: "" | TraExamExclusion;
  modality: TraModality;
  comparison: string;
  combinedSystemic: boolean;
  lesions: TraLesion[];
  activeLesionId: string;
  otherFindings: string;
  /** Required by useRadsForm. The impression is not edited on this page. */
  impressionOverride: string | null;
}

export type ScoredTraLesion = { lesion: TraLesion; result: TraResult | null };

export function createTraLesion(id: string): TraLesion {
  return {
    id, label: `Lesion ${id}`, segment: "", pretreatmentCategory: "", pretreatmentSizeMm: "", treatment: "",
    treatmentDate: "", exclusion: "", enhancement: "", change: "", sizeMm: "", diffusionRestriction: "",
    t2Hyperintensity: "", applyUpgrade: false, limitation: "",
  };
}

export const initialTraState = (): TraReportState => ({
  exclusion: "", modality: "", comparison: "", combinedSystemic: false, lesions: [createTraLesion("1")], activeLesionId: "1", otherFindings: "",
  impressionOverride: null,
});
