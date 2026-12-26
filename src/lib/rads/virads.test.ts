import { describe, expect, it } from "vitest";
import { scoreVirads, VIRADS_RISK, type SequenceCategory, type ViradsInput } from "./virads";

// Expected values were read from Panebianco et al., Eur Urol 2018;74:294-306:
// section 3.2.5 (p. 301) and Figure 4 (p. 300), not from the engine.

const input = (t2w: number | string, dwi: number | string, dce: number | string, o: Partial<ViradsInput> = {}): ViradsInput => ({
  setting: "untreated",
  t2w: String(t2w) as SequenceCategory,
  dwi: String(dwi) as SequenceCategory,
  dce: String(dce) as SequenceCategory,
  sizeMm: null,
  diverticulum: false,
  ...o,
});
const score = (...args: Parameters<typeof input>) => scoreVirads(input(...args))?.score;

// [T2W, DWI, DCE, score]
const DEFINED = [
  // VI-RADS 1: SC, CE and DW category 1
  [1, 1, 1, 1],
  // VI-RADS 2: all category 2; or CE and DW 2 with SC 3
  [2, 2, 2, 2], [3, 2, 2, 2],
  // VI-RADS 3: all category 3; or SC 3, CE or DW 3, the remaining sequence 2
  [3, 3, 3, 3], [3, 3, 2, 3], [3, 2, 3, 3],
  // VI-RADS 4: SC 4 with DW or CE 4, the remaining 3 or 4
  [4, 4, 4, 4], [4, 4, 3, 4], [4, 3, 4, 4],
  // VI-RADS 4: SC 3 plus DW and/or CE 4
  [3, 4, 4, 4], [3, 4, 3, 4], [3, 3, 4, 4], [3, 4, 2, 4], [3, 2, 4, 4],
  // VI-RADS 4: SC 5 plus DW and/or CE 4
  [5, 4, 4, 4], [5, 4, 3, 4], [5, 3, 4, 4], [5, 4, 2, 4], [5, 2, 4, 4],
  // VI-RADS 5: SC 5 plus DW and/or CE 5, the remaining 4 or 5
  [5, 5, 5, 5], [5, 5, 4, 5], [5, 4, 5, 5],
  // VI-RADS 5: SC 4 with DW and/or CE 5 (arrow in Figure 4), the remaining 4 or 5
  [4, 5, 5, 5], [4, 5, 4, 5], [4, 4, 5, 5],
];

describe("VI-RADS 2018 score", () => {
  it.each(DEFINED)("T2W %i, DWI %i, DCE %i gives %i", (t2w, dwi, dce, expected) => {
    expect(score(t2w, dwi, dce)).toBe(expected);
    expect(scoreVirads(input(t2w, dwi, dce))?.risk).toBe(VIRADS_RISK[expected as 1]);
  });

  it("gives no score, and says so, for each of the other 100 combinations", () => {
    let undefinedCount = 0;
    for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) for (let c = 1; c <= 5; c++) {
      if (DEFINED.some(([x, y, z]) => x === a && y === b && z === c)) continue;
      undefinedCount++;
      const result = scoreVirads(input(a, b, c));
      expect(result).toMatchObject({ score: null, risk: "", category: "No VI-RADS score" });
      expect(result?.rationale).toContain(`T2W ${a}, DWI ${b}, DCE ${c}`);
    }
    expect(undefinedCount).toBe(125 - DEFINED.length);
    expect(undefinedCount).toBe(100);
  });
});

describe("when VI-RADS gives no score", () => {
  it("does not apply after treatment other than diagnostic TURBT, whatever else is entered", () => {
    expect(scoreVirads(input(4, 4, 4, { setting: "treated" }))?.rationale).toContain("applies to untreated tumors");
    expect(scoreVirads(input("", "", "", { setting: "treated" }))?.score).toBeNull();
    expect(score(4, 4, 4, { setting: "after_turbt" })).toBe(4);
  });

  it("needs all three sequences", () => {
    expect(scoreVirads(input(4, 4, "unavailable"))?.rationale).toMatch(/^DCE not available/);
    expect(scoreVirads(input(4, "unavailable", "unavailable"))?.rationale).toMatch(/^DWI and DCE not available/);
    expect(score("unavailable", 4, 4)).toBeNull();
  });

  it("refuses a size that contradicts category 1 or 2", () => {
    expect(score(1, 1, 1, { sizeMm: 9 })).toBe(1);
    expect(score(1, 1, 1, { sizeMm: 11 })).toBeNull();
    expect(score(2, 2, 2, { sizeMm: 11 })).toBe(2);
    expect(score(2, 2, 2, { sizeMm: 9 })).toBeNull();
    expect(score(3, 3, 2, { sizeMm: 9 })).toBeNull();
    expect(score(4, 4, 4, { sizeMm: 6 })).toBe(4);
  });

  it("accepts exactly 10 mm for both, because the paper defines neither", () => {
    expect(score(1, 1, 1, { sizeMm: 10 })).toBe(1);
    expect(score(2, 2, 2, { sizeMm: 10 })).toBe(2);
  });
});

describe("incomplete input", () => {
  it("returns null until the setting and all three categories are selected", () => {
    expect(scoreVirads(input(4, 4, 4, { setting: "" }))).toBeNull();
    expect(scoreVirads(input("", 4, 4))).toBeNull();
    expect(scoreVirads(input(4, "", 4))).toBeNull();
    expect(scoreVirads(input(4, 4, ""))).toBeNull();
  });
});

describe("notes", () => {
  it("appear only where they apply", () => {
    expect(scoreVirads(input(4, 4, 4))?.notes).toEqual([]);
    expect(scoreVirads(input(3, 4, 2))?.notes.join()).toContain("differ by two categories");
    expect(scoreVirads(input(4, 4, 4, { setting: "after_turbt" }))?.notes.join()).toContain("2 weeks after TURBT");
    expect(scoreVirads(input(4, 4, 4, { diverticulum: true }))?.notes.join()).toContain("no muscularis propria");
  });
});

describe("fuzz", () => {
  it("holds its invariants over 10,000 random inputs", () => {
    let seed = 20261226;
    const pick = <T,>(values: readonly T[]): T => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return values[Math.floor((seed / 2147483648) * values.length)];
    };
    const categories = ["", "1", "2", "3", "4", "5", "unavailable"] as const;
    for (let i = 0; i < 10_000; i++) {
      const x: ViradsInput = {
        setting: pick(["", "untreated", "after_turbt", "treated"] as const),
        t2w: pick(categories), dwi: pick(categories), dce: pick(categories),
        sizeMm: pick([null, 5, 10, 25]), diverticulum: pick([true, false]),
      };
      const result = scoreVirads(x);
      if (result === null) {
        expect(x.setting === "" || [x.t2w, x.dwi, x.dce].includes("")).toBe(true);
        continue;
      }
      expect(result.rationale).not.toMatch(/undefined|null|NaN/);
      // DWI and DCE are interchangeable in every rule of the paper.
      expect(scoreVirads({ ...x, dwi: x.dce, dce: x.dwi })?.score).toBe(result.score);
      if (result.score === null) continue;
      expect(["untreated", "after_turbt"]).toContain(x.setting);
      // Muscle invasion is never called likely unless DWI or DCE shows it.
      const highest = Math.max(Number(x.dwi), Number(x.dce));
      expect(result.score >= 4).toBe(highest >= 4);
      expect(result.score).toBeLessThanOrEqual(highest);
    }
  });
});
