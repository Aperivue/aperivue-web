import { describe, expect, it } from "vitest";
import {
  BOSNIAK_APPLICABILITY, BOSNIAK_CALCIFICATIONS, BOSNIAK_CONTENTS, BOSNIAK_EXAMS, BOSNIAK_NONENHANCING_SEPTA, BOSNIAK_PROTRUSIONS,
  BOSNIAK_SEPTA_COUNTS, BOSNIAK_SEPTA_THICKNESS, BOSNIAK_WALLS, createBlankBosniakInput, scoreBosniak, visibleBosniakInput, type BosniakInput,
} from "./bosniak";

/** Simple cyst on renal mass protocol CT, every question answered. */
const cyst: BosniakInput = {
  ...createBlankBosniakInput(), exam: "ct_protocol", applicability: "cystic", contents: "simple", wall: "thin", enhancingSepta: "none",
  nonenhancingSepta: "none", protrusion: "none", calcification: "none",
};
const ct = (o: Partial<BosniakInput> = {}) => scoreBosniak({ ...cyst, ...o });
const mri = (o: Partial<BosniakInput> = {}) => scoreBosniak({ ...cyst, exam: "mri_protocol", ...o });
const only = (exam: BosniakInput["exam"], contents: BosniakInput["contents"], sizeMm: number | null = null) =>
  scoreBosniak({ ...createBlankBosniakInput(), exam, applicability: "cystic", contents, sizeMm });
const septa = (enhancingSepta: "few" | "many", septaThickness: BosniakInput["septaThickness"] = "thin") => ({ enhancingSepta, septaThickness });

// Written from Table 2 of Silverman et al. 2019, not from the engine.
describe("Table 2, renal mass protocol", () => {
  const shared: [string, Partial<BosniakInput>, string][] = [
    ["simple cyst", {}, "I"],
    ["1-3 thin enhancing septa", septa("few"), "II"],
    ["calcification", { calcification: "present" }, "II"],
    ["few nonenhancing septa", { nonenhancingSepta: "few" }, "II"],
    ["enhancing wall of 3 mm", { wall: "minimal" }, "IIF"],
    ["one septum of 3 mm", septa("few", "minimal"), "IIF"],
    ["4 or more thin enhancing septa", septa("many"), "IIF"],
    ["wall of 4 mm", { wall: "thick" }, "III"],
    ["septum of 4 mm", septa("few", "thick"), "III"],
    ["irregular thickening", { protrusion: "irregular" }, "III"],
    ["obtuse nodule of 4 mm", { protrusion: "nodule_obtuse" }, "IV"],
    ["acute nodule of any size", { protrusion: "nodule_acute" }, "IV"],
  ];
  it.each(shared)("CT: %s", (_, input, cls) => expect(ct(input)?.class).toBe(cls));
  it.each(shared)("MRI: %s", (_, input, cls) => expect(mri(input)?.class).toBe(cls));

  it("CT only: homogeneous nonenhancing mass >20 HU, too small to characterize", () => {
    expect(ct({ contents: "hyperattenuating", sizeMm: 20 })?.class).toBe("II");
    expect(only("ct_protocol", "too_small")?.class).toBe("II");
  });
  it("MRI only: T1 hyperintense masses", () => {
    expect(mri({ contents: "t1_bright" })?.class).toBe("II");
    expect(mri({ contents: "t1_heterogeneous" })?.class).toBe("IIF");
    expect(mri({ contents: "t1_heterogeneous", wall: "thick" })?.class).toBe("III");
    expect(mri({ contents: "t1_heterogeneous", protrusion: "nodule_acute" })?.class).toBe("IV");
  });
  it("assigns the highest class", () => {
    expect(ct({ ...septa("many", "minimal"), wall: "thick", calcification: "present" })?.class).toBe("III");
    expect(ct({ ...septa("many", "thick"), wall: "thick", protrusion: "nodule_obtuse" })?.class).toBe("IV");
  });
});

