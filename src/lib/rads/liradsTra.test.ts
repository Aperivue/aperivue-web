import { describe, expect, it } from "vitest";
import {
  CHANGE_OPTIONS, MASSLIKE_OPTIONS, TRA_EXCLUSIONS, TRA_MODALITIES, TRA_TREATMENTS, scoreTra,
  type AncillaryState, type TraInput,
} from "./liradsTra";

const base: TraInput = {
  treatment: "", exclusion: "", combinedSystemic: false, modality: "mri_eca", enhancement: "", change: "",
  diffusionRestriction: "", t2Hyperintensity: "", applyUpgrade: false,
};
const category = (input: Partial<TraInput>) => {
  const r = scoreTra({ ...base, ...input });
  return r?.kind === "category" ? r.category : r?.kind ?? null;
};

// Expected values read from the two Cores; "p." is the printed page, "algorithm" the unnumbered page 2.
const NONRADIATION: [Partial<TraInput>, string, string][] = [
  [{ enhancement: "not_assessable" }, "LR-TR Nonevaluable", "algorithm step 1; p. 9"],
  [{ enhancement: "none" }, "LR-TR Nonviable", "algorithm step 1; p. 10"],
  [{ enhancement: "uncertain" }, "LR-TR Equivocal", "algorithm step 1; p. 11"],
  [{ enhancement: "present" }, "LR-TR Viable", "algorithm step 1; p. 12"],
  [{ enhancement: "uncertain", diffusionRestriction: "present", applyUpgrade: true }, "LR-TR Viable", "step 2; p. 7"],
  [{ enhancement: "uncertain", t2Hyperintensity: "present", applyUpgrade: true }, "LR-TR Viable", "step 2; p. 7"],
  [{ enhancement: "uncertain", t2Hyperintensity: "present" }, "LR-TR Equivocal", "step 2 is optional"],
  [{ enhancement: "uncertain", t2Hyperintensity: "absent", applyUpgrade: true }, "LR-TR Equivocal", "no feature"],
  [{ enhancement: "none", diffusionRestriction: "present", applyUpgrade: true }, "LR-TR Nonviable", "p. 7: only from Equivocal"],
  [{ enhancement: "uncertain", modality: "ct", diffusionRestriction: "present", applyUpgrade: true }, "LR-TR Equivocal", "p. 7: MRI only"],
];
const RADIATION: [Partial<TraInput>, string, string][] = [
  [{ enhancement: "not_assessable" }, "LR-TR Nonevaluable", "algorithm step 1; p. 9"],
  [{ enhancement: "none" }, "LR-TR Nonviable", "algorithm step 1; p. 10"],
  [{ enhancement: "present", change: "stable" }, "LR-TR Nonprogressing", "algorithm step 1; p. 11"],
  [{ enhancement: "present", change: "decreased" }, "LR-TR Nonprogressing", "algorithm step 1; p. 11"],
  [{ enhancement: "present", change: "new" }, "LR-TR Viable", "algorithm step 1; p. 12"],
  [{ enhancement: "present", change: "increased" }, "LR-TR Viable", "algorithm step 1; p. 12"],
  [{ enhancement: "uncertain" }, "LR-TR Nonprogressing", "step 3; pp. 10-11"],
  [{ enhancement: "present", change: "uncertain" }, "LR-TR Nonprogressing", "step 3; p. 11"],
  [{ enhancement: "present", change: "stable", diffusionRestriction: "new_or_increased", applyUpgrade: true }, "LR-TR Viable", "step 2; p. 7"],
  [{ enhancement: "present", change: "decreased", t2Hyperintensity: "new_or_increased", applyUpgrade: true }, "LR-TR Viable", "step 2; p. 7"],
  [{ enhancement: "present", change: "stable", diffusionRestriction: "present", applyUpgrade: true }, "LR-TR Nonprogressing", "step 2: must be new or increased"],
  [{ enhancement: "uncertain", diffusionRestriction: "new_or_increased", applyUpgrade: true }, "LR-TR Nonprogressing", "step 2: area of stable or decreasing enhancement"],
  [{ enhancement: "present", change: "stable", modality: "ct", diffusionRestriction: "new_or_increased", applyUpgrade: true }, "LR-TR Nonprogressing", "p. 7: MRI only"],
];

