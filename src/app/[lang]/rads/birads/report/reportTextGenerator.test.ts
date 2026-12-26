import { describe, it, expect } from "vitest";
import { generateAutoImpression, generateBiRadsReportText, isImpressionOutdated } from "./reportTextGenerator";
import type { BiRadsLesion, BiRadsReportState } from "./types";

const MODALITIES = ["mammo", "us", "mri"] as const;

const lesion = (changes: Partial<BiRadsLesion> = {}): BiRadsLesion => ({
  id: "1", label: "Finding 1",
  laterality: "", position: "", depth: "", distanceFromNippleCm: "",
  size: { mammo: ["", "", ""], us: ["", "", ""], mri: ["", "", ""] },
  selectedCategory: { mammo: "", us: "", mri: "" },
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
  impressionBasis: "",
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
    const text = generateAutoImpression(report({ modality, lesions: [lesion({ findingType, selectedCategory: { mammo: "2", us: "2", mri: "2" } })] }));
    expect(text).toContain(`Finding 1 — ${expected}.`);
    expect(text).not.toContain("Not selected");
  });

  it("keeps the two category 0 assessments apart", () => {
    const text = (selectedCategory: "0-imaging" | "0-prior") =>
      generateAutoImpression(report({ lesions: [lesion({ selectedCategory: { mammo: selectedCategory, us: "", mri: "" } })] }));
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
    expect(text).not.toMatch(/Not selected|Not specified|undefined|Density|Tissue|BPE|Associated|COMPARISON/);
  });

  it("writes a mammography finding", () => {
    const text = generateBiRadsReportText(
      report({
        tissue: { mammo: { density: "c" }, us: {}, mri: {} },
        lesions: [
          lesion({
            laterality: "left", position: "upper_outer", distanceFromNippleCm: "4", size: { mammo: ["1.2", "", ""], us: ["9", "", ""], mri: ["", "", ""] },
            selectedCategory: { mammo: "4C", us: "2", mri: "" },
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

describe("BI-RADS report consistency", () => {
  const cat = (mammo: BiRadsLesion["selectedCategory"]["mammo"]) => ({ mammo, us: "", mri: "" }) as const;
  const type = (mammo: string) => ({ mammo, us: "", mri: "" });

  it("does not carry a size or a category over to another modality", () => {
    const lesions = [
      lesion({ size: { mammo: ["", "", ""], us: ["12", "", ""], mri: ["", "", ""] }, selectedCategory: { mammo: "", us: "4A", mri: "" } }),
    ];
    const us = generateBiRadsReportText(report({ modality: "us", lesions }));
    expect(us).toContain("12 mm");
    expect(us).toContain("BI-RADS 4A");
    const mammo = generateBiRadsReportText(report({ modality: "mammo", lesions }));
    expect(mammo).not.toMatch(/12|4A/);
  });

  it.each(["3", "4A", "4B", "4C", "5"] as const)("no finding with category %s is a conflict, not an assessment", (c) => {
    const text = generateBiRadsReportText(report({ lesions: [lesion({ findingType: type("no_finding"), selectedCategory: cat(c) })] }));
    expect(text).toContain("Correct the finding type or the category.");
    expect(text).not.toMatch(/Tissue diagnosis|Malignancy risk|Short-interval/);
  });

  it.each(["0-imaging", "0-prior", "1", "2", "6"] as const)("no finding with category %s is reported", (c) => {
    const text = generateBiRadsReportText(report({ lesions: [lesion({ findingType: type("no_finding"), selectedCategory: cat(c) })] }));
    expect(text).not.toContain("Correct the finding type");
    expect(text).toContain("Malignancy risk");
  });

  it("lists a finding without a category in the impression", () => {
    const text = generateAutoImpression(
      report({
        lesions: [
          lesion({ findingType: type("mass"), selectedCategory: cat("2") }),
          lesion({ id: "2", label: "Finding 2", findingType: type("asymmetry") }),
        ],
      }),
    );
    expect(text.split("\n")).toEqual([
      "1. Finding 1 — Mass. BI-RADS 2 (Benign). Routine mammography screening.",
      "2. Finding 2 — Asymmetry. BI-RADS category pending.",
    ]);
  });

  it("prints a comparison only when one is entered", () => {
    const clinicalInfo = { indication: "", customIndication: "", comparison: "Mammography 2025-04" };
    expect(generateBiRadsReportText(report({ clinicalInfo }))).toContain("COMPARISON: Mammography 2025-04");
  });

  it("tells when an edited impression is out of date", () => {
    const before = report({ lesions: [lesion({ selectedCategory: cat("2") })] });
    const edited = { ...before, impressionOverride: "Benign.", impressionBasis: generateAutoImpression(before) };
    expect(isImpressionOutdated(before)).toBe(false);
    expect(isImpressionOutdated(edited)).toBe(false);
    expect(isImpressionOutdated({ ...edited, lesions: [lesion({ selectedCategory: cat("5") })] })).toBe(true);
    expect(isImpressionOutdated({ ...edited, modality: "us" })).toBe(true);
  });
});
