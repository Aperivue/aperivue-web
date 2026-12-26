import type { BosniakApplicability, BosniakExam, BosniakInput, BosniakResult } from "@/lib/rads/bosniak";

export const KIDNEY_SIDES = [
  { value: "right", label: "Right" },
  { value: "left", label: "Left" },
] as const;

export const KIDNEY_LEVELS = [
  { value: "upper", label: "Upper pole" },
  { value: "interpolar", label: "Interpolar" },
  { value: "lower", label: "Lower pole" },
] as const;

/** "" means not entered. */
export interface BosniakMass extends Omit<BosniakInput, "exam" | "sizeMm"> {
  id: string;
  label: string;
  side: "" | (typeof KIDNEY_SIDES)[number]["value"];
  level: "" | (typeof KIDNEY_LEVELS)[number]["value"];
  /** As typed, in mm. */
  size: string;
  applicability: BosniakApplicability;
}

export interface BosniakReportState {
  /** One exam for all masses. */
  exam: BosniakExam;
  comparison: string;
  masses: BosniakMass[];
  activeMassId: string;
  otherFindings: string;
  impressionOverride: string | null;
}

export interface ScoredBosniakMass {
  mass: BosniakMass;
  /** Diameters read from the size field, in mm. Empty when nothing was entered or the text cannot be used. */
  sizesMm: number[];
  result: BosniakResult | null;
}
