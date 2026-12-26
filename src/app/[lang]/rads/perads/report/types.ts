import { readSizes } from "@/lib/rads/measure";
import { createBlankPeradsInput, type PeradsInput } from "@/lib/rads/perads";

export const PERADS_EXAMS = [
  { value: "ct", label: "CT angiography" },
  { value: "mr", label: "MR angiography" },
] as const;

/** Signs that PE-RADS v2026 leaves out of the category. They are printed in the report. */
export const PERADS_SIGNS = [
  { value: "septum", label: "Septal flattening or bowing" },
  { value: "reflux", label: "Contrast reflux into the IVC or hepatic veins" },
  { value: "pa", label: "Pulmonary artery enlargement" },
  { value: "infarct", label: "Pulmonary infarct" },
] as const;

export type PeradsSign = (typeof PERADS_SIGNS)[number]["value"];

/** "" and an empty list mean not entered. */
export interface PeradsForm extends PeradsInput {
  /** A setting that is kept for the next patient. */
  exam: (typeof PERADS_EXAMS)[number]["value"];
  clotDetails: string;
  exceptionDetails: string;
  /** RV and LV diameters as typed, in mm. */
  rvLv: string;
  signs: PeradsSign[];
  comparison: string;
  otherFindings: string;
  impressionOverride: string | null;
}

export const createBlankForm = (): PeradsForm => ({
  ...createBlankPeradsInput(), exam: "ct", clotDetails: "", exceptionDetails: "", rvLv: "", signs: [],
  comparison: "", otherFindings: "", impressionOverride: null,
});

export const RV_LV_ERRORS = {
  both: "Type both diameters, RV first.",
  range: "Type 10 to 120 mm for each. Check that the size was not typed in cm.",
} as const;

/** The two diameters, or why they cannot be used. */
export function readRvLv(text: string): { rv: number; lv: number } | { error?: string } {
  const { sizes, error } = readSizes(text, "mm", 2);
  if (error || sizes.length === 0) return { error };
  if (sizes.length === 1) return { error: RV_LV_ERRORS.both };
  if (sizes.some((n) => n < 10 || n > 120)) return { error: RV_LV_ERRORS.range };
  return { rv: sizes[0], lv: sizes[1] };
}

export function rvLvError(text: string): string | undefined {
  const read = readRvLv(text);
  return "error" in read ? read.error : undefined;
}
