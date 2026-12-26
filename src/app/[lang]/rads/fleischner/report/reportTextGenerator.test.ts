import { describe, expect, it } from "vitest";
import { editForm } from "../sections/noduleRows";
import { generateFleischnerReportText as report } from "./reportTextGenerator";
import { createBlankForm, type FleischnerForm } from "./types";

const form = (o: Partial<FleischnerForm>): FleischnerForm => ({
  ...createBlankForm(), applicability: "applies", count: "single", type: "solid", size: "8 6", risk: "high", ...o,
});

describe("Fleischner report text", () => {
  it("states the nodule, both axes, the mean, the risk and the recommendation", () => {
    const text = report(form({ location: "rul" }));
    expect(text).toContain("Pulmonary nodule: solid, in the right upper lobe, 8 x 6 mm (mean 7 mm).");
    expect(text).toContain("Clinical risk of lung cancer: high.");
    expect(text).toContain("Fleischner Society 2017 recommendation: CT at 6–12 months, then CT at 18–24 months.");
  });

  it("reports the solid component and morphology of a part-solid nodule only", () => {
    const part = { type: "part_solid", size: "14 x 10", solidSize: "8 x 6", suspicious: "no" } as const;
    expect(report(form(part))).toContain("Solid component: 8 x 6 mm (long axis 8 mm).\nNo lobulated margin or cystic component.");
    expect(report(form({ ...part, type: "solid" }))).not.toMatch(/Solid component|cystic/);
  });

  it("measures the solid component by its long axis", () => {
    const text = report(form({ type: "part_solid", size: "14 x 10", solidSize: "4 x 9" }));
    expect(text).toContain("Solid component: 4 x 9 mm (long axis 9 mm).");
    expect(text).toContain("recommendation: PET/CT, biopsy, or resection.");
    expect(report(form({ type: "part_solid", size: "14 x 10", solidSize: "5" }))).toContain("Solid component: long axis 5 mm.");
  });

  it("accepts a solid component longer than the mean but not than the nodule", () => {
    const part = { type: "part_solid", solidSize: "9" } as const;
    expect(report(form({ ...part, size: "11 x 5" }))).toContain("PET/CT, biopsy, or resection.");
    expect(report(form({ ...part, size: "8" }))).toContain("Incomplete input.");
  });

  it("refuses a solid component whose short axis is larger than that of the nodule", () => {
    expect(report(form({ type: "part_solid", size: "12 4", solidSize: "12 11" }))).toContain("Incomplete input.");
    expect(report(form({ type: "part_solid", size: "12 4", solidSize: "4 9" }))).toContain("PET/CT, biopsy, or resection.");
  });

  it("describes a mass when an exclusion applies, but not a size under 1 mm", () => {
    const text = report(form({ applicability: "known_cancer", size: "40" }));
    expect(text).toContain("Pulmonary mass: solid, mean diameter 40 mm.");
    expect(text).toContain("guideline does not apply");
    expect(report(form({ applicability: "known_cancer", size: "0.8" }))).toContain("Incomplete input.");
  });

  it("states whether another nodule reaches 6 mm when the dominant one does not", () => {
    const text = report(form({ count: "multiple", size: "5", otherSixMm: "yes" }));
    expect(text).toContain("At least one other nodule is 6 mm or larger.");
    expect(text).toContain("CT at 3–6 months, then CT at 18–24 months.");
  });

  it("says that the guideline does not apply when there is an exclusion", () => {
    const text = report(form({ applicability: "screening" }));
    expect(text).toContain("does not apply. Use Lung-RADS");
    expect(text).not.toContain("recommendation: CT");
  });

  it("gives no recommendation and no placeholder values for incomplete input", () => {
    const text = report(createBlankForm());
    expect(text).toContain("Incomplete input.");
    expect(text).not.toMatch(/undefined|null|NaN|not specified|COMPARISON/i);
    expect(report(form({ risk: "" }))).toContain("Incomplete input.");
  });

  it("leaves out findings that no longer apply after another answer changed", () => {
    expect(report(form({ size: "12", risk: "high" }))).not.toContain("Clinical risk");
    expect(report(form({ size: "8 6", otherSixMm: "yes", suspicious: "yes" }))).not.toMatch(/other nodule|cystic/);
  });

  it("describes the nodule even when the guideline does not apply", () => {
    expect(report(form({ applicability: "known_cancer", size: "7" }))).toContain("solid, mean diameter 7 mm.");
    expect(report({ ...createBlankForm(), applicability: "known_cancer" })).not.toContain("FINDINGS");
  });

  it.each(["7 x 3 x 9", "0.4", "40", "1.5 cm", "-9", "<6", "1,200", "8,6"])("gives no recommendation for the size %s and does not print it", (size) => {
    const text = report(form({ size }));
    expect(text).toContain("Incomplete input.");
    expect(text).not.toContain(" mm");
  });

  it("does not state the type of nodules that were not described", () => {
    expect(report(form({ count: "multiple", size: "5", otherSixMm: "no" }))).toContain("Multiple nodules, all <6 mm, most suspicious nodule solid, high risk.");
  });

  it("gives no recommendation for a solid component that cannot be read or is larger than the nodule", () => {
    for (const solidSize of ["0.7 cm", "-7", "6 5 4", "20", "0.9", "0.4"])
      expect(report(form({ type: "part_solid", size: "14", solidSize }))).toContain("Incomplete input.");
  });

  it("clears the answers whose row has gone", () => {
    const part = form({ type: "part_solid", size: "14 x 10", solidSize: "8 x 6", suspicious: "yes", risk: "" });
    expect(editForm(part, { solidSize: "9" })).toMatchObject({ solidSize: "9", suspicious: "" });
    expect(editForm(part, { type: "solid" })).toMatchObject({ solidSize: "", suspicious: "", size: "14 x 10" });
    expect(editForm(form({}), { size: "12" }).risk).toBe("");
  });

  it("keeps an edited impression", () => {
    expect(report(form({ impressionOverride: "Edited." }))).toMatch(/IMPRESSION:\nEdited\.$/);
  });
});
