import type { LiradsSegment } from "@/lib/rads/lirads";
import type { UsAfp, UsFollowUp, UsObservation, UsPopulation, UsVisCContext, UsVisScore } from "@/lib/rads/liradsUs";

export interface UsReportState {
  population: UsPopulation;
  liverDisease: string;
  comparison: string;
  observation: UsObservation;
  segment: LiradsSegment;
  sizeMm: string;
  description: string;
  newThrombus: boolean;
  followUp: UsFollowUp;
  vis: UsVisScore;
  visReason: string;
  visCContext: UsVisCContext;
  afp: UsAfp;
  afpValue: string; // ng/mL
  otherFindings: string;
  /** Required by useRadsForm. The impression is not edited on this page. */
  impressionOverride: string | null;
}

export const initialUsState = (): UsReportState => ({
  population: "", liverDisease: "", comparison: "", observation: "", segment: "", sizeMm: "", description: "",
  newThrombus: false, followUp: "", vis: "", visReason: "", visCContext: "", afp: "", afpValue: "", otherFindings: "",
  impressionOverride: null,
});
