import { EMPTY_CADRADS_INPUT, type CadradsInput } from "@/lib/rads/cadrads";

/** Form state. Numbers are kept as typed; toCadradsInput reads them. */
export type CadradsReportState = Omit<CadradsInput, "cac" | "sis" | "ctffr"> & {
  cac: string;
  sis: string;
  ctffr: string;
  /** Location of the most severe stenosis, free text for the report. */
  location: string;
  comparison: string;
  otherFindings: string;
};

export const EMPTY_CADRADS_REPORT: CadradsReportState = {
  ...EMPTY_CADRADS_INPUT,
  cac: "",
  sis: "",
  ctffr: "",
  location: "",
  comparison: "",
  otherFindings: "",
};

/** Empty is null. Text that is not a number becomes NaN, which the engine treats as incomplete. */
const parse = (value: string) => (value.trim() === "" ? null : Number(value));

export function toCadradsInput(state: CadradsReportState): CadradsInput {
  return { ...state, cac: parse(state.cac), sis: parse(state.sis), ctffr: parse(state.ctffr) };
}
