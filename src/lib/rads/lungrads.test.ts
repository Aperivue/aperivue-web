import { describe, it, expect } from "vitest";
import {
  meanDiameterMm,
  scoreLungRads,
  sizeConflict,
  describeLungRadsFeatures,
  NO_SUSPICIOUS_FEATURES,
  type LungRadsInput,
  type NoduleType,
  type PriorCategory,
  type ScanType,
  type SolidGrew,
} from "./lungrads";

// ---------------------------------------------------------------------------
// Golden cases copied by hand from the table and notes of the ACR document
// "Lung-RADS v2026" (release November 2026), not from the engine.
// Does NOT replace radiologist reconciliation against that document.
// ---------------------------------------------------------------------------

function base(overrides: Partial<LungRadsInput> = {}): LungRadsInput {
  return {
    specialCategory: "",
    noduleType: "solid",
    scanType: "baseline",
    sizeMm: 10,
    solidComponentMm: null,
    priorCategory: "",
    priorSizeMm: null,
    priorSolidMm: null,
    solidGrew: "",
    suspicious: NO_SUSPICIOUS_FEATURES,
    significantFinding: false,
    ...overrides,
  };
}

const cat = (overrides: Partial<LungRadsInput>) => scoreLungRads(base(overrides))?.category ?? null;

const spiculated = { ...NO_SUSPICIOUS_FEATURES, spiculation: true };

describe("solid nodule", () => {
  it.each([
    // < 6 mm at baseline: 2; >= 6 to < 8: 3; >= 8 to < 15: 4A; >= 15: 4B
    ["baseline", 3, "2"],
    ["baseline", 5, "2"],
    ["baseline", 6, "3"],
    ["baseline", 7, "3"],
    ["baseline", 8, "4A"],
    ["baseline", 14, "4A"],
    ["baseline", 15, "4B"],
    // New < 4 mm: 2; 4 to < 6: 3; 6 to < 8: 4A; >= 8: 4B
    ["new", 3, "2"],
    ["new", 4, "3"],
    ["new", 5, "3"],
    ["new", 6, "4A"],
    ["new", 7, "4A"],
    ["new", 8, "4B"],
    // New, any size, at 1-3 month follow-up CT from prior Lung-RADS 0: 2
    ["new_after_0", 3, "2"],
    ["new_after_0", 20, "2"],
    // Slow-growing < 8 mm: 2; >= 8: 4B
    ["slow_growing", 7, "2"],
    ["slow_growing", 8, "4B"],
    // Growing < 8 mm: 4A; >= 8: 4B
    ["growing", 4, "4A"],
    ["growing", 7, "4A"],
    ["growing", 8, "4B"],
  ] as [ScanType, number, string][])("%s %d mm is category %s", (scanType, sizeMm, expected) => {
    expect(cat({ noduleType: "solid", scanType, sizeMm })).toBe(expected);
  });
});

