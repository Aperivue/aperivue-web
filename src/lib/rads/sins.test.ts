import { describe, expect, it } from "vitest";
import {
  scoreSins, SINS_ALIGNMENT, SINS_BONE, SINS_COLLAPSE, SINS_LEVELS, SINS_PAIN, SINS_POSTEROLATERAL,
  sinsMissing, sinsRegion, type SinsInput, type SinsLevel,
} from "./sins";

/** Every component at 0 points. */
const zero: SinsInput = { level: "S3", pain: "none", bone: "blastic", alignment: "normal", collapse: "none", posterolateral: "none" };
const total = (input: Partial<SinsInput>) => scoreSins({ ...zero, ...input })?.total;

describe("location points (Fisher 2010, Table 2)", () => {
  // Written out from the table, not derived from the engine.
  const expected: Record<string, number> = {
    Occiput: 3, C1: 3, C2: 3, C3: 2, C4: 2, C5: 2, C6: 2, C7: 3,
    T1: 3, T2: 3, T3: 1, T4: 1, T5: 1, T6: 1, T7: 1, T8: 1, T9: 1, T10: 1, T11: 3, T12: 3,
    L1: 3, L2: 2, L3: 2, L4: 2, L5: 3, S1: 3, S2: 0, S3: 0, S4: 0, S5: 0,
  };
  it("lists each level once, in order", () => expect(SINS_LEVELS).toEqual(Object.keys(expected)));
  it.each(Object.entries(expected))("%s scores %i", (level, points) => {
    expect(total({ level: level as SinsLevel })).toBe(points);
    expect(sinsRegion(level as SinsLevel).points).toBe(points);
  });
});

describe("other components (Fisher 2010, Tables 3-7)", () => {
  it.each([
    [{ pain: "mechanical" }, 3], [{ pain: "non_mechanical" }, 1], [{ pain: "none" }, 0],
    [{ bone: "lytic" }, 2], [{ bone: "mixed" }, 1], [{ bone: "blastic" }, 0],
    [{ alignment: "translation" }, 4], [{ alignment: "deformity" }, 2], [{ alignment: "normal" }, 0],
    [{ collapse: "over50" }, 3], [{ collapse: "under50" }, 2], [{ collapse: "involved" }, 1], [{ collapse: "none" }, 0],
    [{ posterolateral: "bilateral" }, 3], [{ posterolateral: "unilateral" }, 1], [{ posterolateral: "none" }, 0],
  ] as [Partial<SinsInput>, number][])("%o scores %i", (input, points) => expect(total(input)).toBe(points));
});

describe("published cases", () => {
  it.each([
    ["Fisher 2010, case 1, T10", { level: "T10", pain: "mechanical", bone: "lytic", alignment: "deformity", collapse: "over50", posterolateral: "bilateral" }, 14],
    ["Fisher 2010, case 2, upper cervical", { level: "C2", pain: "mechanical", bone: "lytic", alignment: "translation", collapse: "involved", posterolateral: "unilateral" }, 14],
    ["Fisher 2010, case 3, T10", { level: "T10", pain: "non_mechanical", bone: "lytic", alignment: "normal", collapse: "involved", posterolateral: "unilateral" }, 6],
    ["Fisher 2014, Figure 1, T5", { level: "T5", pain: "mechanical", bone: "lytic", alignment: "deformity", collapse: "over50", posterolateral: "bilateral" }, 14],
  ] as [string, SinsInput, number][])("%s", (_, input, points) => {
    const result = scoreSins(input)!;
    expect(result.total).toBe(points);
    expect(result.category).toBe(points === 6 ? "Stability" : "Instability");
    expect(result.consult).toBe(points !== 6);
  });
});

describe("cutoffs", () => {
  it.each([
    [0, {}, "Stability", false],
    [6, { level: "C7", pain: "mechanical" }, "Stability", false],
    [7, { level: "C7", pain: "mechanical", bone: "mixed" }, "Indeterminate (possibly impending) instability", true],
    [12, { level: "C7", pain: "mechanical", bone: "lytic", alignment: "translation" }, "Indeterminate (possibly impending) instability", true],
    [13, { level: "C7", pain: "mechanical", bone: "lytic", alignment: "translation", posterolateral: "unilateral" }, "Instability", true],
    [18, { level: "C7", pain: "mechanical", bone: "lytic", alignment: "translation", collapse: "over50", posterolateral: "bilateral" }, "Instability", true],
  ] as [number, Partial<SinsInput>, string, boolean][])("%i points", (points, input, category, consult) => {
    expect(scoreSins({ ...zero, ...input })).toMatchObject({ total: points, category, consult });
  });
});

describe("incomplete input", () => {
  it.each([
    ["level", "Location"], ["pain", "Pain"], ["bone", "Bone lesion"], ["alignment", "Alignment"],
    ["collapse", "Vertebral body collapse"], ["posterolateral", "Posterolateral involvement"],
  ] as const)("returns null without %s, even when the rest is already 7 or more", (field, label) => {
    const high: SinsInput = { level: "C7", pain: "mechanical", bone: "lytic", alignment: "translation", collapse: "over50", posterolateral: "bilateral" };
    expect(scoreSins({ ...high, [field]: "" })).toBeNull();
    expect(sinsMissing({ ...high, [field]: "" })).toEqual([label]);
  });
});

describe("fuzz", () => {
  it("keeps its invariants over 10,000 random inputs", () => {
    let seed = 20101;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)];
    const value = <T,>(xs: readonly { value: T }[]) => (rnd() < 0.05 ? "" as const : pick(xs).value);
    let scored = 0;
    for (let i = 0; i < 10_000; i++) {
      const input: SinsInput = {
        level: rnd() < 0.05 ? "" : pick(SINS_LEVELS), pain: value(SINS_PAIN), bone: value(SINS_BONE),
        alignment: value(SINS_ALIGNMENT), collapse: value(SINS_COLLAPSE), posterolateral: value(SINS_POSTEROLATERAL),
      };
      const result = scoreSins(input);
      expect(result === null).toBe(Object.values(input).includes(""));
      if (!result) continue;
      scored++;
      expect(result.points).toHaveLength(6);
      expect(result.points.reduce((sum, p) => sum + p.points, 0)).toBe(result.total);
      expect(result.total).toBeGreaterThanOrEqual(0);
      expect(result.total).toBeLessThanOrEqual(18);
      expect(result.consult).toBe(result.category !== "Stability");
    }
    expect(scored).toBeGreaterThan(5000);
  });
});
