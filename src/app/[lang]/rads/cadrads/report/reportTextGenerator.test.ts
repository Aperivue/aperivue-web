import { describe, expect, it } from "vitest";
import { generateCadradsImpression, generateCadradsReportText } from "./reportTextGenerator";
import { clearHiddenAnswers, EMPTY_CADRADS_REPORT, type CadradsReportState } from "./types";

const state = (o: Partial<CadradsReportState> = {}): CadradsReportState => ({
  ...EMPTY_CADRADS_REPORT,
  presentation: "stable",
  stenosis: "50-69",
  nonDiagnosticSegment: "no",
  leftMain: "no",
  plaqueVisual: "P2",
  location: "mid LAD",
  ...o,
});

describe("CAD-RADS report text", () => {
  it("states the findings, the code and the considerations", () => {
    const text = generateCadradsReportText(state({ cac: "350", ischemiaTest: "ctffr", ctffr: "0.72", stent: true }));
    expect(text).toContain("Stenosis: Moderate stenosis (50-69%), mid LAD.");
    expect(text).toContain("Plaque: moderate amount on visual estimate, calcium score 350.");
    expect(text).toContain("CT-FFR: lesion-specific value 0.72.");
    expect(text).toContain("CAD-RADS 3/P3/I+/S. Moderate stenosis.");
    expect(text).toContain("- Consider ICA, especially");
  });

  it("says so when the input is incomplete", () => {
    for (const o of [{ plaqueVisual: "" }, { cac: "abc" }, { leftMain: "" }] as const)
      expect(generateCadradsImpression(state(o))).toBe("Incomplete input: no CAD-RADS category assigned.");
  });

  it("leaves out what was not entered", () => {
    const empty = generateCadradsReportText(EMPTY_CADRADS_REPORT);
    expect(empty).not.toMatch(/COMPARISON|CLINICAL|Stenosis:|Plaque:|null|undefined|NaN/);
    expect(generateCadradsReportText(state({ location: "" }))).toContain("Moderate stenosis (50-69%).");
  });

  it("does not print answers to questions that no longer apply", () => {
    const text = generateCadradsReportText(state({ stenosis: "25-49", leftMain: "yes", threeVessel: "yes", over90: true }));
    expect(text).toContain("CAD-RADS 2/P2.");
    expect(text).not.toMatch(/Left main|three vessels|90%/);
  });

  it("reports a fixed defect as I- without diagnosing an infarct or repeating advice meant for the reader", () => {
    const text = generateCadradsReportText(state({ ischemiaTest: "ctp", ctp: "fixed" }));
    expect(text).toContain("Stress CT perfusion: fixed defect only.");
    expect(text).not.toMatch(/infarct|management table/);
    expect(text).toContain("CAD-RADS 3/P2/I-");
  });

  it("says so when entries contradict each other, and leaves out an SIS off the scale", () => {
    expect(generateCadradsImpression(state({ plaqueVisual: "none", sis: "8" }))).toBe("Contradictory input: no CAD-RADS category assigned.");
    expect(generateCadradsReportText(state({ sis: "17" }))).not.toContain("17");
  });

  it("uses plain ASCII, which every PACS accepts", () => {
    const text = generateCadradsReportText(state({ stenosis: "70-99", threeVessel: "no", over90: true, ischemiaTest: "ctp", ctp: "borderline", exception: true }));
    expect(text).toMatch(/^[\x20-\x7e\n]*$/);
  });
});

describe("answers to questions that are no longer shown", () => {
  it("does not carry a false-positive CT-FFR over to CT perfusion", () => {
    const ffr = clearHiddenAnswers(state({ ischemiaTest: "ctffr", ctffr: "0.7", ischemiaMismatch: "false_positive" }));
    expect(ffr.ischemiaMismatch).toBe("false_positive");
    const ctp = clearHiddenAnswers({ ...clearHiddenAnswers({ ...ffr, ischemiaTest: "ctp" }), ctp: "reversible" });
    expect(ctp).toMatchObject({ ctffr: "", ischemiaMismatch: "" });
    expect(generateCadradsReportText(ctp)).toContain("CAD-RADS 3/P2/I+");
  });

  it("clears the answers that belong to another stenosis", () => {
    const severe = state({ stenosis: "70-99", threeVessel: "yes", over90: true });
    expect(clearHiddenAnswers(severe)).toEqual(severe);
    expect(clearHiddenAnswers({ ...severe, stenosis: "50-69" })).toMatchObject({ leftMain: "no", threeVessel: "", over90: false });
    expect(clearHiddenAnswers({ ...severe, stenosis: "unreadable" })).toMatchObject({ leftMain: "", nonDiagnosticSegment: "", location: "" });
  });
});
