import { describe, expect, it } from "vitest";
import {
  APPLICABILITY_OPTIONS, FLEISCHNER_NODULE_TYPES, FLEISCHNER_RISKS, NODULE_COUNTS,
  roundMm, scoreFleischner, type FleischnerInput,
} from "./fleischner";

const base: FleischnerInput = {
  applicability: "applies", count: "single", type: "solid", sizeMm: 7, longMm: null, solidMm: null, risk: "low", otherSixMm: "", suspicious: "",
};
const rec = (o: Partial<FleischnerInput>) => scoreFleischner({ ...base, ...o })?.recommendation ?? null;

// Written from Table 1 of the 2017 guideline, not from the engine.
// Recommendation 2: a larger or more suspicious nodule follows the guidelines for solitary nodules.
const SOLITARY = " The most suspicious nodule is >8 mm, so also consider the options for a solitary nodule: CT at 3 months, PET/CT, or tissue sampling.";

describe("Table 1A and recommendation 2, solid nodules", () => {
  it.each([
    ["single", "low", 5, "No routine follow-up."],
    ["single", "high", 5, "Optional CT at 12 months."],
    ["single", "low", 6, "CT at 6–12 months, then consider CT at 18–24 months."],
    ["single", "low", 8, "CT at 6–12 months, then consider CT at 18–24 months."],
    ["single", "high", 6, "CT at 6–12 months, then CT at 18–24 months."],
    ["single", "high", 8, "CT at 6–12 months, then CT at 18–24 months."],
    ["single", "low", 9, "Consider CT at 3 months, PET/CT, or tissue sampling."],
    ["single", "high", 9, "Consider CT at 3 months, PET/CT, or tissue sampling."],
    ["multiple", "low", 6, "CT at 3–6 months, then consider CT at 18–24 months."],
    ["multiple", "low", 8, "CT at 3–6 months, then consider CT at 18–24 months."],
    ["multiple", "low", 9, `CT at 3–6 months, then consider CT at 18–24 months.${SOLITARY}`],
    ["multiple", "high", 6, "CT at 3–6 months, then CT at 18–24 months."],
    ["multiple", "high", 8, "CT at 3–6 months, then CT at 18–24 months."],
    ["multiple", "high", 20, `CT at 3–6 months, then CT at 18–24 months.${SOLITARY}`],
  ] as const)("%s, %s risk, %d mm", (count, risk, sizeMm, expected) => {
    expect(rec({ count, risk, sizeMm })).toBe(expected);
  });

  it("uses the largest nodule, not only the dominant one, for the 6 mm threshold", () => {
    const small = { count: "multiple", sizeMm: 5 } as const;
    expect(rec({ ...small, risk: "low", otherSixMm: "no" })).toBe("No routine follow-up.");
    expect(rec({ ...small, risk: "high", otherSixMm: "no" })).toBe("Optional CT at 12 months.");
    expect(rec({ ...small, risk: "low", otherSixMm: "yes" })).toBe("CT at 3–6 months, then consider CT at 18–24 months.");
  });
});

describe("Table 1B and recommendation 4, subsolid nodules", () => {
  it.each([
    ["ground glass <6", { type: "ground_glass", sizeMm: 5 }, "No routine follow-up."],
    ["ground glass ≥6", { type: "ground_glass", sizeMm: 6 }, "CT at 6–12 months to confirm persistence, then CT every 2 years until 5 years."],
    ["part-solid <6", { type: "part_solid", sizeMm: 5 }, "No routine follow-up."],
    ["part-solid ≥6, solid <6", { type: "part_solid", sizeMm: 12, solidMm: 5 },
      "CT at 3–6 months to confirm persistence. If unchanged and the solid component remains <6 mm, annual CT for 5 years."],
    ["part-solid, solid 6", { type: "part_solid", sizeMm: 12, solidMm: 6, suspicious: "no" }, "CT at 3–6 months to confirm persistence."],
    ["part-solid, solid 6, suspicious", { type: "part_solid", sizeMm: 12, solidMm: 6, suspicious: "yes" }, "PET/CT, biopsy, or resection."],
    ["part-solid, solid 9 in a nodule of 11 x 6", { type: "part_solid", sizeMm: 8.5, longMm: 11, solidMm: 9 }, "PET/CT, biopsy, or resection."],
    ["part-solid, solid 9", { type: "part_solid", sizeMm: 12, solidMm: 9 }, "PET/CT, biopsy, or resection."],
    ["multiple <6", { count: "multiple", type: "ground_glass", sizeMm: 4, otherSixMm: "no" }, "CT at 3–6 months. If stable, consider CT at 2 and 4 years."],
    ["multiple ≥6", { count: "multiple", type: "part_solid", sizeMm: 8 }, "CT at 3–6 months. Base further management on the most suspicious nodule."],
  ] as [string, Partial<FleischnerInput>, string][])("%s", (_, input, expected) => {
    expect(rec({ risk: "", ...input })).toBe(expected);
  });
});

