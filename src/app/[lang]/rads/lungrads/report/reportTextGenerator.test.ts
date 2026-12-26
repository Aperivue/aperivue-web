import { describe, it, expect } from "vitest";
import { NO_SUSPICIOUS_FEATURES, scoreLungRads } from "@/lib/rads/lungrads";
import { generateAutoImpression, generateLungReportText } from "./reportTextGenerator";
import type { LungReportNodule, LungReportState, ScoredLungNodule } from "./types";

function nodule(sizeMm: number | null): ScoredLungNodule {
  const entry: LungReportNodule = {
    id: "1",
    label: "Nodule 1",
    location: "",
    noduleType: sizeMm === null ? "" : "solid",
    scanType: "baseline",
    priorCategory: "",
    sizeMm: sizeMm === null ? "" : String(sizeMm),
    priorSizeMm: "",
    solidComponentMm: "",
    suspicious: NO_SUSPICIOUS_FEATURES,
  };
  const result = scoreLungRads({
    specialCategory: "",
    noduleType: entry.noduleType,
    scanType: entry.scanType,
    sizeMm,
    solidComponentMm: null,
    priorCategory: "",
    suspicious: entry.suspicious,
    significantFinding: false,
  });
  return { nodule: entry, sizeMmNum: sizeMm, solidComponentMmNum: null, result, featureDescription: "" };
}

function state(overrides: Partial<LungReportState> = {}): LungReportState {
  return {
    clinicalInfo: { indication: "", customIndication: "", comparison: "", packYears: "", smokingStatus: "" },
    specialCategory: "",
    nodules: [],
    activeNoduleId: "1",
    mediastinum: { lymphNodeStatus: "", lymphNodes: "", other: "" },
    otherFindings: "",
    significantFinding: false,
    impressionOverride: null,
    ...overrides,
  };
}

describe("Lung-RADS report text", () => {
  it("is empty while the inputs are untouched", () => {
    expect(generateAutoImpression(state(), [nodule(null)])).toBe("");
    expect(generateLungReportText(state(), [nodule(null)])).toBe("");
  });

  it("is empty while any nodule has no category", () => {
    const scored = [nodule(7), nodule(null)];
    expect(generateAutoImpression(state(), scored)).toBe("");
    expect(generateLungReportText(state(), scored)).toBe("");
  });

  it("is written once every nodule has a category", () => {
    const text = generateLungReportText(state(), [nodule(7)]);
    expect(text).toContain("Lung-RADS 3");
    expect(text).toContain("LDCT in 6 months.");
  });

  it("is written for an explicit category 1 choice", () => {
    const text = generateLungReportText(state({ specialCategory: "negative_no_nodule" }), [nodule(null)]);
    expect(text).toContain("Lung-RADS 1");
  });

  it("accepts a typed impression for an unclassified nodule, but not a blank one", () => {
    expect(generateLungReportText(state({ impressionOverride: "Typed" }), [nodule(null)])).toContain("Typed");
    expect(generateLungReportText(state({ impressionOverride: " " }), [nodule(null)])).toBe("");
  });

  it("leaves out a location that was not selected", () => {
    const text = generateLungReportText(state(), [nodule(7)]);
    expect(text).toContain("Nodule 1 (7 mm)");
    expect(text).not.toMatch(/not specified/i);
  });

  it("states nothing about lymph nodes until the reader does", () => {
    const text = (s: Partial<LungReportState>) => generateLungReportText(state(s), [nodule(7)]);
    expect(text({})).not.toMatch(/mediastin|lymph/i);
    expect(text({ mediastinum: { lymphNodeStatus: "normal", lymphNodes: "", other: "" } })).toContain("No significant mediastinal");
  });

  it("does not deny lymphadenopathy that made the nodule 4X, and keeps the prior size", () => {
    const n = nodule(12);
    n.nodule = { ...n.nodule, scanType: "growing", priorSizeMm: "8", suspicious: { ...NO_SUSPICIOUS_FEATURES, lymphadenopathy: true } };
    const text = generateLungReportText(state({ mediastinum: { lymphNodeStatus: "normal", lymphNodes: "", other: "" } }), [n]);
    expect(text).not.toContain("No significant mediastinal");
    expect(text).toContain("Prior size: 8 mm.");
    expect(text).not.toContain("COMPARISON: None available.");
  });
});
