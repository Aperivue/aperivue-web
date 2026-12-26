import { describe, it, expect } from "vitest";
import { generateAutoImpression, generateReportText } from "./reportTextGenerator";
import type { ReportNodule, ReportState, ScoredNodule } from "./types";
import { scoreNodule } from "./ReportContext";
import { EMPTY_COMPARE_INPUT, type CompareInput } from "@/lib/rads/tiradsCompare";
import type { TiradsSystem } from "@/lib/rads/tirads";

const SOLID_HYPO: CompareInput = {
  ...EMPTY_COMPARE_INPUT, composition: "solid", echogenicity: "mild_hypo", shape: "oval", margin: "smooth", foci: ["none"],
};

function report(findings: CompareInput, system: TiradsSystem = "acr", size = "1.2"): [ReportState, ScoredNodule[]] {
  const nodule: ReportNodule = { id: "1", label: "Nodule 1", location: "", size, findings };
  const dims = { l: "", w: "", h: "" };
  const state: ReportState = {
    system,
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
  return [state, [scoreNodule(nodule, system)]];
}

describe("TI-RADS report text", () => {
  it("does not give an untouched nodule a category", () => {
    const text = generateReportText(...report(EMPTY_COMPARE_INPUT));
    expect(text).toContain("Incomplete input");
    expect(text).toContain("Category not assigned");
    expect(text).not.toMatch(/TR[1-5]|Benign|No significant findings/);
  });

  it("lists every echogenic focus and the category from their sum", () => {
    // solid 2 + hypoechoic 2 + macrocalcifications 1 + peripheral calcifications 2 = 7 → TR5
    const args = report({ ...SOLID_HYPO, foci: ["macro", "rim"] });
    const text = generateReportText(...args);
    expect(text).toMatch(/macrocalcifications/i);
    expect(text).toMatch(/peripheral/i);
    expect(generateAutoImpression(...args)).toContain("TR5 (Highly Suspicious). FNA recommended");
  });

  it("leaves out a location that was not selected", () => {
    const text = generateReportText(...report(SOLID_HYPO));
    expect(text).toContain("Nodule 1 (1.2 cm)");
    expect(text).not.toMatch(/not specified/i);
  });

  it("writes the same findings in the terms of the system in use", () => {
    expect(generateReportText(...report(SOLID_HYPO, "ktirads"))).toContain("Solid, mildly hypoechoic");
    expect(generateReportText(...report(SOLID_HYPO, "eutirads"))).toContain("EU-TIRADS 4");
    const cometTail = report({ ...EMPTY_COMPARE_INPUT, composition: "predominantly_cystic", intracysticCometTail: true }, "ktirads");
    expect(generateReportText(...cometTail)).toContain("intracystic echogenic foci and comet-tail artifact");
    expect(generateReportText(...cometTail)).not.toContain("Pure cyst");
  });

  it("gives every diameter that was typed", () => {
    expect(generateReportText(...report(SOLID_HYPO, "acr", "1.6 1.2x1.1"))).toContain("Nodule 1 (1.6 x 1.2 x 1.1 cm)");
    expect(generateAutoImpression(...report(SOLID_HYPO, "acr", "1.2 1.6"))).toContain("FNA recommended");
  });

  it("gives the FNA advice with its subject, and the follow-up", () => {
    // mixed 1 + hypoechoic 2 = 3 → TR3
    const findings: CompareInput = { ...EMPTY_COMPARE_INPUT, composition: "predominantly_cystic", echogenicity: "mild_hypo", shape: "oval", margin: "smooth", foci: ["none"] };
    expect(generateAutoImpression(...report(findings, "acr", "1.8"))).toContain(
      "TR3 (Mildly Suspicious). FNA not indicated at this size. Follow-up US recommended.",
    );
  });

  it("states nothing about lymph nodes until the reader does", () => {
    const [state, scored] = report(SOLID_HYPO);
    const text = (status: "" | "normal" | "abnormal") =>
      generateReportText({ ...state, lymphNodes: { ...state.lymphNodes, status } }, scored);
    expect(text("")).not.toMatch(/lymph/i);
    expect(text("normal")).toContain("No suspicious cervical lymphadenopathy.");
    expect(text("abnormal").match(/abnormal/gi)).toHaveLength(2);
  });
});