describe("part-solid nodule", () => {
  it.each([
    // Baseline: < 6 mm total: 2; >= 6 total with solid < 6: 3; solid >= 6 to < 8: 4A; solid >= 8: 4B
    ["baseline", 5, 2, "2"],
    ["baseline", 5, 5, "2"],
    ["baseline", 6, 3, "3"],
    ["baseline", 12, 5, "3"],
    ["baseline", 12, 6, "4A"],
    ["baseline", 12, 7, "4A"],
    ["baseline", 12, 8, "4B"],
    // New < 6 mm total: 3; new or growing solid component < 4 mm: 4A; >= 4 mm: 4B
    ["new", 10, 3, "4A"],
    ["new", 10, 4, "4B"],
    ["growing", 10, 3, "4A"],
    ["growing", 10, 4, "4B"],
    // Slow-growing solid component >= 4 mm: 4B
    ["slow_growing", 10, 4, "4B"],
  ] as [ScanType, number, number, string][])(
    "%s %d mm with a %d mm solid component is category %s",
    (scanType, sizeMm, solidComponentMm, expected) => {
      expect(cat({ noduleType: "part_solid", scanType, sizeMm, solidComponentMm, solidGrew: scanType === "growing" ? "yes" : "" })).toBe(expected);
    },
  );

  // The 4A and 4B rows name a growing solid component. Growth of the rest of the nodule has no row,
  // so only a passed size threshold (Note 3) gives a category.
  describe("growing, solid component not growing", () => {
    const grown = (sizeMm: number, solidComponentMm: number, o: Partial<LungRadsInput> = {}) =>
      cat({ noduleType: "part_solid", scanType: "growing", solidGrew: "no", sizeMm, solidComponentMm, ...o });
    it("has no category without a passed threshold", () => {
      expect(grown(12, 5)).toBeNull();
      expect(grown(12, 5, { priorSizeMm: 10, priorSolidMm: 5 })).toBeNull();
      expect(grown(12, 9, { priorSizeMm: 10, priorSolidMm: 9 })).toBeNull();
    });
    it("is classified by size past a threshold", () => {
      expect(grown(7, 3, { priorSizeMm: 5, priorSolidMm: 3 })).toBe("3");
      expect(grown(7, 3, { priorSizeMm: 5 })).toBe("3");
      expect(grown(12, 6, { priorSizeMm: 10, priorSolidMm: 5 })).toBe("4A");
      expect(grown(12, 8, { priorSizeMm: 10, priorSolidMm: 7 })).toBe("4B");
    });
    it("needs the answer on the solid component", () => {
      expect(grown(12, 5, { solidGrew: "" })).toBeNull();
    });
    it("reports an answer that the sizes contradict", () => {
      const s = { noduleType: "part_solid", scanType: "growing", sizeMm: 12, priorSizeMm: 10, solidComponentMm: 5, priorSolidMm: 5 } as const;
      expect(sizeConflict({ ...s, solidGrew: "yes" })).toContain("do not match");
      expect(sizeConflict({ ...s, solidGrew: "no" })).toBeUndefined();
      expect(sizeConflict({ ...s, priorSolidMm: 3, solidGrew: "no" })).toContain("do not match");
      expect(sizeConflict({ ...s, priorSizeMm: 11, priorSolidMm: null, solidGrew: "no" })).toContain("less than 2 mm");
    });
  });

  // Reading, not table text: these inputs match two rows (category 3 by total
  // size, 4A or 4B by solid component) and the table does not rank them.
  it.each([[5, 2], [5, 4]])("new %d mm with a %d mm solid component is read as category 3", (sizeMm, solidComponentMm) => {
    expect(cat({ noduleType: "part_solid", scanType: "new", sizeMm, solidComponentMm })).toBe("3");
  });
});

describe("ground-glass nodule", () => {
  it.each([
    // < 6 mm at baseline or new: 1
    ["baseline", 5, "1"],
    ["new", 5, "1"],
    // >= 6 to < 30 mm at baseline, new, decreased, stable, slow-growing or growing: 2
    ["baseline", 6, "2"],
    ["baseline", 29, "2"],
    ["new", 29, "2"],
    ["stable", 29, "2"],
    ["slow_growing", 29, "2"],
    ["growing", 29, "2"],
    // >= 30 mm stable or slow-growing: 2; at baseline or new: 3; growing: 4B
    ["stable", 30, "2"],
    ["slow_growing", 30, "2"],
    ["baseline", 30, "3"],
    ["new", 30, "3"],
    ["growing", 30, "4B"],
  ] as [ScanType, number, string][])("%s %d mm is category %s", (scanType, sizeMm, expected) => {
    expect(cat({ noduleType: "ground_glass", scanType, sizeMm })).toBe(expected);
  });

  // Reading, not table text: the table lists < 6 mm at baseline or new only.
  it("a followed nodule still under 6 mm stays category 1", () => {
    for (const scanType of ["stable", "slow_growing", "growing"] as const) {
      expect(cat({ noduleType: "ground_glass", scanType, sizeMm: 5 })).toBe("1");
    }
  });
});

