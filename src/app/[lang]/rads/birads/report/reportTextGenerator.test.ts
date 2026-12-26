import { describe, it, expect } from "vitest";
import { generateAutoImpression, generateBiRadsReportText } from "./reportTextGenerator";
import type { BiRadsLesion, BiRadsReportState } from "./types";

const MODALITIES = ["mammo", "us", "mri"] as const;

const lesion = (changes: Partial<BiRadsLesion> = {}): BiRadsLesion => ({
  id: "1", label: "Finding 1",
  laterality: "", position: "", depth: "", distanceFromNippleCm: "",
  sizeA: "", sizeB: "", sizeC: "",
  selectedCategory: "",
  findingType: { mammo: "", us: "", mri: "" },
  descriptors: { mammo: {}, us: {}, mri: {} },
  notes: "",
  ...changes,
});

const report = (changes: Partial<BiRadsReportState> = {}): BiRadsReportState => ({
  modality: "mammo",
  clinicalInfo: { indication: "", customIndication: "", comparison: "" },
  tissue: { mammo: {}, us: {}, mri: {} },
  lesions: [lesion()],
  activeLesionId: "1",
  otherFindings: "",
  impressionOverride: null,
  ...changes,
});

describe("BI-RADS auto-impression", () => {
  it.each(MODALITIES)("%s: no category selected is not reported as negative", (modality) => {
    const text = generateAutoImpression(report({ modality }));
    expect(text).toContain("No BI-RADS category selected");
    expect(text).not.toContain("Negative");
  });

  it.each([
    ["mammo", "asymmetry", "Asymmetry"],
    ["us", "special_case", "Special case"],
    ["mri", "typically_benign", "Other finding, typically benign"],
  ] as const)("%s: names the finding when its type was not selected", (modality, type, expected) => {
    const findingType = { mammo: "", us: "", mri: "", [modality]: type };
    const text = generateAutoImpression(report({ modality, lesions: [lesion({ findingType, selectedCategory: "2" })] }));
    expect(text).toContain(`Finding 1 — ${expected}.`);
    expect(text).not.toContain("Not selected");
  });

  it("keeps the two category 0 assessments apart", () => {
    const text = (selectedCategory: "0-imaging" | "0-prior") =>
      generateAutoImpression(report({ lesions: [lesion({ selectedCategory })] }));
    expect(text("0-imaging")).toBe(
      "1. Finding 1. BI-RADS 0 (Incomplete: Need Additional Imaging Evaluation). Recall for additional imaging.",
    );
    expect(text("0-prior")).toBe(
      "1. Finding 1. BI-RADS 0 (Incomplete: Need Prior Mammograms for Comparison). Comparison to prior examination(s) needed.",
    );
  });
});

describe("BI-RADS report", () => {
  it.each(MODALITIES)("%s: leaves out everything that was not selected", (modality) => {
    const text = generateBiRadsReportText(report({ modality }));
    expect(text).not.toMatch(/Not selected|Not specified|undefined|Density|Tissue|BPE|Associated/);
  });

  it("writes a mammography finding", () => {
    const text = generateBiRadsReportText(
      report({
        tissue: { mammo: { density: "c" }, us: {}, mri: {} },
        lesions: [
          lesion({
            laterality: "left", position: "upper_outer", distanceFromNippleCm: "4", sizeA: "1.2", selectedCategory: "4C",
            findingType: { mammo: "mass", us: "", mri: "" },
            descriptors: {
              mammo: { massShape: "irregular", massMargin: "spiculated", secondary: ["calcifications"], associated: ["skin_retraction"] },
              us: { massShape: "oval" },
              mri: {},
            },
          }),
        ],
      }),
    );
    expect(text).toContain("Breast Density: C (heterogeneously dense, which may obscure small masses).");
    expect(text).toContain(
      [
        "1. Finding 1 (Left breast, upper outer quadrant, 4 cm from nipple, 1.2 cm):",
        "   Mass: irregular, spiculated margin.",
        "   Secondary findings: calcifications.",
        "   Associated features: skin retraction.",
        "   BI-RADS 4C — High Suspicion for Malignancy. Malignancy risk: >50% to <95%.",
        "   Management: Tissue diagnosis.",
      ].join("\n"),
    );
  });
});
