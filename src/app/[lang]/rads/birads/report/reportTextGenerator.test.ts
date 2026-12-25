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
});