describe("Table 2, incomplete exams", () => {
  it.each([
    ["ct_noncontrast", "simple", "II"], ["ct_noncontrast", "hu_70", "II"], ["ct_noncontrast", "too_small", "II"],
    ["ct_portal", "simple", "I"], ["ct_portal", "hu_21_30", "II"], ["ct_portal", "too_small", "II"],
    ["mri_noncontrast", "t2_bright", "II"], ["mri_noncontrast", "t1_bright", "II"],
    ["ct_noncontrast", "other_homogeneous", null], ["ct_noncontrast", "heterogeneous", null],
    ["ct_portal", "other_homogeneous", null], ["ct_portal", "heterogeneous", null],
    ["mri_noncontrast", "other_homogeneous", null], ["mri_noncontrast", "heterogeneous", null],
  ] as const)("%s, %s", (exam, contents, cls) => {
    const r = only(exam, contents, 20);
    expect(r?.class).toBe(cls);
    if (cls === null) expect(r?.management).toMatch(/renal mass protocol/);
  });
  it("ignores an answer that belongs to another exam", () => {
    expect(only("ct_portal", "hu_70", 20)).toBeNull();
    expect(only("mri_noncontrast", "too_small")).toBeNull();
  });
});

describe("management of Table 4", () => {
  it.each([
    [{}, /No follow-up/], [septa("few"), /No follow-up/], [septa("many"), /6 and 12 months, then yearly for a total of 5 years/],
    [{ wall: "thick" }, /urology/], [{ protrusion: "nodule_acute" }, /urology/],
  ] as [Partial<BosniakInput>, RegExp][])("%j", (input, management) => expect(ct(input)?.management).toMatch(management));
  it("calls class II benign only when the mass was characterized", () => {
    expect(ct(septa("few"))?.meaning).toBe("Benign.");
    expect(only("ct_noncontrast", "simple")?.meaning).toBe("Likely benign.");
  });
});

describe("MRI first", () => {
  it.each([
    ["heterogeneous", { contents: "heterogeneous" }], ["nonenhancing wall ≥3 mm", { wall: "nonenhancing" }],
    ["many or thick nonenhancing septa", { nonenhancingSepta: "many" }],
  ] as [string, Partial<BosniakInput>][])("CT, %s: no class, or a note when enhancing findings give one", (_, input) => {
    expect(ct(input)).toMatchObject({ class: null, management: expect.stringMatching(/MRI is recommended/) });
    expect(ct({ ...input, ...septa("many") })).toMatchObject({ class: "IIF", notes: [expect.stringMatching(/MRI/)] });
  });
  it("keeps obscuring calcification and a large hyperattenuating mass in class II with a note", () => {
    expect(ct({ calcification: "obscuring" })).toMatchObject({ class: "II", management: expect.stringMatching(/if MRI confirms/), notes: [expect.stringMatching(/MRI/)] });
    for (const r of [ct({ contents: "hyperattenuating", sizeMm: 31 }), only("ct_noncontrast", "hu_70", 31)])
      expect(r).toMatchObject({ class: "II", notes: [expect.stringMatching(/larger than 3 cm/)] });
    expect(ct({ contents: "hyperattenuating", sizeMm: 30 })?.notes).toEqual([]);
  });
  it("gives no class for combinations that the MRI column leaves out", () => {
    for (const input of [{ contents: "heterogeneous" }, { wall: "nonenhancing" }, { contents: "other_homogeneous" }] as Partial<BosniakInput>[])
      expect(mri(input)).toMatchObject({ class: null, management: expect.stringMatching(/IIF/) });
    expect(mri({ contents: "other_homogeneous", ...septa("few") })?.class).toBe("II");
  });
});

describe("outside the classification", () => {
  it.each(["solid", "other_cause", "syndrome"] as const)("%s", (applicability) => {
    expect(ct({ applicability, protrusion: "nodule_acute" })?.class).toBeNull();
  });
});

