import { EMPTY_CADRADS_INPUT, isValidCac, isValidSis, type CadradsInput } from "@/lib/rads/cadrads";

/** Form state. Numbers are kept as typed; toCadradsInput reads them. */
export type CadradsReportState = Omit<CadradsInput, "cac" | "sis" | "ctffr"> & {
  cac: string;
  sis: string;
  ctffr: string;
  /** Location of the most severe stenosis, free text for the report. */
  location: string;
  comparison: string;
  otherFindings: string;
  /** Impression as edited by the reader, or null for the generated one. */
  impressionOverride: string | null;
};

export const EMPTY_CADRADS_REPORT: CadradsReportState = {
  ...EMPTY_CADRADS_INPUT,
  cac: "",
  sis: "",
  ctffr: "",
  location: "",
  comparison: "",
  otherFindings: "",
  impressionOverride: null,
};

/**
 * Empty is null. Text that is not one plain number, such as "1,200", "<100" or "1e3", becomes NaN,
 * which the engine treats as incomplete.
 */
const parse = (value: string) => {
  const text = value.trim();
  if (text === "") return null;
  return /^(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
};

const NUMBER_FIELDS = {
  cac: { valid: isValidCac, error: "Type one number from 0 to 20000, without commas or signs." },
  sis: { valid: isValidSis, error: "Type one whole number from 0 to 16." },
  ctffr: { valid: (n: number) => n > 0 && n <= 1, error: "Type one number above 0 and up to 1, such as 0.78." },
};

/** Why the text of a number field cannot be read. */
export function numberError(field: keyof typeof NUMBER_FIELDS, text: string): string | undefined {
  const value = parse(text);
  return value === null || NUMBER_FIELDS[field].valid(value) ? undefined : NUMBER_FIELDS[field].error;
}

export function toCadradsInput(state: CadradsReportState): CadradsInput {
  return { ...state, cac: parse(state.cac), sis: parse(state.sis), ctffr: parse(state.ctffr) };
}
