import { describe, expect, it } from "vitest";
import { generateCadradsImpression, generateCadradsLine, generateCadradsReportText } from "./reportTextGenerator";
import { EMPTY_CADRADS_REPORT, numberError, type CadradsReportState } from "./types";
import { shownAnswers } from "../sections/cadradsRows";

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

  it("keeps the notes when no presentation is chosen", () => {
    const text = generateCadradsImpression(state({ presentation: "", nonDiagnosticSegment: "yes", exception: true }));
    expect(text).toMatch(/^CAD-RADS 3\/P2\/N\/E\.\n- A segment could not be read.*\n- Modifier E/);
  });

  it("does not call a CT-FFR value lesion-specific when no stenosis matches", () => {
    const ffr = { ischemiaTest: "ctffr", ctffr: "0.7" } as const;
    expect(generateCadradsReportText(state(ffr))).toContain("CT-FFR: lesion-specific value 0.7.");
    expect(generateCadradsReportText(state({ ...ffr, ischemiaMismatch: "indeterminate" }))).toContain("CT-FFR: value 0.7. No matching stenosis; indeterminate.");
  });

  it("agrees with itself when only the calcium score is available", () => {
    const text = generateCadradsReportText(state({ plaqueVisual: "unreliable", cac: "800" }));
    expect(text).toContain("Plaque: total burden cannot be assessed reliably, calcium score 800.");
    expect(text).toMatch(/No P category is added: .*the calcium score does not include non-calcified plaque/);
    const high = generateCadradsReportText(state({ plaqueVisual: "unreliable", cac: "1200" }));
    expect(high).toContain("CAD-RADS 3/P4.");
    expect(high).toContain("P4 is based on the calcium score alone");
    expect(high).not.toContain("No P category");
    expect(generateCadradsReportText(state({ cac: "1e309" }))).not.toMatch(/Infinity/);
  });

  it("reads a number only when it can mean one thing", () => {
    for (const bad of ["1,200", "<100", "-5", "1e3", "300 mm", "20001"]) expect(numberError("cac", bad), bad).toBeDefined();
    for (const good of ["", "0", "247", " 1200 ", "12.5"]) expect(numberError("cac", good), good).toBeUndefined();
    expect(numberError("sis", "2.5")).toBeDefined();
    expect(numberError("ctffr", "78")).toBeDefined();
    expect(generateCadradsImpression(state({ cac: "1,200" }))).toMatch(/^Incomplete/);
  });

  it("writes one line with the next step, and the edited impression in the full report", () => {
    expect(generateCadradsLine(state())).toMatch(/^CAD-RADS 3\/P2\. Moderate stenosis\. Consider functional testing/);
    expect(generateCadradsLine(EMPTY_CADRADS_REPORT)).toBe("");
    const abnormal = state({ stenosis: "25-49", ischemiaTest: "ctffr", ctffr: "0.72" });
    expect(generateCadradsLine(abnormal)).toMatch(/^CAD-RADS 2\/P2\/I\+\. .*does not take this result into account\.$/);
    const edited = generateCadradsReportText(state({ impressionOverride: "My text." }));
    expect(edited).toMatch(/IMPRESSION:\nMy text\.$/);
    expect(edited).not.toContain("CAD-RADS 3");
  });

  it("uses plain ASCII, which every PACS accepts", () => {
    const text = generateCadradsReportText(state({ stenosis: "70-99", threeVessel: "no", over90: true, ischemiaTest: "ctp", ctp: "borderline", exception: true }));
    expect(text).toMatch(/^[\x20-\x7e\n]*$/);
  });
});

describe("answers to questions that are no longer shown", () => {
  it("does not carry a false-positive CT-FFR over to CT perfusion", () => {
    const ffr = shownAnswers(state({ ischemiaTest: "ctffr", ctffr: "0.7", ischemiaMismatch: "false_positive" }));
    expect(ffr.ischemiaMismatch).toBe("false_positive");
    const ctp = shownAnswers({ ...shownAnswers({ ...ffr, ischemiaTest: "ctp" }), ctp: "reversible" });
    expect(ctp).toMatchObject({ ctffr: "", ischemiaMismatch: "" });
    expect(generateCadradsReportText(ctp)).toContain("CAD-RADS 3/P2/I+");
  });

  it("clears the answers that belong to another stenosis", () => {
    const severe = state({ stenosis: "70-99", threeVessel: "yes", over90: true });
    expect(shownAnswers(severe)).toEqual(severe);
    expect(shownAnswers({ ...severe, stenosis: "50-69" })).toMatchObject({ leftMain: "no", threeVessel: "", over90: false });
    expect(shownAnswers({ ...severe, stenosis: "unreadable" })).toMatchObject({ leftMain: "", nonDiagnosticSegment: "", location: "" });
  });
});
