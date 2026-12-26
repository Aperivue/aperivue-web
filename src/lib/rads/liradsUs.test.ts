import { describe, expect, it } from "vitest";
import {
  US_AFP_OPTIONS, US_FOLLOW_UPS, US_OBSERVATIONS, US_VIS_C_CONTEXTS, US_VIS_SCORES, parseAfp, resolveAfp, scoreUsSurveillance,
  type UsSurveillanceInput,
} from "./liradsUs";

const base: UsSurveillanceInput = {
  population: "high_risk", observation: "", sizeMm: null, newThrombus: false, followUp: "", vis: "A", visCContext: "", afp: "",
};
const score = (input: Partial<UsSurveillanceInput>) => {
  const r = scoreUsSurveillance({ ...base, ...input });
  return r?.kind === "category" ? r : null;
};

// Expected values read from the US Surveillance v2024 Core; page numbers are the printed ones.
const CATEGORY: [Partial<UsSurveillanceInput>, string, string][] = [
  [{ observation: "none" }, "US-1", "pp. 6-7, 14"],
  [{ observation: "benign_only" }, "US-1", "pp. 6-7, 14"],
  [{ observation: "benign_only", sizeMm: 40 }, "US-1", "p. 14: size does not matter when benign"],
  [{ observation: "not_benign", sizeMm: 9 }, "US-2", "pp. 6-7, 15"],
  [{ observation: "not_benign", sizeMm: 9.9 }, "US-2", "p. 15: < 10 mm"],
  [{ observation: "not_benign", sizeMm: 10 }, "US-3", "p. 16: ≥ 10 mm"],
  [{ observation: "not_benign", sizeMm: 25 }, "US-3", "p. 16"],
  [{ observation: "distortion" }, "US-3", "p. 7"],
  [{ observation: "distortion", sizeMm: 30 }, "US-3", "p. 16"],
  [{ observation: "distortion", sizeMm: 8 }, "US-2", "p. 16: distortion is ≥ 10 mm by definition"],
  [{ observation: "distortion", sizeMm: 8, followUp: "two_stable" }, "US-2", "the follow-up belongs to a nodule"],
  [{ observation: "none", newThrombus: true }, "US-3", "pp. 6-7, 16"],
  [{ observation: "", newThrombus: true }, "US-3", "pp. 6-7, 16"],
  [{ observation: "not_benign", sizeMm: 5, newThrombus: true }, "US-3", "p. 7"],
  [{ observation: "not_benign", sizeMm: 8, followUp: "first" }, "US-2", "p. 15"],
  [{ observation: "not_benign", sizeMm: 8, followUp: "one_stable" }, "US-2", "p. 2"],
  [{ observation: "not_benign", sizeMm: 8, followUp: "two_stable" }, "US-1", "pp. 2, 4"],
  [{ observation: "not_benign", sizeMm: 12, followUp: "two_stable" }, "US-3", "p. 16: grew to ≥ 10 mm"],
];

const US1 = { observation: "none" } as const;
const US2 = { observation: "not_benign", sizeMm: 7 } as const;
const US3 = { observation: "not_benign", sizeMm: 15 } as const;
const MANAGEMENT: [Partial<UsSurveillanceInput>, string, string][] = [
  [{ ...US1, vis: "A" }, "Repeat US in 6 months.", "pp. 1-2"],
  [{ ...US1, vis: "B" }, "Repeat US in 6 months.", "pp. 2, 29"],
  [{ ...US2, vis: "A" }, "Repeat US in 3 to 6 months, up to two times.", "pp. 1-2"],
  [{ ...US2, vis: "B", followUp: "one_stable" }, "Repeat US once more in 3 to 6 months.", "pp. 1-2"],
  [{ ...US2, vis: "A", followUp: "two_stable" }, "Repeat US in 6 months.", "p. 2"],
  [{ ...US1, vis: "C" }, "Repeat US within 3 months, or consider another surveillance modality", "p. 1"],
  [{ ...US2, vis: "C", visCContext: "no_risk_factor" }, "Repeat US within 3 months. If it is VIS-C again", "pp. 1-2"],
  [{ ...US1, vis: "C", visCContext: "risk_factor" }, "Consider another surveillance modality now", "pp. 1-2"],
  [{ ...US1, vis: "C", visCContext: "repeat_vis_c" }, "Consider another surveillance modality, such as", "pp. 1-2, 30"],
  [{ ...US1, vis: "A", visCContext: "repeat_vis_c" }, "Repeat US in 6 months.", "VIS-C context ignored for VIS-A"],
  [{ ...US1, vis: "A", afp: "positive" }, "Diagnostic multiphase CT or MRI because of positive AFP", "pp. 1-2"],
  [{ ...US1, vis: "C", afp: "positive" }, "Diagnostic multiphase CT or MRI because of positive AFP", "p. 1: before VIS-C"],
  [{ ...US1, vis: "", afp: "positive" }, "Diagnostic multiphase CT or MRI because of positive AFP", "p. 1"],
  [{ ...US1, afp: "negative" }, "Repeat US in 6 months.", "p. 1"],
  [{ ...US3, vis: "C", afp: "positive" }, "Diagnostic multiphase contrast-enhanced CT or MRI, or CEUS.", "pp. 1-2, 4"],
  [{ ...US3, vis: "" }, "Diagnostic multiphase contrast-enhanced CT or MRI, or CEUS.", "p. 2: any score"],
];

