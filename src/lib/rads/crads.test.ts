import { describe, expect, it } from "vitest";
import {
  createBlankCradsInput, CRADS_DIVERTICULAR, CRADS_EXTRACOLONIC, CRADS_MORPHOLOGIES, CRADS_POLYP_COUNTS, CRADS_POLYPS,
  CRADS_QUALITIES, scoreCrads, visibleCradsInput, type CradsInput,
} from "./crads";

/** Adequate study, every question answered, nothing found. */
const normal: CradsInput = {
  ...createBlankCradsInput(), quality: "adequate", malignantMass: "no", diverticular: "none", polyps: "none",
  subepithelial: "no", extracolonic: "E1/E2",
};
const colonic = (o: Partial<CradsInput>) => scoreCrads({ ...normal, ...o }).colonic;
const polyp = (polypMm: number, o: Partial<CradsInput> = {}): Partial<CradsInput> =>
  ({ polyps: "present", polypMm, polypCount: "1", grownC2a: "no", ...o });

// Written from the ACR v2023 table (page 1) and the 2023 update article, not from the engine.
describe("colonic categories", () => {
  it.each([
    ["inadequate preparation", { quality: "preparation" }, "C0", /Repeat CTC or consider an alternative/],
    ["collapsed segment", { quality: "insufflation" }, "C0", /Repeat CTC or consider an alternative/],
    ["awaiting priors", { quality: "awaiting_prior" }, "C0", /Amend/],
    ["normal colon", {}, "C1", /every 5–10 years/],
    ["one polyp of 6 mm", polyp(6), "C2a", /3 years or colonoscopy/],
    ["two polyps of 9 mm", polyp(9, { polypCount: "2" }), "C2a", /3 years or colonoscopy/],
    ["diverticular area, likely benign", { diverticular: "likely_benign" }, "C2b", /in 5 years/],
    ["diverticular area, uncertain", { diverticular: "uncertain" }, "C2b", /within 3 years/],
    ["polyp of 10 mm", polyp(10), "C3", /Colonoscopy referral/],
    ["polyp of 29 mm", polyp(29), "C3", /Colonoscopy referral/],
    ["three polyps of 6 mm", polyp(6, { polypCount: "3+" }), "C3", /Colonoscopy referral/],
    ["subepithelial lesion ≥10 mm", { subepithelial: "yes" }, "C3", /Colonoscopy referral/],
    ["C2a polyp that grew", polyp(8, { grownC2a: "yes" }), "C3", /Colonoscopy referral/],
    ["malignant-appearing mass", { malignantMass: "yes" }, "C4", /surgical and\/or oncologic/],
    ["polypoid mass of 30 mm", polyp(30, { morphology: "sessile" }), "C4", /surgical and\/or oncologic/],
    ["diverticular area, high concern", { diverticular: "high_concern" }, "C4", /surgical and\/or oncologic/],
  ] as [string, Partial<CradsInput>, string, RegExp][])("%s", (_, input, category, management) => {
    const r = colonic(input);
    expect(r?.category).toBe(category);
    expect(r?.management).toMatch(management);
  });
});

describe("readings where the source is silent", () => {
  it("does not round sizes", () => {
    expect(colonic(polyp(9.6))?.category).toBe("C2a");
  });
  it("keeps C3 and C4 on a limited study and says why it would be C0", () => {
    for (const quality of ["preparation", "insufflation", "awaiting_prior"] as const) {
      expect(colonic({ quality, malignantMass: "yes" })).toMatchObject({ category: "C4", notes: expect.arrayContaining([expect.stringMatching(/otherwise be C0/)]) });
      expect(colonic({ ...polyp(12), quality })).toMatchObject({ category: "C3", notes: [expect.stringMatching(/otherwise be C0/)] });
      expect(colonic({ ...polyp(7), quality })?.category).toBe("C0");
      expect(colonic({ diverticular: "likely_benign", quality })?.category).toBe("C0");
    }
  });
  it("puts a flat lesion ≥30 mm in C3 unless the reader calls it malignant", () => {
    expect(colonic(polyp(35, { morphology: "flat" }))?.category).toBe("C3");
    expect(colonic(polyp(35, { morphology: "flat", malignantMass: "yes" }))?.category).toBe("C4");
  });
  it("gives C2a over C2b and keeps the C2b advice as a note", () => {
    const r = colonic({ ...polyp(7), diverticular: "likely_benign" });
    expect(r?.category).toBe("C2a");
    expect(r?.notes[0]).toMatch(/C2b: Repeat examination in 5 years/);
  });
});

describe("extracolonic categories", () => {
  it.each([["E0", ""], ["E1/E2", "No additional workup."], ["E3", "Further workup may be warranted."], ["E4", "Further workup is needed."]] as const)(
    "%s", (extracolonic, management) => {
      expect(scoreCrads({ ...normal, extracolonic }).extracolonic).toMatchObject({ category: extracolonic, management });
    });
  it("is independent of the colonic category", () => {
    const r = scoreCrads({ ...createBlankCradsInput(), extracolonic: "E4" });
    expect(r.colonic).toBeNull();
    expect(r.extracolonic?.category).toBe("E4");
    expect(scoreCrads({ ...normal, extracolonic: "" })).toMatchObject({ colonic: { category: "C1" }, extracolonic: null });
  });
});