describe("growth under 2 mm past a size threshold (Note 3)", () => {
  it.each([
    // [previous category, prior mm, current mm, expected]
    ["2", 5, 6, "3"],
    ["3", 7, 8, "4A"],
    ["2", 7, 8, "4A"], // stepped down before
    ["4A", 14, 15, "4B"],
    ["3", 6, 7, "2"], // no threshold passed
    ["3", 7, 7, "2"],
    ["4A", 8, 7, "3"], // decreased
    ["4A", 8, 9, "3"],
    ["4B", 7, 8, "4A"], // never below the stepped category
    ["benign", 7, 8, "1"],
    ["3", null, 8, "2"], // prior size unknown
  ] as [PriorCategory, number | null, number, string][])("solid, previous %s, %s to %s mm: %s", (priorCategory, priorSizeMm, sizeMm, expected) => {
    expect(cat({ scanType: "stable", priorCategory, priorSizeMm, sizeMm })).toBe(expected);
  });

  it.each([
    // [previous category, prior total, prior solid, total, solid, expected]
    ["2", 5, 3, 6, 3, "3"],
    ["2", 5, null, 6, 3, "3"],
    ["3", 9, 5, 9, 6, "4A"],
    ["4A", 9, 7, 9, 8, "4B"],
    ["3", 9, null, 9, 6, "2"], // prior solid component unknown
    ["3", 9, 4, 10, 5, "2"],
    ["3", null, 5, 9, 6, "4A"], // the solid component alone passes the threshold
    ["4A", null, 7, 9, 8, "4B"],
    ["2", null, 3, 6, 3, "2"], // prior total unknown
    ["3", null, null, 9, 6, "2"],
    ["4B", 5, 4, 6, 4, "4A"], // by size alone it would be 3
  ] as [PriorCategory, number | null, number | null, number, number, string][])(
    "part-solid, previous %s, %s/%s to %s/%s mm: %s",
    (priorCategory, priorSizeMm, priorSolidMm, sizeMm, solidComponentMm, expected) => {
      expect(cat({ noduleType: "part_solid", scanType: "stable", priorCategory, priorSizeMm, priorSolidMm, sizeMm, solidComponentMm })).toBe(expected);
    },
  );

  it("keeps a stable ground-glass nodule of 30 mm or more in category 2, as the table states", () => {
    expect(cat({ noduleType: "ground_glass", scanType: "stable", priorSizeMm: 29, sizeMm: 30 })).toBe("2");
  });

  it("follows Note 8, not this rule, for slow-growing nodules", () => {
    expect(cat({ scanType: "slow_growing", priorSizeMm: 5, sizeMm: 6 })).toBe("2");
  });

  it("claims no small growth when the sizes show 2 mm or more", () => {
    expect(describeLungRadsFeatures(base({ scanType: "stable", priorCategory: "3", priorSizeMm: 7, sizeMm: 10 }))).not.toContain("less than 2 mm");
  });

  it("does not call the nodule stable", () => {
    const text = describeLungRadsFeatures(base({ scanType: "stable", priorCategory: "3", priorSizeMm: 7, sizeMm: 8 }));
    expect(text).toContain("grown by less than 2 mm, past a size threshold");
    expect(text).not.toContain("stable");
  });
});

describe("stable nodule: stepped management (Note 6)", () => {
  it.each([
    ["4B", "4A"], // 4B stable or decreased at 3-month CT without diagnostic evaluation
    ["4A", "3"], // 4A stable or decreased at 3-month CT
    ["3", "2"], // 3 stable or decreased at 6-month CT
    ["2", "2"],
    ["benign", "1"], // category 2 to 4X proven benign after diagnostic workup
  ] as [PriorCategory, string][])("previous category %s becomes %s", (priorCategory, expected) => {
    expect(cat({ scanType: "stable", priorCategory })).toBe(expected);
    expect(cat({ noduleType: "part_solid", solidComponentMm: 6, scanType: "stable", priorCategory })).toBe(expected);
  });
});

describe("whole-millimetre diameters (Note 2)", () => {
  it("rounds before applying the thresholds", () => {
    expect(cat({ sizeMm: 5.4 })).toBe("2");
    expect(cat({ sizeMm: 5.5 })).toBe("3");
    expect(cat({ noduleType: "part_solid", sizeMm: 12, solidComponentMm: 7.6 })).toBe("4B");
  });

  it("rounds each axis before averaging, then the mean", () => {
    // 6.4 x 4.5: 6 and 5 give 5.5, so 6. Averaging first would give 5.45, so 5.
    expect(meanDiameterMm("6.4 x 4.5")).toBe(6);
    // 8.4 x 6.4: 8 and 6 give 7. Averaging first gives 7.4, also 7.
    expect(meanDiameterMm("8.4 6.4")).toBe(7);
    // 8.5 x 6.4: 9 and 6 give 7.5, so 8. Averaging first would give 7.45, so 7.
    expect(meanDiameterMm("8.5 6.4")).toBe(8);
    expect(meanDiameterMm("")).toBeNull();
    expect(meanDiameterMm("0.4")).toBeNull();
  });

  it("puts sizes near the cutoffs in the category of the rounded mean", () => {
    const typed = (text: string) => cat({ sizeMm: meanDiameterMm(text) });
    expect(["5.4", "5.8", "7.4", "7.7", "14.4", "14.5"].map(typed)).toEqual(["2", "3", "3", "4A", "4A", "4B"]);
    expect(["6.4 4.5", "8.5 6.4", "15.5 13.4"].map(typed)).toEqual(["3", "4A", "4B"]);
  });
});