describe("incomplete input returns null", () => {
  it.each([
    ["exam", { exam: "" }], ["mass type", { applicability: "" }], ["contents", { contents: "" }], ["wall", { wall: "" }],
    ["septa", { enhancingSepta: "" }], ["septal thickness", { enhancingSepta: "few" }], ["nonenhancing septa", { nonenhancingSepta: "" }],
    ["protrusion", { protrusion: "" }], ["protrusion, with a class III wall", { wall: "thick", protrusion: "" }],
    ["calcification", { calcification: "" }], ["size of a hyperattenuating mass", { contents: "hyperattenuating" }],
    ["wall, with class IIF septa", { ...septa("many"), wall: "" }],
  ] as [string, Partial<BosniakInput>][])("%s", (_, input) => expect(ct(input)).toBeNull());
  it("does not wait for answers that cannot raise the class", () => {
    const blank = { ...createBlankBosniakInput(), exam: "ct_protocol", applicability: "cystic" } as const;
    expect(scoreBosniak({ ...blank, protrusion: "nodule_acute" })?.class).toBe("IV");
    expect(scoreBosniak({ ...blank, protrusion: "irregular" })?.class).toBe("III");
  });
});

describe("fuzz", () => {
  it("keeps its invariants over 10,000 random inputs", () => {
    let seed = 2019;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const any = <T,>(xs: readonly { value: T }[], blank = 0.05) => (rnd() < blank ? ("" as const) : xs[Math.floor(rnd() * xs.length)].value);
    const order = ["I", "II", "IIF", "III", "IV"];
    const seen = new Set<string>();
    for (let i = 0; i < 10_000; i++) {
      const exam = rnd() < 0.7 ? (rnd() < 0.5 ? "ct_protocol" : "mri_protocol") : any(BOSNIAK_EXAMS);
      const kind = exam.startsWith("mri") ? "mri" : "ct";
      const input: BosniakInput = {
        exam, applicability: rnd() < 0.9 ? "cystic" : any(BOSNIAK_APPLICABILITY), sizeMm: rnd() < 0.2 ? null : 3 + rnd() * 80,
        contents: exam ? any(BOSNIAK_CONTENTS[exam]) : "", wall: rnd() < 0.5 ? "thin" : any(BOSNIAK_WALLS), enhancingSepta: any(BOSNIAK_SEPTA_COUNTS),
        septaThickness: rnd() < 0.5 ? "thin" : any(BOSNIAK_SEPTA_THICKNESS), nonenhancingSepta: any(BOSNIAK_NONENHANCING_SEPTA[kind]),
        protrusion: rnd() < 0.6 ? "none" : any(BOSNIAK_PROTRUSIONS), calcification: any(BOSNIAK_CALCIFICATIONS[kind]),
      };
      const r = scoreBosniak(input);
      expect(scoreBosniak(visibleBosniakInput(input))).toEqual(r);
      if (!r) continue;
      seen.add(r.class ?? "none");
      expect(r.rationale.length).toBeGreaterThan(0);
      if (r.class === null || input.applicability !== "cystic") continue;

      // A class never rises when a blank answer is filled in.
      const v = visibleBosniakInput(input);
      const fill = (key: keyof BosniakInput, values: readonly { value: string }[]) => {
        if (input[key] !== "") return;
        for (const { value } of values) {
          const next = scoreBosniak({ ...input, [key]: value } as BosniakInput);
          if (next?.class) expect(order.indexOf(next.class)).toBeLessThanOrEqual(order.indexOf(r.class!));
        }
      };
      if (exam) fill("contents", BOSNIAK_CONTENTS[exam]);
      fill("wall", BOSNIAK_WALLS);
      fill("enhancingSepta", BOSNIAK_SEPTA_COUNTS);
      fill("septaThickness", BOSNIAK_SEPTA_THICKNESS);
      fill("protrusion", BOSNIAK_PROTRUSIONS);

      if (r.class === "I") expect(v).toMatchObject({ contents: "simple", protrusion: v.exam === "ct_portal" ? "" : "none" });
      if (v.protrusion.startsWith("nodule")) expect(r.class).toBe("IV");
      else expect(r.class).not.toBe("IV");
    }
    expect([...seen].sort()).toEqual(["I", "II", "IIF", "III", "IV", "none"]);
  });
});
