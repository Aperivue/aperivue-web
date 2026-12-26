import { describe, expect, it } from "vitest";
import { generateCradsReportText as text } from "./reportTextGenerator";
import { createBlankReport, type CradsReportInput } from "./types";

const report = (o: Partial<CradsReportInput>): string => text({
  ...createBlankReport(), quality: "adequate", malignantMass: "no", diverticular: "none", polyps: "none", subepithelial: "no",
  extracolonic: "E1/E2", ...o,
});
const polyp = { polyps: "present", polypMm: 8, polypCount: "2", grownC2a: "no" } as const;

describe("C-RADS report text", () => {
  it("states the polyp, both categories and the recommendations", () => {
    const t = report({ ...polyp, morphology: "sessile", polypSegment: "sigmoid", measuredOn: "3d", extracolonic: "E3", extracolonicFindings: "Bosniak III cyst, left kidney." });
    expect(t).toContain("Largest polyp: sessile, 8 mm on 3D view in the sigmoid colon.\nNumber of polyps of 6–9 mm: 2.");
    expect(t).toContain("1. C-RADS C2a: Intermediate polyp. Two polyps of 6–9 mm. Recommendation: Repeat CTC in 3 years or colonoscopy referral.");
    expect(t).toContain("EXTRACOLONIC FINDINGS:\nBosniak III cyst, left kidney.");
    expect(t).toContain("2. C-RADS E3: Likely clinically unimportant extracolonic finding. Further workup may be warranted.");
  });

  it("prints nothing that was not entered", () => {
    const blank = text(createBlankReport());
    expect(blank).toBe("CT COLONOGRAPHY: C-RADS v2023\n\nIMPRESSION:\nIncomplete input. No C-RADS category is given.");
    const mass = text({ ...createBlankReport(), quality: "adequate", malignantMass: "yes" });
    expect(mass).toContain("C-RADS C4");
    expect(mass).not.toMatch(/polyp|subepithelial|diverticular|COMPARISON|undefined|null|NaN/);
    expect(mass).toContain("no E category entered");
  });

  it("leaves out answers whose question no longer applies", () => {
    expect(report({ ...polyp, polyps: "none", morphology: "flat", polypSegment: "cecum" })).not.toMatch(/flat|cecum|8 mm/);
    expect(report({ malignantMass: "no", massSegment: "cecum", diverticularSegment: "sigmoid", subepithelialSegment: "rectum" })).not.toMatch(/cecum|sigmoid|rectum/);
    expect(report({ ...polyp, polypMm: 12, grownC2a: "yes" })).not.toMatch(/growth|Number of polyps/i);
  });

  it("neither prints nor scores a size that may be in cm", () => {
    const t = report({ ...polyp, polypMm: 1.2 });
    expect(t).not.toContain("1.2");
    expect(t).toContain("No C category is given.");
  });

  it("gives one part of the impression while the other is missing", () => {
    expect(report({ polyps: "" })).toMatch(/1\. Colonic findings: incomplete input\..*\n2\. C-RADS E1\/E2/);
  });

  it("uses an edited impression as it stands", () => {
    expect(report({ impressionOverride: "Edited." })).toMatch(/IMPRESSION:\nEdited\.$/);
  });
});
