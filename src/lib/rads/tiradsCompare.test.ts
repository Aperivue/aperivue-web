import { describe, expect, it } from "vitest";
import {
  EMPTY_COMPARE_INPUT,
  compareNotes,
  compareTirads,
  toggleFocus,
  type CompareInput,
} from "./tiradsCompare";
import { ACR_FEATURES } from "./tirads";

const make = (over: Partial<CompareInput>): CompareInput => ({
  composition: "solid", echogenicity: "isoechoic", someHypoechoicTissue: false,
  shape: "oval", margin: "smooth", foci: ["none"], ...over,
});
const score = (over: Partial<CompareInput>, size: number | null = null) => {
  const r = compareTirads(make(over), size);
  return [r.ktirads?.category.replace("K-TIRADS ", "K"), r.acr?.category, r.eutirads?.category.replace("EU-TIRADS ", "EU")];
};

describe("compareTirads", () => {
  // Expected values worked out from the three guideline tables, not from the engines.
  it.each<[string, Partial<CompareInput>, string[]]>([
    ["solid isoechoic, no other feature", {}, ["K3", "TR3", "EU3"]],
    ["solid mildly hypoechoic", { echogenicity: "mild_hypo" }, ["K4", "TR4", "EU4"]],
    ["solid mildly hypoechoic, punctate foci", { echogenicity: "mild_hypo", foci: ["punctate"] }, ["K5", "TR5", "EU5"]],
    ["solid markedly hypoechoic alone", { echogenicity: "marked_hypo" }, ["K4", "TR4", "EU5"]],
    ["same echogenicity as muscle", { echogenicity: "muscle_level" }, ["K4", "TR4", "EU4"]],
    ["solid isoechoic, taller-than-wide", { shape: "taller" }, ["K4", "TR4", "EU5"]],
    ["round isoechoic", { shape: "other_non_oval" }, ["K3", "TR3", "EU5"]],
    ["predominantly solid, mildly hypoechoic", { composition: "predominantly_solid", echogenicity: "mild_hypo" }, ["K3", "TR3", "EU4"]],
    ["predominantly cystic, isoechoic", { composition: "predominantly_cystic" }, ["K3", "TR2", "EU3"]],
    ["minimal cystic change, mildly hypoechoic", { composition: "almost_solid", echogenicity: "mild_hypo" }, ["K3", "TR4", "EU4"]],
    ["almost completely cystic, isoechoic", { composition: "almost_cystic" }, ["K3", "TR2", "EU3"]],
    ["isoechoic with some hypoechoic tissue", { someHypoechoicTissue: true }, ["K3", "TR3", "EU4"]],
    ["isoechoic with rim calcification", { foci: ["rim"] }, ["K3", "TR4", "EU3"]],
    ["ill-defined margin changes nothing", { margin: "ill_defined" }, ["K3", "TR3", "EU3"]],
    ["irregular margin", { margin: "irregular" }, ["K4", "TR4", "EU5"]],
  ])("%s", (_, input, expected) => {
    expect(score(input)).toEqual(expected);
  });

  it("scores a pure cyst and an isoechoic spongiform nodule without further findings", () => {
    const none = { echogenicity: null, shape: null, margin: null, foci: [] };
    expect(score({ ...none, composition: "cyst" })).toEqual(["K2", "TR1", "EU2"]);
    expect(score({ ...none, composition: "spongiform" })).toEqual([undefined, "TR1", "EU2"]);
    expect(score({ ...none, composition: "spongiform", echogenicity: "isoechoic" })).toEqual(["K2", "TR1", "EU2"]);
  });

  it("returns null while a finding is not selected", () => {
    for (const gap of [{ composition: null }, { echogenicity: null }, { shape: null }, { margin: null }, { foci: [] }])
      expect(score(gap)).toEqual([undefined, undefined, undefined]);
    expect(compareTirads(EMPTY_COMPARE_INPUT, 1)).toEqual({ ktirads: null, acr: null, eutirads: null });
  });

  it("applies the size cut-off of each system", () => {
    // Solid isoechoic nodule: K > 2.0 cm, ACR ≥ 2.5 cm, EU > 2.0 cm.
    const fna = (size: number) => Object.values(compareTirads(make({}), size)).map((r) => r!.fna === "FNA recommended");
    expect(fna(2.0)).toEqual([false, false, false]);
    expect(fna(2.2)).toEqual([true, false, true]);
    expect(fna(2.5)).toEqual([true, true, true]);
  });

  it("points at the ACR options it means", () => {
    const labels = ACR_FEATURES.map((f) => f.options.map((o) => o.label));
    expect(labels[0]).toEqual(["Cystic or almost completely cystic", "Spongiform", "Mixed cystic and solid", "Solid or almost completely solid"]);
    expect(labels[1].map((l) => l.split(" ")[0])).toEqual(["Anechoic", "Hyperechoic", "Hypoechoic", "Very"]);
    expect(labels[2]).toEqual(["Wider-than-tall", "Taller-than-wide"]);
    expect(labels[3].slice(0, 3)).toEqual(["Smooth", "Ill-defined", "Lobulated or irregular"]);
    expect(labels[4].map((l) => l.split(" ")[0])).toEqual(["None", "Macrocalcifications", "Peripheral", "Punctate"]);
  });
});

