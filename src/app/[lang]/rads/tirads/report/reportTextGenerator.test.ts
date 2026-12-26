import { describe, it, expect } from "vitest";
import { generateAutoImpression, generateReportText } from "./reportTextGenerator";
import type { ReportNodule, ReportState, ScoredNodule } from "./types";
import { describeAcrFeatures, emptyAcrSelections, scoreAcrTirads, type AcrSelections } from "@/lib/rads/tirads";

function report(acrSelections: AcrSelections): [ReportState, ScoredNodule[]] {
  const nodule: ReportNodule = {
    id: "1",
    label: "Nodule 1",
    location: "",
    sizeL: "1.2", sizeW: "", sizeH: "",
    acrSelections,
    ktiradsComposition: null,
    ktiradsEchogenicity: null,
    ktiradsSuspicious: { punctateEchogenicFoci: false, nonparallelOrientation: false, irregularMargin: false },
    ktiradsEntirelyCalcified: false,
    eutiradsComposition: null,
    eutiradsHasHighRisk: false,
  };
  const dims = { l: "", w: "", h: "" };
  const state: ReportState = {
    system: "acr",
    clinicalInfo: { indication: "", customIndication: "", comparison: "" },
    glandAssessment: {
      rightLobe: dims, leftLobe: dims, isthmusAP: "", echotexture: "", vascularity: "", thyroiditis: "", additionalFindings: "",
    },
    nodules: [nodule],
    activeNoduleId: "1",
    lymphNodes: { status: "normal", nodes: [], additionalDescription: "" },
    otherFindings: "",
    impressionOverride: null,
  };
  return [state, [{
    nodule,
    maxDiameter: 1.2,
    result: scoreAcrTirads(acrSelections, 1.2),
    featureDescription: describeAcrFeatures(acrSelections),
  }]];
}

describe("TI-RADS report text", () => {
  it("does not give an untouched nodule a category", () => {
    const text = generateReportText(...report(emptyAcrSelections()));
    expect(text).toContain("Incomplete input");
    expect(text).toContain("Category not assigned");
    expect(text).not.toMatch(/TR[1-5]|Benign|No significant findings/);
  });

  it("lists every echogenic focus and the category from their sum", () => {
    // solid 2 + hypoechoic 2 + macrocalcifications 1 + peripheral calcifications 2 = 7 → TR5
    const args = report([[3], [2], [0], [0], [1, 2]]);
    const text = generateReportText(...args);
    expect(text).toMatch(/macrocalcifications/i);
    expect(text).toMatch(/peripheral/i);
    expect(generateAutoImpression(...args)).toContain("TR5 (Highly Suspicious). FNA recommended");
  });

  it("leaves out a location that was not selected", () => {
    const text = generateReportText(...report([[3], [2], [0], [0], [0]]));
    expect(text).toContain("Nodule 1 (1.2 cm)");
    expect(text).not.toMatch(/not specified/i);
  });

  it("gives the FNA advice with its subject, and the follow-up", () => {
    const [state, scored] = report([[2], [2], [0], [0], [0]]);
    scored[0].result = scoreAcrTirads([[2], [2], [0], [0], [0]], 1.8);
    expect(generateAutoImpression(state, scored)).toContain("TR3 (Mildly Suspicious). FNA not indicated at this size. Follow-up US recommended.");
  });

  it("states nothing about lymph nodes until the reader does", () => {
    const [state, scored] = report([[3], [2], [0], [0], [0]]);
    const text = (status: "" | "normal" | "abnormal") =>
      generateReportText({ ...state, lymphNodes: { ...state.lymphNodes, status } }, scored);
    expect(text("")).not.toMatch(/lymph/i);
    expect(text("normal")).toContain("No suspicious cervical lymphadenopathy.");
    expect(text("abnormal").match(/abnormal/gi)).toHaveLength(2);
  });
});
