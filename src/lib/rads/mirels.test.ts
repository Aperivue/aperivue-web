import { describe, expect, it } from "vitest";
import {
  MIRELS_NATURE, MIRELS_PAIN, MIRELS_SITES, MIRELS_SIZE, mirelsMissing, scoreMirels, type MirelsInput,
} from "./mirels";

/** Every component at 1 point. */
const low: MirelsInput = { site: "humerus", pain: "mild", nature: "blastic", size: "under" };
const high: MirelsInput = { site: "femur_peritrochanteric", pain: "functional", nature: "lytic", size: "over" };

describe("component points (Table 1)", () => {
  it.each([
    [{ site: "humerus" }, 1], [{ site: "radius" }, 1], [{ site: "ulna" }, 1],
    [{ site: "femur_other" }, 2], [{ site: "tibia" }, 2], [{ site: "fibula" }, 2], [{ site: "femur_peritrochanteric" }, 3],
    [{ pain: "mild" }, 1], [{ pain: "moderate" }, 2], [{ pain: "functional" }, 3],
    [{ nature: "blastic" }, 1], [{ nature: "mixed" }, 2], [{ nature: "lytic" }, 3],
    [{ size: "under" }, 1], [{ size: "middle" }, 2], [{ size: "over" }, 3],
  ] as [Partial<MirelsInput>, number][])("%o scores %i", (input, points) => {
    expect(scoreMirels({ ...low, ...input })!.total).toBe(3 + points);
  });
});

describe("advice (Table 2)", () => {
  it.each([
    [4, low, "≤7", "Radiotherapy and observation"],
    [7, { ...low, site: "tibia", nature: "lytic" }, "≤7", "Radiotherapy and observation"],
    [8, { ...low, site: "tibia", nature: "lytic", size: "middle" }, "8", "Clinical judgment"],
    [9, { ...low, site: "tibia", nature: "lytic", size: "over" }, "≥9", "Prophylactic fixation"],
    [12, high, "≥9", "Prophylactic fixation"],
  ] as [number, MirelsInput, string, string][])("%i points", (total, input, range, action) => {
    expect(scoreMirels(input)).toMatchObject({ total, range, action });
  });

  it("names fixation at a score of 8, where the abstract and the table differ", () => {
    expect(scoreMirels({ ...low, site: "tibia", nature: "lytic", size: "middle" })!.recommendation).toMatch(/clinical judgment and consider prophylactic fixation/);
  });
});

describe("no score", () => {
  it.each([["site", "Site"], ["pain", "Pain"], ["nature", "Lesion"], ["size", "Size"]] as const)("without %s", (field, label) => {
    expect(scoreMirels({ ...high, [field]: "" })).toBeNull();
    expect(mirelsMissing({ ...high, [field]: "" })).toEqual([label]);
  });

  it("for a painless lesion, which is an entry and not a missing one", () => {
    expect(scoreMirels({ ...high, pain: "none" })).toBeNull();
    expect(mirelsMissing({ ...high, pain: "none" })).toEqual([]);
  });
});

describe("fuzz", () => {
  it("keeps its invariants over 10,000 random inputs", () => {
    let seed = 19891;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const value = <T,>(xs: readonly { value: T }[]) => (rnd() < 0.05 ? "" as const : xs[Math.floor(rnd() * xs.length)].value);
    let scored = 0;
    for (let i = 0; i < 10_000; i++) {
      const input: MirelsInput = { site: value(MIRELS_SITES), pain: value(MIRELS_PAIN), nature: value(MIRELS_NATURE), size: value(MIRELS_SIZE) };
      const result = scoreMirels(input);
      expect(result === null).toBe(Object.values(input).includes("") || input.pain === "none");
      if (!result) continue;
      scored++;
      expect(result.points.reduce((sum, p) => sum + p.points, 0)).toBe(result.total);
      expect(result.total).toBeGreaterThanOrEqual(4);
      expect(result.total).toBeLessThanOrEqual(12);
      expect(result.range).toBe(result.total <= 7 ? "≤7" : result.total === 8 ? "8" : "≥9");
    }
    expect(scored).toBeGreaterThan(5000);
  });
});
