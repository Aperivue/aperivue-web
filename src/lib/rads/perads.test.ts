import { describe, expect, it } from "vitest";
import {
  createBlankPeradsInput, isRvEnlarged, peradsRequired, PERADS_EXCEPTIONS, PERADS_LOCATIONS, PERADS_QUALITIES, PERADS_RV, PERADS_THROMBUS,
  rvLvRatioText, scorePerads, type PeradsInput,
} from "./perads";

/** Every question answered, nothing found. */
const clear: PeradsInput = { location: "none", quality: "optimal", exception: "none", rv: "no", thrombus: "no", crossesPfo: "" };
const score = (o: Partial<PeradsInput> = {}) => scorePerads({ ...clear, ...o });
const text = (o: Partial<PeradsInput>) => {
  const r = score(o)!;
  return { management: r.management.join(" "), investigations: r.investigations.join(" ") };
};

// Written from the ACR v2026 Assessment Categories and the worked examples of Koweek et al. 2026, not from the engine.
describe("category", () => {
  it.each([
    ["no acute PE", {}, "0"],
    ["subsegmental", { location: "subsegmental" }, "1"],
    ["segmental", { location: "segmental" }, "2"],
    ["lobar", { location: "lobar" }, "3"],
    ["central", { location: "central" }, "4"],
    ["limited study without PE", { quality: "limited" }, "0L"],
    ["nondiagnostic study", { quality: "nondiagnostic" }, "N"],
    ["article: right pulmonary artery, ratio 1.1", { location: "central", rv: "yes" }, "4/RV+"],
    ["article, Figure 6", { location: "central", rv: "yes", thrombus: "yes" }, "4/RV+/T+"],
    ["article: suspected sarcoma, no acute PE", { exception: "sarcoma" }, "0/E"],
    ["article: acute interlobar PE with chronic webs", { location: "lobar", exception: "chronic" }, "3/E"],
    ["note: order of the parts", { location: "lobar", exception: "chronic", rv: "yes", thrombus: "yes" }, "3/E/RV+/T+"],
    ["note: N/(RV/T)", { quality: "nondiagnostic", rv: "yes", thrombus: "yes" }, "N/RV+/T+"],
    ["note: 0L/(RV/T)", { quality: "limited", rv: "yes", thrombus: "yes" }, "0L/RV+/T+"],
    ["T+ may be added to 0", { thrombus: "yes" }, "0/T+"],
    ["article, Table 2: E with N", { quality: "nondiagnostic", exception: "tumor" }, "N/E"],
  ] as [string, Partial<PeradsInput>, string][])("%s", (_, input, category) => expect(score(input)?.category).toBe(category));

  it("does not use L or N once acute PE is identified", () => {
    for (const quality of ["limited", "nondiagnostic"] as const) {
      expect(score({ location: "segmental", quality })).toMatchObject({ category: "2", notes: [expect.stringMatching(/L and N/)] });
    }
  });
  it("does not add RV+ to a plain 0, and says so", () => {
    expect(score({ rv: "yes" })).toMatchObject({ category: "0", notes: [expect.stringMatching(/not to grade 0/)] });
    expect(score({ rv: "yes" })?.rationale.join(" ")).toMatch(/RV enlargement/);
    expect(score({ rv: "yes", exception: "chronic" })?.category).toBe("0/E");
  });
  it("adds no RV+ when the RV was not assessed", () => {
    expect(score({ location: "central", rv: "not_assessed" })).toMatchObject({ category: "4" });
    expect(score({ location: "central", rv: "not_assessed" })?.rationale).toContain("RV size was not assessed.");
  });
});

describe("RV/LV ratio", () => {
  it.each([[38, 38, true], [42, 38, true], [37.9, 38, false], [30, 40, false]])("%s / %s", (rv, lv, enlarged) => expect(isRvEnlarged(rv, lv)).toBe(enlarged));
  it("never shows 1.00 for a ratio below 1.0", () => {
    expect(rvLvRatioText(99.9, 100)).toBe("0.99");
    expect([rvLvRatioText(38, 38), rvLvRatioText(42, 38), rvLvRatioText(44, 40)]).toEqual(["1.00", "1.10", "1.10"]);
  });
});

