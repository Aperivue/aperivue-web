import { describe, it, expect } from "vitest";
import { generateAutoImpression } from "./reportTextGenerator";
import type { BiRadsReportState } from "./types";

describe("BI-RADS auto-impression", () => {
  it.each(["mammo", "us", "mri"] as const)("%s: no category selected is not reported as negative", (modality) => {
    const state = { modality, lesions: [{ label: "Finding 1", selectedCategory: "" }] } as unknown as BiRadsReportState;
    const text = generateAutoImpression(state);
    expect(text).toContain("No BI-RADS category selected");
    expect(text).not.toContain("Negative");
  });

  it.each([
    ["mammo", { mammoFindingType: "asymmetry", asymmetryType: "" }, "Asymmetry"],
    ["us", { usFindingType: "special_case", usSpecialCase: "" }, "Special case"],
    ["mri", { mriFindingType: "non_enhancing_finding", mriNonEnhancingType: "" }, "Non-enhancing finding"],
  ])("%s: names the finding when its type was not selected", (modality, finding, expected) => {
    const lesion = { label: "Finding 1", selectedCategory: "2", laterality: "", clockPosition: "", depth: "", ...finding };
    const text = generateAutoImpression({ modality, lesions: [lesion] } as unknown as BiRadsReportState);
    expect(text).toContain(`Finding 1 — ${expected}.`);
    expect(text).not.toContain("Not selected");
  });
});
