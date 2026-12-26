import { describe, it, expect } from "vitest";
import { generateAutoImpression, generateReportText } from "./reportTextGenerator";
import type { ReportNodule, ReportState, ScoredNodule } from "./types";
import { scoreNodule } from "./ReportContext";
import { shownFindings } from "../sections/noduleRows";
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

  it("writes only what was entered, for a pure cyst, a round nodule and EU-TIRADS", () => {
    const cyst = generateReportText(...report({ ...EMPTY_COMPARE_INPUT, composition: "cyst" }));
    expect(cyst).toContain("   Cystic or almost completely cystic.\n");
    expect(cyst).not.toContain("COMPARISON");
    const round = generateReportText(...report({ ...SOLID_HYPO, shape: "other_non_oval" }));
    expect(round).toContain("Not taller-than-wide");
    expect(round).not.toContain("Wider-than-tall");
    const eu = report({ ...SOLID_HYPO, composition: "predominantly_cystic", echogenicity: "marked_hypo" }, "eutirads");
    expect(generateReportText(...eu)).toContain("Predominantly cystic, markedly hypoechoic");
    const mixed = report({ ...SOLID_HYPO, echogenicity: "isoechoic", someHypoechoicTissue: true }, "eutirads");
    expect(generateReportText(...mixed)).toContain("Solid, isoechoic/hyperechoic with some hypoechoic tissue");
  });

  it("reports extra-thyroidal extension in every system, and the biopsy advice in K-TIRADS only", () => {
    const findings = { ...SOLID_HYPO, extrathyroidal: true };
    const k = generateReportText(...report(findings, "ktirads", "0.6"));
    expect(k).toContain("extra-thyroidal extension.");
    expect(k).toContain("consider biopsy of the most suspicious nodule regardless of size (K-TIRADS 2021)");
    const eu = generateReportText(...report(findings, "eutirads", "0.6"));
    expect(eu).toContain("extra-thyroidal extension.");
    expect(eu).not.toContain("regardless of size");
    expect(generateAutoImpression(...report(findings, "eutirads", "0.6"))).toContain("Extra-thyroidal extension. FNA not usually indicated");
    expect(generateReportText(...report(findings, "acr", "0.6")).match(/extra-thyroidal extension/gi)).toHaveLength(1);
    expect(generateReportText(...report(SOLID_HYPO, "ktirads", "0.6"))).not.toMatch(/extra-thyroidal|regardless/i);
    expect(shownFindings({ id: "1", label: "", location: "", size: "", findings }, "eutirads").extrathyroidal).toBe(true);
  });

  it("drops findings that are no longer on the screen", () => {
    const [state] = report({ ...SOLID_HYPO, foci: ["punctate"], entirelyCalcified: true }, "ktirads");
    expect(shownFindings(state.nodules[0], "ktirads")).toMatchObject({ entirelyCalcified: true, echogenicity: null, margin: null, foci: [] });
    expect(shownFindings(state.nodules[0], "acr")).toMatchObject({ echogenicity: "mild_hypo", margin: "smooth", foci: ["punctate"] });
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
