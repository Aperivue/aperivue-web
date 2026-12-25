import { describe, it, expect } from "vitest";
import {
  scoreLungRads,
  describeLungRadsFeatures,
  NO_SUSPICIOUS_FEATURES,
  type LungRadsInput,
  type NoduleType,
  type PriorCategory,
  type ScanType,
} from "./lungrads";

// ---------------------------------------------------------------------------
// Golden cases copied by hand from the table and notes of the ACR document
// "Lung-RADS v2022" (release November 2022), not from the engine.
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
    ["baseline", 5.9, "2"],
    ["baseline", 6, "3"],
    ["baseline", 7.9, "3"],
    ["baseline", 8, "4A"],
    ["baseline", 14.9, "4A"],
    ["baseline", 15, "4B"],
    // New < 4 mm: 2; 4 to < 6: 3; 6 to < 8: 4A; >= 8: 4B
    ["new", 3.9, "2"],
    ["new", 4, "3"],
    ["new", 5.9, "3"],
    ["new", 6, "4A"],
    ["new", 7.9, "4A"],
    ["new", 8, "4B"],
    // Growing < 8 mm: 4A; >= 8: 4B
    ["growing", 4, "4A"],
    ["growing", 7.9, "4A"],
    ["growing", 8, "4B"],
  ] as [ScanType, number, string][])("%s %d mm is category %s", (scanType, sizeMm, expected) => {
    expect(cat({ noduleType: "solid", scanType, sizeMm })).toBe(expected);
  });
});

describe("part-solid nodule", () => {
  it.each([
    // Baseline: < 6 mm total: 2; >= 6 total with solid < 6: 3; solid >= 6 to < 8: 4A; solid >= 8: 4B
    ["baseline", 5.9, 2, "2"],
    ["baseline", 5.9, 5, "2"],
    ["baseline", 6, 3, "3"],
    ["baseline", 12, 4, "3"],
    ["baseline", 12, 5.9, "3"],
    ["baseline", 12, 6, "4A"],
    ["baseline", 12, 7.9, "4A"],
    ["baseline", 12, 8, "4B"],
    // New < 6 mm total: 3; new or growing solid component < 4 mm: 4A; >= 4 mm: 4B
    ["new", 10, 3.9, "4A"],
    ["new", 10, 4, "4B"],
    ["growing", 10, 3.9, "4A"],
    ["growing", 10, 4, "4B"],
  ] as [ScanType, number, number, string][])(
    "%s %d mm with a %d mm solid component is category %s",
    (scanType, sizeMm, solidComponentMm, expected) => {
      expect(cat({ noduleType: "part_solid", scanType, sizeMm, solidComponentMm })).toBe(expected);
    },
  );

  // Reading, not table text: these inputs match two rows (category 3 by total
  // size, 4A or 4B by solid component) and the table does not rank them.
  it.each([[5, 2], [5.9, 4.5]])("new %d mm with a %d mm solid component is read as category 3", (sizeMm, solidComponentMm) => {
    expect(cat({ noduleType: "part_solid", scanType: "new", sizeMm, solidComponentMm })).toBe("3");
  });
});

describe("non-solid (ground-glass) nodule", () => {
  it.each([
    // < 30 mm at baseline, new or growing: 2; >= 30 mm stable or slowly growing: 2
    ["baseline", 29.9, "2"],
    ["new", 29.9, "2"],
    ["growing", 29.9, "2"],
    ["stable", 29.9, "2"],
    ["stable", 30, "2"],
    // >= 30 mm at baseline or new: 3
    ["baseline", 30, "3"],
    ["new", 30, "3"],
  ] as [ScanType, number, string][])("%s %d mm is category %s", (scanType, sizeMm, expected) => {
    expect(cat({ noduleType: "ground_glass", scanType, sizeMm })).toBe(expected);
  });

  it("growing 30 mm or more keeps the calculator's 4A, for which v2022 has no row", () => {
    expect(cat({ noduleType: "ground_glass", scanType: "growing", sizeMm: 30 })).toBe("4A");
  });
});

describe("stable nodule: stepped management", () => {
  it.each([
    ["3", "2"], // category 3 stable or decreased at 6-month CT
    ["4A", "3"], // category 4A stable or decreased at 3-month CT
    ["4B_benign", "2"], // category 4B proven benign after workup
    ["2", "2"],
  ] as [PriorCategory, string][])("previous category %s becomes %s", (priorCategory, expected) => {
    expect(cat({ scanType: "stable", priorCategory })).toBe(expected);
    expect(cat({ noduleType: "part_solid", solidComponentMm: 6, scanType: "stable", priorCategory })).toBe(expected);
  });
});

