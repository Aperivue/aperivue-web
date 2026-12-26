import { describe, expect, it } from "vitest";
import { generateCadradsImpression, generateCadradsReportText } from "./reportTextGenerator";
import { EMPTY_CADRADS_REPORT, type CadradsReportState } from "./types";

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

  it("records an infarct for a fixed defect, which is I-", () => {
    const text = generateCadradsReportText(state({ ischemiaTest: "ctp", ctp: "fixed" }));
    expect(text).toContain("prior myocardial infarction");
    expect(text).toContain("CAD-RADS 3/P2/I-");
  });

  it("uses plain ASCII, which every PACS accepts", () => {
    const text = generateCadradsReportText(state({ stenosis: "70-99", threeVessel: "no", over90: true, ischemiaTest: "ctp", ctp: "borderline", exception: true }));
    expect(text).toMatch(/^[\x20-\x7e\n]*$/);
  });
});