describe("LI-RADS TRA v2024", () => {
  for (const { value: treatment, algorithm } of TRA_TREATMENTS) {
    it.each(algorithm === "radiation" ? RADIATION : NONRADIATION)(`${treatment}: %o gives %s (%s)`, (input, expected) => {
      expect(category({ treatment, ...input })).toBe(expected);
    });
  }

  it("sorts treatments as on p. 2", () => {
    expect(TRA_TREATMENTS.filter((t) => t.algorithm === "radiation").map((t) => t.value)).toEqual(["tare", "sbrt", "radiation_other"]);
  });

  it("returns null while the input is incomplete", () => {
    expect(scoreTra(base)).toBeNull();
    expect(scoreTra({ ...base, treatment: "rfa" })).toBeNull();
    expect(scoreTra({ ...base, enhancement: "present" })).toBeNull();
    expect(scoreTra({ ...base, treatment: "tare", enhancement: "present" })).toBeNull();
  });

  it.each(TRA_EXCLUSIONS.map((e) => e.value))("does not categorize when excluded: %s", (exclusion) => {
    expect(category({ treatment: "rfa", enhancement: "present", exclusion })).toBe("not_applicable");
    expect(category({ exclusion })).toBe("not_applicable");
  });

  it("offers the optional upgrade before it is applied, and says so afterwards", () => {
    const input = { ...base, treatment: "mwa", enhancement: "uncertain", diffusionRestriction: "present" } as const;
    expect(scoreTra(input)).toMatchObject({ upgradeAvailable: true, upgraded: false });
    const r = scoreTra({ ...input, applyUpgrade: true });
    expect(r).toMatchObject({ upgradeAvailable: false, upgraded: true });
    expect(r?.kind === "category" && r.rationale).toContain("from LR-TR Equivocal");
  });

  it("asks for a size for viable, equivocal and nonprogressing lesions (p. 5), and gives the p. 5 interval", () => {
    const get = (i: Partial<TraInput>) => scoreTra({ ...base, treatment: "sbrt", ...i });
    expect(get({ enhancement: "none" })).toMatchObject({ reportSize: false, management: expect.stringContaining("about 3 months") });
    expect(get({ enhancement: "not_assessable" })).toMatchObject({ reportSize: false, management: expect.stringContaining("within 3 months") });
    expect(get({ enhancement: "present", change: "stable" })).toMatchObject({ reportSize: true, management: expect.stringContaining("about 3 months") });
    expect(get({ enhancement: "present", change: "new" })).toMatchObject({ reportSize: true, management: expect.stringContaining("retreatment") });
  });

  it("warns about combined systemic therapy without changing the category", () => {
    const r = scoreTra({ ...base, treatment: "ctace", enhancement: "none", combinedSystemic: true });
    expect(r).toMatchObject({ category: "LR-TR Nonviable", note: expect.stringContaining("caution") });
  });

  it("keeps each category inside its algorithm over 10,000 random inputs", () => {
    let seed = 20241;
    const pick = <T,>(xs: readonly T[]): T => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return xs[Math.floor((seed / 2147483648) * xs.length)];
    };
    const states: AncillaryState[] = ["", "absent", "present", "new_or_increased"];
    for (let i = 0; i < 10000; i++) {
      const input: TraInput = {
        treatment: pick(["" as const, ...TRA_TREATMENTS.map((t) => t.value)]),
        exclusion: pick(["" as const, "" as const, "" as const, ...TRA_EXCLUSIONS.map((e) => e.value)]),
        combinedSystemic: pick([true, false]),
        modality: pick(["" as const, ...TRA_MODALITIES.map((m) => m.value)]),
        enhancement: pick(["" as const, ...MASSLIKE_OPTIONS.map((o) => o.value)]),
        change: pick(["" as const, ...CHANGE_OPTIONS.map((o) => o.value)]),
        diffusionRestriction: pick(states),
        t2Hyperintensity: pick(states),
        applyUpgrade: pick([true, false]),
      };
      const r = scoreTra(input);
      if (input.exclusion) {
        expect(r?.kind).toBe("not_applicable");
        continue;
      }
      if (!input.treatment || !input.enhancement) {
        expect(r).toBeNull();
        continue;
      }
      if (r?.kind !== "category") {
        expect(r).toBeNull();
        expect(input.enhancement === "present" && input.change === "").toBe(true);
        continue;
      }
      if (r.algorithm === "radiation") expect(r.category).not.toBe("LR-TR Equivocal");
      else expect(r.category).not.toBe("LR-TR Nonprogressing");
      if (input.enhancement === "none") expect(r.category).toBe("LR-TR Nonviable");
      if (r.upgraded) {
        expect(input.applyUpgrade && input.modality !== "ct").toBe(true);
        expect(r.category).toBe("LR-TR Viable");
      }
      expect(r.management).not.toBe("");
    }
  });

  it("opens the upgrade only once an MRI is chosen (p. 7)", () => {
    const input = { ...base, treatment: "rfa", enhancement: "uncertain", diffusionRestriction: "present", applyUpgrade: true } as const;
    expect(scoreTra({ ...input, modality: "" })).toMatchObject({ category: "LR-TR Equivocal", upgradeAvailable: false, upgraded: false });
    expect(scoreTra({ ...input, modality: "mri_hba" })).toMatchObject({ category: "LR-TR Viable" });
  });
});