describe("toggleFocus and compareNotes", () => {
  it("keeps none apart from the other foci", () => {
    expect(toggleFocus(["none"], "rim")).toEqual(["rim"]);
    expect(toggleFocus(["rim", "macro"], "none")).toEqual(["none"]);
    expect(toggleFocus(["rim"], "rim")).toEqual([]);
  });

  it("names a reason only for findings the systems read differently", () => {
    expect(compareNotes(make({}))).toEqual([]);
    expect(compareNotes(make({ composition: "almost_solid", echogenicity: "muscle_level", foci: ["macro"] })))
      .toEqual(["minimal_cystic", "muscle_level", "calcification"]);
    expect(compareNotes(make({ composition: "spongiform", foci: ["macro"] }))).toEqual([]);
  });
});

describe("findings that belong to one system", () => {
  it("scores extrathyroidal extension as the ACR margin (3 points) and leaves the others alone", () => {
    // solid 2 + isoechoic 1 + extension 3 = 6, in place of the 2 points of an irregular margin
    expect(score({ extrathyroidal: true })).toEqual(["K3", "TR4", "EU3"]);
    expect(compareTirads(make({ extrathyroidal: true, margin: "irregular" }), null).acr?.totalPoints).toBe(6);
    expect(score({ extrathyroidal: true, margin: null })).toEqual([undefined, "TR4", undefined]);
  });

  it("puts an entirely calcified nodule in K-TIRADS 4 without further findings", () => {
    const none = { echogenicity: null, shape: null, margin: null, foci: [] };
    expect(score({ ...none, entirelyCalcified: true })).toEqual(["K4", undefined, undefined]);
    expect(score({ entirelyCalcified: true, echogenicity: "mild_hypo", foci: ["punctate"] })[0]).toBe("K4");
    expect(score({ ...none, composition: "cyst", entirelyCalcified: true })).toEqual(["K2", "TR1", "EU2"]);
  });

  it("puts intracystic echogenic foci with comet-tail artifact in K-TIRADS 2, in a partially cystic nodule only", () => {
    expect(score({ composition: "predominantly_cystic", intracysticCometTail: true })).toEqual(["K2", "TR2", "EU3"]);
    expect(score({ composition: "solid", intracysticCometTail: true })[0]).toBe("K3");
  });

  it("accepts anechoic for an almost completely cystic nodule in ACR only", () => {
    // 0 points in every category; K-TIRADS and EU-TIRADS still need the echogenicity of the solid part
    expect(score({ composition: "almost_cystic", echogenicity: "anechoic" })).toEqual([undefined, "TR1", undefined]);
    expect(score({ composition: "solid", echogenicity: "anechoic" })).toEqual([undefined, undefined, undefined]);
  });
});