describe("category 4X (Note 14)", () => {
  it("applies to categories 3, 4A and 4B", () => {
    for (const sizeMm of [7, 10, 20]) expect(cat({ sizeMm, suspicious: spiculated })).toBe("4X");
  });
  it("does not apply to categories 1 and 2", () => {
    expect(cat({ sizeMm: 5, suspicious: spiculated })).toBe("2");
    expect(cat({ noduleType: "ground_glass", sizeMm: 5, suspicious: spiculated })).toBe("1");
  });
  it("shares the 4B management", () => {
    const of = (o: Partial<LungRadsInput>) => scoreLungRads(base(o))?.recommendation;
    expect(of({ sizeMm: 10, suspicious: spiculated })).toBe(of({ sizeMm: 15 }));
  });
});

describe("S modifier (Note 15)", () => {
  it("is added to categories 0 to 4 without changing them", () => {
    const shown = (o: Partial<LungRadsInput>) =>
      scoreLungRads(base({ significantFinding: true, ...o }))?.displayCategory;
    expect(shown({ specialCategory: "incomplete_no_prior" })).toBe("Lung-RADS 0S");
    expect(shown({ specialCategory: "negative_no_nodule" })).toBe("Lung-RADS 1S");
    expect(shown({ sizeMm: 5 })).toBe("Lung-RADS 2S");
    expect(shown({ sizeMm: 7 })).toBe("Lung-RADS 3S");
    expect(shown({ sizeMm: 10 })).toBe("Lung-RADS 4AS");
  });
  it("is not triggered by features suspicious for lung cancer", () => {
    expect(scoreLungRads(base({ suspicious: spiculated }))?.sModifier).toBe(false);
  });
});

describe("management", () => {
  const rec = (o: Partial<LungRadsInput>) => scoreLungRads(base(o))?.recommendation ?? "";
  it("follows the category 0 rows", () => {
    expect(rec({ specialCategory: "incomplete_no_prior" })).toMatch(/prior chest CT/);
    expect(rec({ specialCategory: "incomplete_lung_not_imaged" })).toMatch(/Additional/);
    expect(rec({ specialCategory: "infectious_consolidation" })).toBe("LDCT in 1–3 months.");
    expect(rec({ specialCategory: "infectious_nodule" })).toBe("LDCT in 1–3 months.");
  });
  it("never mentions PET/CT for 4A", () => {
    expect(rec({ sizeMm: 10 })).toBe("LDCT in 3 months and/or referral for further clinical evaluation.");
  });
  it("mentions PET/CT for 4B from a solid nodule or solid component of 8 mm", () => {
    expect(rec({ sizeMm: 15 })).toMatch(/PET\/CT/);
    expect(rec({ noduleType: "part_solid", sizeMm: 12, solidComponentMm: 8 })).toMatch(/PET\/CT/);
    expect(rec({ noduleType: "part_solid", sizeMm: 12, solidComponentMm: 4, scanType: "new" })).not.toMatch(/PET\/CT/);
  });
  it("refers a growing GGN of 30 mm for clinical evaluation only", () => {
    expect(rec({ noduleType: "ground_glass", sizeMm: 30, scanType: "growing" })).toBe(
      "Referral for further clinical evaluation.",
    );
  });
  it("follows the table intervals for categories 1 to 3", () => {
    const interval = (o: Partial<LungRadsInput>) => scoreLungRads(base(o))?.followUpInterval;
    expect(interval({ specialCategory: "benign_fat" })).toBe("LDCT in 12 months.");
    expect(interval({ sizeMm: 5 })).toBe("LDCT in 12 months.");
    expect(interval({ sizeMm: 7 })).toBe("LDCT in 6 months.");
  });
});

