import { EMPTY_CADRADS_INPUT, isAbnormalIschemia, type CadradsInput } from "@/lib/rads/cadrads";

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

/**
 * Clear every answer whose question is no longer on the screen. Without this, an answer given for one
 * stenosis or ischemia test would come back, or be used, after the reader switched to another.
 */
export function clearHiddenAnswers(state: CadradsReportState): CadradsReportState {
  const s = { ...state };
  if (s.stenosis === "unreadable") s.nonDiagnosticSegment = "";
  if (s.stenosis === "" || s.stenosis === "0" || s.stenosis === "unreadable") s.location = "";
  if (s.stenosis !== "50-69" && s.stenosis !== "70-99") s.leftMain = "";
  if (s.stenosis !== "70-99") s.over90 = false;
  if (s.stenosis !== "70-99" || s.leftMain !== "no") s.threeVessel = "";
  if (s.ischemiaTest !== "ctffr") s.ctffr = "";
  if (s.ischemiaTest !== "ctp") s.ctp = "";
  if (!isAbnormalIschemia(toCadradsInput(s))) s.ischemiaMismatch = "";
  return s;
}