describe("advice of the ACR table", () => {
  it("0, 0L and N", () => {
    expect(text({}).management).toMatch(/not the cause.*alternative diagnosis/);
    expect(text({ quality: "limited" }).management).toMatch(/clinical assessment/);
    expect(text({ quality: "nondiagnostic" })).toEqual({ management: "", investigations: expect.stringMatching(/alternative imaging, or repeat CT or MR/) });
  });
  it.each([
    // location, RV+, risk factors, RV failure, risk stratification, reperfusion, specialist, investigations
    ["subsegmental", "no", true, false, false, false, false, /lower extremity venous imaging/],
    ["subsegmental", "yes", true, true, false, false, false, /^Consider a dedicated workup for the cause/],
    ["segmental", "no", true, false, false, false, false, /^$/],
    ["segmental", "yes", true, true, false, false, false, /^Consider dedicated cardiovascular/],
    ["lobar", "no", false, false, true, false, false, /^$/],
    ["lobar", "yes", false, true, true, true, true, /cardiovascular assessment is recommended/],
    ["central", "no", false, false, true, false, false, /^$/],
    ["central", "yes", false, true, true, true, true, /cardiovascular assessment is recommended/],
  ] as const)("%s, RV+ %s", (location, rv, factors, failure, stratify, reperfusion, specialist, investigations) => {
    const { management, investigations: more } = text({ location, rv });
    expect(management).toMatch(/^Anticoagulation/);
    expect([/VTE risk factors/, /RV failure/, /risk stratification/, /reperfusion/, /specialist/].map((p) => p.test(management)))
      .toEqual([factors, failure, stratify, reperfusion, specialist]);
    expect(more).toMatch(investigations);
  });
  it("T+ adds the specialist, the foramen ovale and the cardiac assessment, each once", () => {
    for (const location of ["none", "segmental", "central"] as const) for (const rv of ["no", "yes"] as const) {
      const r = score({ location, rv, thrombus: "yes" })!;
      expect(r.management.filter((m) => /specialist/.test(m))).toHaveLength(1);
      expect(r.management.at(-1)).toMatch(/^If the thrombus crosses a patent foramen ovale/);
      expect(r.investigations.filter((i) => /cardiovascular assessment/.test(i))).toEqual([expect.stringMatching(/is recommended/)]);
    }
    expect(text({ thrombus: "yes", crossesPfo: "yes" }).management).toMatch(/The thrombus crosses/);
    expect(text({ thrombus: "yes", crossesPfo: "no" }).management).not.toMatch(/foramen/);
  });
});

describe("incomplete input returns null", () => {
  it.each([
    ["location", { location: "" }], ["quality without PE", { quality: "" }], ["exception", { exception: "" }], ["thrombus", { thrombus: "" }],
    ["RV with PE", { location: "segmental", rv: "" }], ["RV on a limited study", { quality: "limited", rv: "" }],
    ["RV on a nondiagnostic study", { quality: "nondiagnostic", rv: "" }],
  ] as [string, Partial<PeradsInput>][])("%s", (_, input) => expect(score(input)).toBeNull());
  it("nothing entered", () => expect(scorePerads(createBlankPeradsInput())).toBeNull());
  it("does not wait for an answer that cannot change the category", () => {
    expect(score({ rv: "" })?.category).toBe("0");
    expect(score({ location: "lobar", quality: "" })?.category).toBe("3");
  });
});

describe("fuzz", () => {
  it("keeps its invariants over 10,000 random inputs", () => {
    let seed = 2026;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const any = <T,>(xs: readonly { value: T }[]) => (rnd() < 0.08 ? ("" as const) : xs[Math.floor(rnd() * xs.length)].value);
    const grades = new Set<string>();
    for (let i = 0; i < 10_000; i++) {
      const input: PeradsInput = {
        location: any(PERADS_LOCATIONS), quality: any(PERADS_QUALITIES), exception: any(PERADS_EXCEPTIONS),
        rv: any(PERADS_RV), thrombus: any(PERADS_THROMBUS), crossesPfo: any([{ value: "yes" }, { value: "no" }] as const),
      };
      const required = peradsRequired(input);
      const complete = input.location !== "" && input.exception !== "" && input.thrombus !== ""
        && !(required.quality && input.quality === "") && !(required.rv && input.rv === "");
      const r = scorePerads(input);
      expect(r !== null).toBe(complete);
      if (!r) continue;
      grades.add(r.grade);
      expect(r.category).toMatch(/^(0|0L|1|2|3|4|N)(\/E)?(\/RV\+)?(\/T\+)?$/);
      expect(r.category).not.toMatch(/^0(\/E)?\/RV\+/);
      expect(/^[1-4]/.test(r.category)).toBe(input.location !== "none");
      expect(r.category.includes("/E")).toBe(input.exception !== "none");
      expect(r.category.includes("T+")).toBe(input.thrombus === "yes");
      if (r.category.includes("RV+")) expect(input.rv).toBe("yes");
      expect(r.management.length + r.investigations.length).toBeGreaterThan(0);
      for (const lines of [r.management, r.investigations, r.rationale]) expect(new Set(lines).size).toBe(lines.length);
    }
    expect([...grades].sort()).toEqual(["0", "0L", "1", "2", "3", "4", "N"]);
  });
});