describe("incomplete, impossible or undefined input returns null", () => {
  it.each([
    ["no nodule type", { noduleType: "" }],
    ["no size", { sizeMm: null }],
    ["zero size", { sizeMm: 0 }],
    ["part-solid without solid component", { noduleType: "part_solid" }],
    ["part-solid without total size", { noduleType: "part_solid", sizeMm: null, solidComponentMm: 9 }],
    ["solid component larger than the nodule", { noduleType: "part_solid", sizeMm: 8, solidComponentMm: 9 }],
    ["stable solid without previous category", { scanType: "stable" }],
    ["stable part-solid without previous category", { noduleType: "part_solid", solidComponentMm: 4, scanType: "stable" }],
    ["slow-growing part-solid with solid component < 4 mm (no row)", { noduleType: "part_solid", solidComponentMm: 3, scanType: "slow_growing" }],
  ] as [string, Partial<LungRadsInput>][])("%s", (_name, overrides) => {
    expect(scoreLungRads(base(overrides))).toBeNull();
  });
});

describe("feature description", () => {
  it("does not call suspicious features an S modifier", () => {
    const text = describeLungRadsFeatures(base({ suspicious: spiculated }));
    expect(text).toContain("suspicious features: spiculation");
    expect(text).not.toContain("S modifier");
  });
});

describe("fuzz", () => {
  it("holds the invariants over 10,000 random inputs", () => {
    let seed = 20261101;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];
    const mm = (max: number) => (rand() < 0.1 ? null : Math.round(rand() * max * 10) / 10);
    const rank = ["1", "2", "3", "4A", "4B"];

    for (let i = 0; i < 10_000; i++) {
      const input = base({
        noduleType: pick<NoduleType>(["", "solid", "part_solid", "ground_glass"]),
        scanType: pick<ScanType>(["baseline", "new", "new_after_0", "stable", "slow_growing", "growing"]),
        sizeMm: mm(40),
        solidComponentMm: mm(20),
        priorCategory: pick<PriorCategory>(["", "2", "3", "4A", "4B", "benign"]),
        priorSizeMm: rand() < 0.5 ? null : mm(40),
        priorSolidMm: rand() < 0.5 ? null : mm(20),
        solidGrew: pick<SolidGrew>(["", "yes", "no"]),
        suspicious: { ...NO_SUSPICIOUS_FEATURES, other: rand() < 0.3 },
        significantFinding: rand() < 0.3,
      });
      const { noduleType, scanType, priorCategory } = input;
      // Growth outside the solid component has a category only past a threshold; the cases above cover it.
      if (noduleType === "part_solid" && scanType === "growing" && input.solidGrew !== "yes") {
        if (input.solidGrew === "") expect(scoreLungRads(input)).toBeNull();
        continue;
      }
      const sizeMm = Math.round(input.sizeMm ?? 0);
      const solid = Math.round(input.solidComponentMm ?? 0);
      const partSolidOk = noduleType !== "part_solid" || (solid > 0 && solid <= sizeMm && !(scanType === "slow_growing" && solid < 4));
      const priorOk = scanType !== "stable" || noduleType === "ground_glass" || priorCategory !== "";
      const complete = noduleType !== "" && sizeMm > 0 && partSolidOk && priorOk;

      const result = scoreLungRads(input);
      expect(result !== null, JSON.stringify(input)).toBe(complete);
      if (!result) continue;

      const plain = scoreLungRads({ ...input, suspicious: NO_SUSPICIOUS_FEATURES })!;
      expect(rank).toContain(plain.category);
      expect(result.category).toBe(
        input.suspicious.other && !["1", "2"].includes(plain.category) ? "4X" : plain.category,
      );
      expect(result.displayCategory.endsWith("S")).toBe(input.significantFinding);
      expect(result.recommendation).not.toBe("");

      // A larger nodule never scores lower, all else being equal.
      const larger = scoreLungRads({
        ...input,
        sizeMm: sizeMm + 5,
        suspicious: NO_SUSPICIOUS_FEATURES,
      })!;
      expect(rank.indexOf(larger.category)).toBeGreaterThanOrEqual(rank.indexOf(plain.category));
    }
  });
});
