import { createBlankCradsInput, type CradsInput } from "@/lib/rads/crads";

export const COLON_SEGMENTS = [
  { value: "rectum", label: "Rectum" },
  { value: "sigmoid", label: "Sigmoid colon" },
  { value: "descending", label: "Descending colon" },
  { value: "transverse", label: "Transverse colon" },
  { value: "ascending", label: "Ascending colon" },
  { value: "cecum", label: "Cecum" },
] as const;

export type ColonSegment = "" | (typeof COLON_SEGMENTS)[number]["value"];

/** C-RADS asks for the type of view on which a polyp was measured. */
export const MEASURED_ON = [
  { value: "mpr", label: "2D MPR" },
  { value: "3d", label: "3D" },
] as const;

/** C1 findings named in the ACR table. They do not change the category. */
export const BENIGN_COLONIC_FINDINGS = [
  { value: "lipoma", label: "Lipoma" },
  { value: "inverted_diverticulum", label: "Inverted diverticulum" },
  { value: "diverticula", label: "Colonic diverticula" },
  { value: "pneumatosis", label: "Asymptomatic pneumatosis cystoides coli" },
] as const;

export type BenignColonicFinding = (typeof BENIGN_COLONIC_FINDINGS)[number]["value"];

/** "" and an empty list mean not entered. */
export interface CradsReportInput extends CradsInput {
  massSegment: ColonSegment;
  diverticularSegment: ColonSegment;
  /** Of the largest polyp. */
  polypSegment: ColonSegment;
  measuredOn: "" | (typeof MEASURED_ON)[number]["value"];
  subepithelialSegment: ColonSegment;
  benign: BenignColonicFinding[];
  extracolonicFindings: string;
  comparison: string;
  impressionOverride: string | null;
}

export const createBlankReport = (): CradsReportInput => ({
  ...createBlankCradsInput(), massSegment: "", diverticularSegment: "", polypSegment: "", measuredOn: "",
  subepithelialSegment: "", benign: [], extracolonicFindings: "", comparison: "", impressionOverride: null,
});