describe("LI-RADS US Surveillance v2024", () => {
  it.each(CATEGORY)("%o is %s (%s)", (input, expected) => {
    expect(score(input)?.category).toBe(expected);
  });

  it.each(MANAGEMENT)("%o: %s (%s)", (input, expected) => {
    expect(score(input)?.management?.startsWith(expected)).toBe(true);
  });

  it("returns null while the observation is incomplete", () => {
    expect(scoreUsSurveillance(base)).toBeNull();
    expect(scoreUsSurveillance({ ...base, observation: "not_benign" })).toBeNull();
    expect(scoreUsSurveillance({ ...base, observation: "not_benign", sizeMm: 0 })).toBeNull();
    expect(scoreUsSurveillance({ ...base, observation: "not_benign", sizeMm: NaN })).toBeNull();
  });

  it("gives the category but no recommendation while the visualization score is missing", () => {
    expect(score({ ...US1, vis: "" })).toMatchObject({ category: "US-1", vis: null, management: null });
    expect(score({ ...US2, vis: "" })).toMatchObject({ category: "US-2", vis: null, management: null });
  });

  it("stops for a patient who is not at high risk, and only then", () => {
    expect(scoreUsSurveillance({ ...base, ...US3, population: "not_high_risk" })?.kind).toBe("not_applicable");
    expect(score({ ...US3, population: "" })?.category).toBe("US-3");
  });

  it("agrees with the flowchart on p. 7 over 10,000 random inputs", () => {
    let seed = 20242;
    const pick = <T,>(xs: readonly T[]): T => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return xs[Math.floor((seed / 2147483648) * xs.length)];
    };
    for (let i = 0; i < 10000; i++) {
      const input: UsSurveillanceInput = {
        population: pick(["", "high_risk"] as const),
        observation: pick(["" as const, ...US_OBSERVATIONS.map((o) => o.value)]),
        sizeMm: pick([null, 3, 9.9, 10, 10.1, 35]),
        newThrombus: pick([true, false, false]),
        followUp: pick(["" as const, ...US_FOLLOW_UPS.map((o) => o.value)]),
        vis: pick(["" as const, ...US_VIS_SCORES.map((o) => o.value)]),
        visCContext: pick(["" as const, ...US_VIS_C_CONTEXTS.map((o) => o.value)]),
        afp: pick(["" as const, ...US_AFP_OPTIONS.map((o) => o.value)]),
      };
      const r = scoreUsSurveillance(input);
      if (r === null) {
        expect(input.newThrombus).toBe(false);
        expect(input.observation === "" || (input.observation === "not_benign" && input.sizeMm === null)).toBe(true);
        continue;
      }
      if (r.kind !== "category") throw new Error("unexpected exclusion");
      const small = input.sizeMm !== null && input.sizeMm < 10;
      if (input.newThrombus) expect(r.category).toBe("US-3");
      else if (input.observation === "none" || input.observation === "benign_only") expect(r.category).toBe("US-1");
      else if (!small) expect(r.category).toBe("US-3");
      else expect(r.category).toBe(input.followUp === "two_stable" && input.observation === "not_benign" ? "US-1" : "US-2");
      if (r.management === null) expect(input.vis).toBe("");
      if (r.category !== "US-3" && r.management) expect(r.management).not.toContain("or CEUS");
    }
  });

  it("reads an AFP value, and refuses what is not one", () => {
    const read = (t: string) => { const v = parseAfp(t); return v && [v.sign, v.ngMl]; };
    expect(["20", "4.2 ng/mL", "1,200", "<2.0", "> 1000", ">=20"].map(read)).toEqual([["", 20], ["", 4.2], ["", 1200], ["<", 2], [">", 1000], ["≥", 20]]);
    for (const t of ["", "-15", "1,6", "20 IU/mL", "8 to 18", "10 / 20", "high", "1.2.3"]) expect(parseAfp(t), t).toBeNull();
  });

  it("is positive from 20 ng/mL (p. 13) and leaves lower values to the reader", () => {
    expect(["20", "35", ">20", "≥ 20"].map((t) => resolveAfp("negative", parseAfp(t)))).toEqual(Array(4).fill("positive"));
    expect(["19.9", "<20", "≤20", ">10", "text"].map((t) => resolveAfp("", parseAfp(t)))).toEqual(Array(5).fill(""));
    expect(resolveAfp("positive", parseAfp("18"))).toBe("positive");
  });
});