describe("size", () => {
  it("rounds to the nearest millimetre", () => {
    expect([5.4, 5.5, 8.4, 8.5].map(roundMm)).toEqual([5, 6, 8, 9]);
    expect(rec({ sizeMm: 5.4 })).toBe("No routine follow-up.");
    expect(rec({ sizeMm: 8.4 })).toMatch(/^CT at 6–12 months/);
    expect(rec({ sizeMm: 8.5 })).toMatch(/PET\/CT/);
  });
});

describe("exclusions", () => {
  it.each(["under35", "screening", "known_cancer", "immunosuppressed"] as const)("%s ends the assessment without a size", (applicability) => {
    const r = scoreFleischner({ ...base, applicability, count: "", type: "", sizeMm: null, risk: "" });
    expect(r).toMatchObject({ applies: false, sizeClass: null, action: "Guideline not applicable" });
  });
});

describe("incomplete input returns null", () => {
  it.each([
    ["applicability", { applicability: "" }],
    ["count", { count: "" }],
    ["type", { type: "" }],
    ["size", { sizeMm: null }],
    ["zero size", { sizeMm: 0 }],
    ["size under 1 mm", { sizeMm: 0.8 }],
    ["mass over 30 mm", { sizeMm: 31 }],
    ["solid component larger than the most suspicious of several nodules", { count: "multiple", type: "part_solid", sizeMm: 7, solidMm: 9 }],
    ["risk of a solid nodule", { risk: "" }],
    ["risk of multiple solid nodules", { count: "multiple", risk: "" }],
    ["other nodules when the dominant one is <6 mm", { count: "multiple", sizeMm: 5 }],
    ["solid component", { type: "part_solid", sizeMm: 10 }],
    ["solid component under 1 mm", { type: "part_solid", sizeMm: 10, solidMm: 0.9 }],
    ["solid component longer than the long axis", { type: "part_solid", sizeMm: 10, longMm: 12, solidMm: 13 }],
    ["solid component larger than the nodule", { type: "part_solid", sizeMm: 10, solidMm: 11 }],
    ["morphology for a 6–8 mm solid component", { type: "part_solid", sizeMm: 10, solidMm: 7 }],
  ] as [string, Partial<FleischnerInput>][])("%s", (_, input) => {
    expect(scoreFleischner({ ...base, ...input })).toBeNull();
  });

  it("does not ask for risk where the table does not use it", () => {
    expect(rec({ sizeMm: 9, risk: "" })).not.toBeNull();
    expect(rec({ type: "ground_glass", risk: "" })).not.toBeNull();
  });
});

describe("fuzz", () => {
  it("keeps its invariants over 10,000 random inputs", () => {
    let seed = 20171;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];
    const values = <T,>(xs: readonly { value: T }[]) => ["" as const, ...xs.map((x) => x.value)];
    let scored = 0;
    for (let i = 0; i < 10_000; i++) {
      const input: FleischnerInput = {
        applicability: rnd() < 0.8 ? "applies" : pick(values(APPLICABILITY_OPTIONS)),
        count: pick(values(NODULE_COUNTS)), type: pick(values(FLEISCHNER_NODULE_TYPES)), risk: pick(values(FLEISCHNER_RISKS)),
        sizeMm: rnd() < 0.1 ? null : rnd() * 30, longMm: null, solidMm: rnd() < 0.2 ? null : rnd() * 15,
        otherSixMm: pick(["", "yes", "no"]), suspicious: pick(["", "yes", "no"]),
      };
      const r = scoreFleischner(input);
      if (!r) continue;
      scored++;
      expect(r.recommendation && r.rationale && r.action).toBeTruthy();
      if (!r.applies) { expect(input.applicability).not.toBe("applies"); continue; }
      const size = Math.round(input.sizeMm!);
      if (size >= 6) expect(r.recommendation).not.toBe("No routine follow-up.");
      if (r.sizeClass === "<6 mm") expect(size).toBeLessThan(6);
      if (/resection\.$/.test(r.recommendation)) expect([input.type, input.count]).toEqual(["part_solid", "single"]);
    }
    expect(scored).toBeGreaterThan(3000);
  });
});