describe("category 4X (Note 14)", () => {
  it("applies to categories 3, 4A and 4B", () => {
    for (const sizeMm of [7, 10, 20]) expect(cat({ sizeMm, suspicious: spiculated })).toBe("4X");
  });
  it("does not apply to category 2", () => {
    expect(cat({ sizeMm: 5, suspicious: spiculated })).toBe("2");
    expect(cat({ noduleType: "ground_glass", sizeMm: 20, suspicious: spiculated })).toBe("2");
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
  it("mentions PET/CT only from a solid nodule or solid component of 8 mm", () => {
    expect(rec({ sizeMm: 8 })).toMatch(/PET\/CT/);
    expect(rec({ sizeMm: 7.9, scanType: "growing" })).toBe("LDCT in 3 months.");
    expect(rec({ noduleType: "part_solid", sizeMm: 12, solidComponentMm: 8 })).toMatch(/PET\/CT/);
    expect(rec({ noduleType: "part_solid", sizeMm: 12, solidComponentMm: 4, scanType: "new" })).not.toMatch(/PET\/CT/);
  });
  it("follows the table intervals for categories 1 to 3", () => {
    const interval = (o: Partial<LungRadsInput>) => scoreLungRads(base(o))?.followUpInterval;
    expect(interval({ specialCategory: "benign_fat" })).toBe("LDCT in 12 months.");
    expect(interval({ sizeMm: 5 })).toBe("LDCT in 12 months.");
    expect(interval({ sizeMm: 7 })).toBe("LDCT in 6 months.");
  });
});

describe("incomplete or impossible input returns null", () => {
  it.each([
    ["no nodule type", { noduleType: "" }],
    ["no size", { sizeMm: null }],
    ["zero size", { sizeMm: 0 }],
    ["part-solid without solid component", { noduleType: "part_solid" }],
    ["part-solid without total size", { noduleType: "part_solid", sizeMm: null, solidComponentMm: 9 }],
    ["solid component larger than the nodule", { noduleType: "part_solid", sizeMm: 8, solidComponentMm: 9 }],
    ["stable solid without previous category", { scanType: "stable" }],
    ["stable part-solid without previous category", { noduleType: "part_solid", solidComponentMm: 4, scanType: "stable" }],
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
    let seed = 20221101;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];
    const mm = (max: number) => (rand() < 0.1 ? null : Math.round(rand() * max * 10) / 10);
    const rank = ["2", "3", "4A", "4B"];

    for (let i = 0; i < 10_000; i++) {
      const input = base({
        noduleType: pick<NoduleType>(["", "solid", "part_solid", "ground_glass"]),
        scanType: pick<ScanType>(["baseline", "new", "stable", "growing"]),
        sizeMm: mm(40),
        solidComponentMm: mm(20),
        priorCategory: pick<PriorCategory>(["", "2", "3", "4A", "4B_benign"]),
        suspicious: { ...NO_SUSPICIOUS_FEATURES, other: rand() < 0.3 },
        significantFinding: rand() < 0.3,
      });
      const { noduleType, scanType, sizeMm, solidComponentMm: solid, priorCategory } = input;
      const partSolidOk = noduleType !== "part_solid" || (!!solid && !!sizeMm && solid <= sizeMm);
      const priorOk = scanType !== "stable" || noduleType === "ground_glass" || priorCategory !== "";
      const complete = noduleType !== "" && !!sizeMm && partSolidOk && priorOk;

      const result = scoreLungRads(input);
      expect(result !== null, JSON.stringify(input)).toBe(complete);
      if (!result) continue;

      const plain = scoreLungRads({ ...input, suspicious: NO_SUSPICIOUS_FEATURES })!;
      expect(rank).toContain(plain.category);
      expect(result.category).toBe(
        input.suspicious.other && plain.category !== "2" ? "4X" : plain.category,
      );
      expect(result.displayCategory.endsWith("S")).toBe(input.significantFinding);
      expect(result.recommendation).not.toBe("");

      // A larger nodule never scores lower, all else being equal.
      const larger = scoreLungRads({
        ...input,
        sizeMm: sizeMm! + 5,
        suspicious: NO_SUSPICIOUS_FEATURES,
      })!;
      expect(rank.indexOf(larger.category)).toBeGreaterThanOrEqual(rank.indexOf(plain.category));
    }
  });
});
