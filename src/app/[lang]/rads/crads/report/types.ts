import { createBlankCradsInput, isCradsPolypSize, type CradsInput } from "@/lib/rads/crads";
import { maxSize, readSizes } from "@/lib/rads/measure";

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

/** State of the screen. The size is kept as typed. */
export interface CradsForm extends Omit<CradsReportInput, "polypMm"> {
  polypSize: string;
}

export const createBlankForm = (): CradsForm => {
  const blank: Partial<CradsReportInput> = createBlankReport();
  delete blank.polypMm;
  return { ...(blank as Omit<CradsReportInput, "polypMm">), polypSize: "" };
};

export const toReport = ({ polypSize, ...rest }: CradsForm): CradsReportInput => ({ ...rest, polypMm: maxSize(polypSize, "mm") });

export const POLYP_SIZE_RANGE = "Type 6 to 300 mm. For smaller polyps, select “No polyp ≥6 mm”.";

/** Why the typed size cannot be used. No category or report is given until it is corrected. */
export function polypSizeError(form: CradsForm): string | undefined {
  if (form.polyps !== "present") return undefined;
  const { sizes, error } = readSizes(form.polypSize, "mm", 1);
  if (error) return error;
  return sizes.length > 0 && !isCradsPolypSize(sizes[0]) ? POLYP_SIZE_RANGE : undefined;
}
