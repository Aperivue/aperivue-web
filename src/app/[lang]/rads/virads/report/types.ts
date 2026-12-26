import type { SequenceCategory, ViradsResult, ViradsSetting } from "@/lib/rads/virads";

/** Regions of the bladder map in Figure 2 of the 2018 paper, and a diverticulum. */
export const VIRADS_LOCATIONS = [
  { value: "right_wall", label: "Right wall" },
  { value: "left_wall", label: "Left wall" },
  { value: "anterior_wall", label: "Anterior wall" },
  { value: "posterior_wall", label: "Posterior wall" },
  { value: "dome", label: "Dome" },
  { value: "trigone", label: "Trigone" },
  { value: "bladder_neck", label: "Bladder neck" },
  { value: "right_orifice", label: "Right ureteral orifice" },
  { value: "left_orifice", label: "Left ureteral orifice" },
  { value: "diverticulum", label: "Diverticulum" },
] as const;

/** Growth patterns of section 3.2.3.3. */
export const VIRADS_MORPHOLOGY = [
  { value: "stalk", label: "Exophytic with stalk" },
  { value: "no_stalk", label: "Exophytic without stalk" },
  { value: "sessile", label: "Sessile or broad-based" },
  { value: "flat", label: "Flat" },
  { value: "endophytic", label: "Endophytic" },
  { value: "mixed", label: "Mixed" },
] as const;

export type ViradsLocation = "" | (typeof VIRADS_LOCATIONS)[number]["value"];
export type ViradsMorphology = "" | (typeof VIRADS_MORPHOLOGY)[number]["value"];

/** "" means not entered. */
export interface ViradsLesion {
  id: string;
  label: string;
  location: ViradsLocation;
  morphology: ViradsMorphology;
  /** As typed, in mm. */
  size: string;
  t2w: SequenceCategory;
  dwi: SequenceCategory;
  dce: SequenceCategory;
}

export interface ViradsReportState {
  setting: ViradsSetting;
  comparison: string;
  lesions: ViradsLesion[];
  activeLesionId: string;
  otherFindings: string;
  impressionOverride: string | null;
}

export interface ScoredViradsLesion {
  lesion: ViradsLesion;
  /** Diameters read from the size field, in mm. Empty when nothing was entered or the text cannot be read, and then `result` is null too. */
  sizesMm: number[];
  result: ViradsResult | null;
}
