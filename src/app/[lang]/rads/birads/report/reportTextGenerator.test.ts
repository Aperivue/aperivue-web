import { describe, it, expect } from "vitest";
import { generateAutoImpression, generateBiRadsReportText, impressionSource, isImpressionOutdated } from "./reportTextGenerator";
import { withFindingType, type BiRadsLesion, type BiRadsReportState } from "./types";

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
    expect(text.match(/BI-RADS category pending/g)).toHaveLength(2);
    expect(text).not.toMatch(/Correct|does not fit|Tissue diagnosis|Malignancy risk|Short-interval/);
  });

  it.each(["0-imaging", "0-prior", "1", "2", "6"] as const)("no finding with category %s is reported", (c) => {
    const text = generateBiRadsReportText(report({ lesions: [lesion({ findingType: type("no_finding"), selectedCategory: cat(c) })] }));
    expect(text).not.toContain("pending");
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
    const edited = { ...before, impressionOverride: "Benign.", impressionBasis: impressionSource(before) };
    expect(isImpressionOutdated(before)).toBe(false);
    expect(isImpressionOutdated(edited)).toBe(false);
    expect(isImpressionOutdated({ ...edited, lesions: [lesion({ selectedCategory: cat("5") })] })).toBe(true);
    expect(isImpressionOutdated({ ...edited, modality: "us" })).toBe(true);
    expect(isImpressionOutdated({ ...edited, otherFindings: "New axillary adenopathy" })).toBe(true);
    // Nothing chosen yet: both modalities have the same automatic impression
    const empty = report();
    const early = { ...empty, impressionOverride: "Benign.", impressionBasis: impressionSource(empty) };
    expect(isImpressionOutdated(early)).toBe(false);
    expect(isImpressionOutdated({ ...early, modality: "mri" })).toBe(true);
  });

  it("an abnormal finding with category 1 is a conflict, not a negative assessment", () => {
    const text = generateBiRadsReportText(
      report({
        lesions: [
          lesion({
            size: { mammo: ["2.5", "", ""], us: ["", "", ""], mri: ["", "", ""] },
            findingType: type("mass"),
            descriptors: { mammo: { massShape: "irregular", massMargin: "spiculated" }, us: {}, mri: {} },
            selectedCategory: cat("1"),
          }),
        ],
      }),
    );
    expect(text).not.toMatch(/Negative|Routine|BI-RADS 1/);
    expect(text).toContain("Mass: irregular, spiculated margin.");
  });

  it.each(["", "no_finding", "lymph_node", "special_case"])("category 1 is reported with finding type '%s'", (t) => {
    const text = generateBiRadsReportText(report({ lesions: [lesion({ findingType: type(t), selectedCategory: cat("1") })] }));
    expect(text).toContain("BI-RADS 1 — Negative");
  });

  it("no finding has a side, but no position or size", () => {
    const text = generateBiRadsReportText(
      report({
        lesions: [
          lesion({
            laterality: "right", position: "10", depth: "middle", distanceFromNippleCm: "4",
            size: { mammo: ["1.5", "", ""], us: ["", "", ""], mri: ["", "", ""] },
            findingType: type("no_finding"), selectedCategory: cat("1"),
          }),
        ],
      }),
    );
    expect(text).toContain("1. Finding 1 (Right breast):");
    expect(text).not.toMatch(/o'clock|1\.5|third|nipple/);
  });

  it("leaves out sizes of 0 or less and negative distances", () => {
    const at = (size: string, distanceFromNippleCm: string) =>
      generateBiRadsReportText(
        report({ lesions: [lesion({ size: { mammo: [size, "", ""], us: ["", "", ""], mri: ["", "", ""] }, distanceFromNippleCm })] }),
      );
    for (const size of ["0", "-2"]) expect(at(size, "-3")).toContain("1. Finding 1:");
    expect(at("0.4", "0")).toContain("1. Finding 1 (0 cm from nipple, 0.4 cm):");
  });

  it("another finding type starts without the descriptors of the first", () => {
    const mass = lesion({
      findingType: { mammo: "mass", us: "mass", mri: "" },
      descriptors: { mammo: { massShape: "oval" }, us: { associated: ["echogenic_rind"], elasticity: "hard" }, mri: {} },
    });
    const next = { ...mass, ...withFindingType(mass, "us", "calcifications") };
    expect(generateBiRadsReportText(report({ modality: "us", lesions: [next] }))).not.toContain("Associated features");
    expect(next.descriptors.mammo).toEqual({ massShape: "oval" });
  });

  it("names associated features and implant findings in the impression", () => {
    const features = lesion({
      findingType: type("associated_only"), selectedCategory: cat("4B"),
      descriptors: { mammo: { associated: ["nipple_retraction", "skin_thickening"] }, us: {}, mri: {} },
    });
    expect(generateAutoImpression(report({ lesions: [features] }))).toContain(
      "Finding 1 — Associated features: nipple retraction, skin thickening. BI-RADS 4B",
    );
    const implant = lesion({
      findingType: { mammo: "", us: "", mri: "implant" }, selectedCategory: { mammo: "", us: "", mri: "2" },
      descriptors: { mammo: {}, us: {}, mri: { implantStatus: "ruptured", implantFindings: ["linguine"] } },
    });
    expect(generateAutoImpression(report({ modality: "mri", lesions: [implant] }))).toContain(
      "Implant or augmentation: ruptured. Implant findings: linguine sign. BI-RADS 2",
    );
  });
});