describe("incomplete input returns null", () => {
  it.each([
    ["quality", { quality: "" }],
    ["mass", { malignantMass: "" }],
    ["mass, with a C3 polyp", { ...polyp(12), malignantMass: "" }],
    ["diverticular area", { diverticular: "" }],
    ["polyps", { polyps: "" }],
    ["subepithelial lesion", { subepithelial: "" }],
    ["polyp size", { ...polyp(7), polypMm: null }],
    ["polyp count", polyp(7, { polypCount: "" })],
    ["growth", polyp(7, { grownC2a: "" })],
    ["shape from 30 mm", polyp(30)],
    ["shape from 30 mm on a limited study", polyp(30, { quality: "preparation" })],
    ["polyps, with a subepithelial lesion", { polyps: "", subepithelial: "yes" }],
    ["polyp size, with a subepithelial lesion", { ...polyp(7), polypMm: null, subepithelial: "yes" }],
    ["mass on a limited study", { quality: "preparation", malignantMass: "" }],
    ["diverticular area on a limited study", { quality: "insufflation", diverticular: "" }],
    ["polyps on a limited study", { quality: "preparation", polyps: "" }],
    ["polyp size on a limited study", { ...polyp(7), polypMm: null, quality: "preparation" }],
    ["polyp count on a limited study", polyp(7, { polypCount: "", quality: "awaiting_prior" })],
    ["growth on a limited study", polyp(7, { grownC2a: "", quality: "preparation" })],
    ["subepithelial lesion on a limited study", { quality: "preparation", subepithelial: "" }],
    ["size that may be in cm", polyp(1.2)],
    ["size under 6 mm", polyp(5.9)],
    ["not a number", polyp(Number.NaN)],
  ] as [string, Partial<CradsInput>][])("%s", (_, input) => expect(colonic(input)).toBeNull());
});

describe("hidden answers", () => {
  it("do not count after another answer changed", () => {
    expect(colonic(polyp(35, { morphology: "sessile", polypCount: "3+", grownC2a: "yes", polyps: "none" }))?.category).toBe("C1");
    expect(colonic(polyp(12, { polypCount: "3+", grownC2a: "yes" }))?.rationale).toEqual(["Polyp ≥10 mm."]);
    expect(colonic(polyp(7, { quality: "awaiting_prior", grownC2a: "yes" }))?.category).toBe("C0");
  });
});

describe("fuzz", () => {
  it("keeps its invariants over 10,000 random inputs", () => {
    let seed = 2023;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];
    const any = <T,>(xs: readonly { value: T }[]) => (rnd() < 0.1 ? ("" as const) : pick(xs).value);
    const yesNo = () => (rnd() < 0.1 ? "" : rnd() < 0.2 ? "yes" : "no") as CradsInput["malignantMass"];
    const seen = new Set<string>();
    for (let i = 0; i < 10_000; i++) {
      const input: CradsInput = {
        quality: rnd() < 0.6 ? "adequate" : any(CRADS_QUALITIES), malignantMass: yesNo(), diverticular: rnd() < 0.5 ? "none" : any(CRADS_DIVERTICULAR),
        polyps: any(CRADS_POLYPS), polypMm: rnd() < 0.1 ? null : rnd() * 45, polypCount: any(CRADS_POLYP_COUNTS),
        morphology: any(CRADS_MORPHOLOGIES), grownC2a: yesNo(), subepithelial: yesNo(), extracolonic: any(CRADS_EXTRACOLONIC),
      };
      const { colonic: r } = scoreCrads(input);
      expect(scoreCrads(visibleCradsInput(input)).colonic).toEqual(r);
      if (input.malignantMass === "yes" && r) expect(r.category).toBe("C4");
      if (!r) continue;
      seen.add(r.category);
      expect(r.management && r.rationale.length > 0).toBeTruthy();
      const large = input.polyps === "present" && input.polypMm! >= 10;
      if (large) expect(["C3", "C4"]).toContain(r.category);
      if (r.category === "C1") expect(input).toMatchObject({ quality: "adequate", malignantMass: "no", diverticular: "none", polyps: "none", subepithelial: "no" });
      if (r.category === "C0") expect(input.quality).not.toBe("adequate");
      // A given category does not rise when a blank answer is filled in.
      if (r.category !== "C4") {
        expect(input.malignantMass && input.diverticular && input.polyps).toBeTruthy();
        if (input.polyps === "present") expect(input.polypMm).not.toBeNull();
        if (r.category !== "C3") expect(input.subepithelial).not.toBe("");
      }
    }
    expect([...seen].sort()).toEqual(["C0", "C1", "C2a", "C2b", "C3", "C4"]);
  });
});
