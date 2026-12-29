import { describe, expect, it } from "vitest";
import { generateCradsReportText as text } from "./reportTextGenerator";
import { editForm, examRows } from "../sections/examRows";
import { createBlankForm, createBlankReport, polypSizeError, toReport, type CradsForm, type CradsReportInput } from "./types";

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

  it("mentions a previous C2a polyp only when it has grown", () => {
    expect(report(polyp)).not.toMatch(/previously/);
    expect(report({ ...polyp, grownC2a: "yes" })).toContain("Unequivocal growth of a polyp previously categorized as C2a.");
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

describe("C-RADS form", () => {
  const form = (...patches: Partial<CradsForm>[]) => patches.reduce(editForm, createBlankForm());

  it("clears answers whose row has gone", () => {
    const f = form({ quality: "adequate", polyps: "present" }, { polypSize: "8" }, { polypCount: "3+", morphology: "flat", polypSegment: "cecum" }, { polyps: "none" }, { polyps: "present" });
    expect(f).toMatchObject({ polypSize: "", polypCount: "", morphology: "", polypSegment: "" });
    expect(form({ malignantMass: "yes" }, { massSegment: "cecum" }, { malignantMass: "no" }).massSegment).toBe("");
  });

  it.each(["1.2", "1.2 cm", "<6", "8 6", "1,200", "-8", "5"])("refuses the size %s", (polypSize) => {
    const f = form({ quality: "adequate", malignantMass: "no", diverticular: "none", subepithelial: "no", polyps: "present" }, { polypSize });
    expect(polypSizeError(f)).toBeTruthy();
    expect(text(toReport(f))).toContain("No C-RADS category is given.");
  });

  it("points to C2b when the collapsed segment may be the diverticular area itself", () => {
    const hint = (patch: Partial<CradsForm>) => examRows(form(patch), () => {}).find((r) => r.id === "diverticular")?.hint;
    for (const diverticular of ["likely_benign", "uncertain"] as const) {
      expect(hint({ quality: "insufflation", diverticular })).toMatch(/only collapsed segment, select Adequate/);
      expect(hint({ quality: "preparation", diverticular })).not.toMatch(/collapsed/);
    }
    expect(hint({ quality: "insufflation", diverticular: "none" })).not.toMatch(/collapsed/);
  });

  it("asks only for what can still change the category", () => {
    const needed = (f: CradsForm) => examRows(f, () => {}).filter((r) => r.required && r.kind === "choice" && r.value === "").map((r) => r.id);
    expect(needed(form({ quality: "adequate", polyps: "present" }, { polypSize: "12" }))).toEqual(["malignantMass", "diverticular"]);
    expect(needed(form({ quality: "adequate", malignantMass: "no", diverticular: "none", subepithelial: "no", polyps: "present" }, { polypSize: "8" }))).toEqual(["polypCount", "grownC2a"]);
    expect(needed(form({ quality: "adequate", malignantMass: "no", diverticular: "none", polyps: "present" }, { polypSize: "35" }))).toEqual(["morphology"]);
  });
});
