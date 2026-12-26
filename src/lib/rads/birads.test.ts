import { describe, expect, it } from "vitest";
import {
  FINDINGS,
  TISSUE_FIELDS,
  describeExtraLines,
  describeFinding,
  describeLocation,
  getCategories,
  type BiRadsModality,
  type LexiconValues,
} from "./birads";

// Expected terms were transcribed from the ACR BI-RADS v2025 lexicon summary forms
// (mammography pp. 173-176, ultrasound pp. 488-492, MRI pp. 717-720), not from the engine.

const field = (mod: BiRadsModality, finding: string, key: string) =>
  FINDINGS[mod].find((f) => f.value === finding)!.fields.find((f) => f.key === key)!;
const labels = (mod: BiRadsModality, finding: string, key: string) =>
  field(mod, finding, key).options.map((o) => o.label);
const MODALITIES: BiRadsModality[] = ["mammo", "us", "mri"];

describe("BI-RADS v2025 categories", () => {
  it.each(MODALITIES)("%s: likelihood of malignancy", (mod) => {
    expect(getCategories(mod).map((c) => [c.category, c.malignancyRisk])).toEqual([
      ["0-imaging", "N/A"],
      ["0-prior", "N/A"],
      ["1", "Essentially 0%"],
      ["2", "Essentially 0%"],
      ["3", ">0% but ≤2%"],
      ["4A", ">2% to ≤10%"],
      ["4B", ">10% to ≤50%"],
      ["4C", ">50% to <95%"],
      ["5", "≥95%"],
      ["6", "N/A"],
    ]);
  });

  it("words category 0, screening and category 3 for each modality", () => {
    const get = (mod: BiRadsModality, cat: string) => getCategories(mod).find((c) => c.category === cat)!;
    for (const mod of MODALITIES) {
      expect(get(mod, "0-imaging").level).toBe("Incomplete: Need Additional Imaging Evaluation");
      expect(get(mod, "5").management).toBe("Tissue diagnosis.");
      expect(get(mod, "6").management).toMatch(/^Clinical follow-up with surgeon and\/or oncologist/);
    }
    expect(get("mammo", "0-prior").level).toBe("Incomplete: Need Prior Mammograms for Comparison");
    expect(get("us", "0-prior").level).toBe("Incomplete: Need Prior Imaging for Comparison");
    expect(get("mri", "0-prior").level).toBe("Incomplete: Need Prior Imaging for Comparison");
    expect(get("mammo", "1").management).toBe("Routine mammography screening.");
    expect(get("us", "1").management).toBe("Routine screening.");
    expect(get("mri", "2").management).toContain("including MRI if appropriate");
    expect(get("mammo", "3").management).toContain("continued surveillance mammography");
    expect(get("us", "3").management).toContain("12-month");
    expect(get("mri", "3").management).toContain("12-month");
  });
});

describe("BI-RADS v2025 lexicon", () => {
  it.each(MODALITIES)("%s: mass shapes", (mod) => {
    expect(labels(mod, "mass", "massShape")).toEqual(["Oval", "Lobulated", "Round", "Irregular"]);
  });

  it("mammography terms", () => {
    expect(labels("mammo", "mass", "massMargin")).toEqual(["Circumscribed", "Obscured", "Indistinct", "Spiculated"]);
    expect(labels("mammo", "mass", "massDensity")).toEqual(["Fat-containing", "Low density", "Equal density", "High density"]);
    expect(labels("mammo", "calcifications", "calcBenign")).toEqual([
      "Skin", "Vascular", "Coarse", "Large rod-like", "Round", "Rim", "Layering", "Suture",
    ]);
    expect(labels("mammo", "calcifications", "calcSuspicious")).toEqual([
      "Amorphous", "Coarse heterogeneous", "Fine pleomorphic", "Fine linear or fine linear-branching",
    ]);
    expect(labels("mammo", "calcifications", "calcDistribution")).toEqual([
      "Diffuse", "Regional", "Grouped", "Linear", "Segmental",
    ]);
    expect(labels("mammo", "asymmetry", "asymmetryType")).toEqual(["Global asymmetry", "Asymmetry", "Focal asymmetry"]);
    expect(labels("mammo", "mass", "associated")).toEqual([
      "Skin retraction", "Nipple retraction", "Skin thickening", "Trabecular thickening",
    ]);
  });

  it("ultrasound terms", () => {
    expect(TISSUE_FIELDS.us.map((f) => f.options.length)).toEqual([3, 4]);
    expect(labels("us", "mass", "massOrientation")).toEqual(["Parallel", "Non-parallel"]);
    expect(field("us", "mass", "massMargin").options.map((o) => o.value)).toEqual([
      "circumscribed", "indistinct", "angular", "microlobulated", "spiculated",
    ]);
    expect(labels("us", "mass", "massEcho")).toEqual([
      "Anechoic", "Hyperechoic", "Isoechoic", "Hypoechoic", "Heterogeneous", "Mixed solid and cystic",
    ]);
    expect(labels("us", "mass", "massPosterior")).toEqual(["No posterior features", "Enhancement", "Shadowing"]);
    expect(labels("us", "non_mass", "nmlDistribution")).toEqual(["Regional", "Focal", "Linear", "Segmental"]);
    expect(labels("us", "non_mass", "nmlEcho")).toEqual(["Hyperechoic", "Heterogeneous", "Hypoechoic"]);
    expect(labels("us", "mass", "associated")).toEqual([
      "Echogenic pseudocapsule", "Echogenic rind", "Architectural distortion", "Duct changes", "Edema",
    ]);
    expect(labels("us", "mass", "vascularity")).toEqual(["Avascular", "Internal vascularity", "Peripheral hypervascularity"]);
    expect(labels("us", "special_case", "specialCase")).toHaveLength(12); // 11 items, vascular split in two
  });

  it("MRI terms", () => {
    expect(TISSUE_FIELDS.mri.map((f) => f.options.length)).toEqual([4, 4, 2]);
    expect(field("mri", "mass", "massMargin").options.map((o) => o.value)).toEqual(["circumscribed", "indistinct", "spiculated"]);
    expect(labels("mri", "mass", "massEnhancement")).toEqual([
      "Homogeneous", "Dark internal septations", "Heterogeneous", "Thick rim enhancement",
    ]);
    expect(labels("mri", "mass", "massT2")).toEqual(["Hyperintense", "Not hyperintense"]);
    expect(labels("mri", "nme", "nmeDistribution")).toEqual(["Diffuse", "Regional", "Focal", "Linear", "Segmental"]);
    expect(labels("mri", "nme", "nmePattern")).toEqual(["Homogeneous", "Heterogeneous", "Clumped", "Clustered ring"]);
    expect(labels("mri", "nme", "kineticEarly")).toEqual(["Slow (<50%)", "Medium (50–100%)", "Fast (>100%)"]);
    expect(labels("mri", "nme", "kineticDelayed")).toEqual([
      "Persistent (>10% increase)", "Plateau (≤10% change)", "Washout (>10% decrease)",
    ]);
    expect(labels("mri", "mass", "associated")).toEqual([
      "Nipple retraction", "Nipple involvement", "Skin retraction", "Skin thickening", "Skin involvement",
      "Pectoralis muscle involvement", "Chest wall involvement", "Peritumoral edema",
    ]);
    expect(labels("mri", "typically_benign", "benignType")).toHaveLength(9);
  });

  it("no longer offers the terms v2025 removed", () => {
    const terms = MODALITIES.flatMap((mod) =>
      FINDINGS[mod].flatMap((f) => [f.label, ...f.fields.flatMap((x) => x.options.map((o) => o.label))]),
    ).join("\n");
    expect(terms).not.toMatch(
      /popcorn|dystrophic|milk of calcium|punctate|developing|combined|complex cystic|^focus|multiple regions|central enhancement|enhancing internal sept|invasion|not (parallel|circumscribed)/im,
    );
    expect(labels("mammo", "mass", "massMargin")).not.toContain("Microlobulated");
  });

  it.each(MODALITIES)("%s: field keys and option values are unique", (mod) => {
    for (const finding of FINDINGS[mod]) {
      const keys = finding.fields.map((f) => f.key);
      expect(new Set(keys).size).toBe(keys.length);
      for (const f of finding.fields) expect(new Set(f.options.map((o) => o.value)).size).toBe(f.options.length);
    }
  });
});

describe("BI-RADS report wording", () => {
  it("returns nothing without a finding type and names a finding without descriptors", () => {
    for (const mod of MODALITIES) {
      expect(describeFinding(mod, "", { massShape: "oval" })).toBe("");
      expect(describeExtraLines(mod, "", { associated: ["skin_thickening"] })).toEqual([]);
      expect(describeFinding(mod, "mass", {})).toBe("Mass");
      for (const f of FINDINGS[mod]) expect(describeFinding(mod, f.value, {})).toBe(f.report);
    }
  });

  it.each<[BiRadsModality, string, LexiconValues, string]>([
    ["mammo", "mass", { massShape: "lobulated", massMargin: "indistinct", massDensity: "high" }, "Mass: lobulated, indistinct margin, high density"],
    ["mammo", "calcifications", { calcBenign: ["suture", "layering"] }, "Calcifications: layering, suture"],
    ["mammo", "calcifications", { calcSuspicious: "fine_linear", calcDistribution: "segmental" }, "Calcifications: fine linear or fine linear-branching, segmental distribution"],
    ["mammo", "asymmetry", { asymmetryType: "focal" }, "Focal asymmetry"],
    ["us", "mass", { massOrientation: "non_parallel", massMargin: "angular", massEcho: "mixed", massPosterior: "shadowing" }, "Mass: non-parallel orientation, angular margin, mixed solid and cystic echo pattern, posterior shadowing"],
    ["us", "lymph_node", { nodeSite: ["axillary_1", "axillary_2"] }, "Lymph node: axillary level I, axillary level II"],
    ["mri", "mass", { massEnhancement: "thick_rim", massT2: "not_hyperintense", kineticEarly: "fast", kineticDelayed: "washout" }, "Mass: thick rim enhancement, not hyperintense on T2, fast early phase enhancement, washout delayed phase"],
    ["mri", "typically_benign", { benignType: ["high_t1_duct"] }, "High T1 duct signal"],
  ])("%s %s", (mod, finding, values, expected) => {
    expect(describeFinding(mod, finding, values)).toBe(expected);
  });

  it("puts associated and secondary findings on their own lines", () => {
    expect(
      describeExtraLines("us", "mass", { associated: ["edema", "echogenic_rind"], vascularity: "internal", elasticity: "hard", lesionCalcifications: ["micro"] }),
    ).toEqual([
      "Calcifications: microcalcifications",
      "Associated features: echogenic rind, edema, internal vascularity, hard on elastography",
    ]);
    expect(describeExtraLines("mammo", "mass", { secondary: ["axillary_adenopathy"] })).toEqual([
      "Secondary findings: axillary adenopathy",
    ]);
    // "Calcifications" is not a secondary finding of calcifications
    expect(describeExtraLines("mammo", "calcifications", { secondary: ["calcifications"] })).toEqual([]);
  });

  it("gives the distance from the nipple in cm", () => {
    expect(describeLocation({ laterality: "right", position: "10", depth: "middle", distanceFromNippleCm: "5" })).toBe(
      "Right breast, 10 o'clock, middle third, 5 cm from nipple",
    );
    expect(describeLocation({ laterality: "", position: "", depth: "", distanceFromNippleCm: "" })).toBe("");
  });

  it("10,000 random selections read cleanly", () => {
    let seed = 1;
    const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let i = 0; i < 10000; i++) {
      const mod = MODALITIES[rand(3)];
      const finding = FINDINGS[mod][rand(FINDINGS[mod].length)];
      const values: LexiconValues = {};
      for (const f of finding.fields) {
        if (f.multi) values[f.key] = f.options.filter(() => rand(2) === 0).map((o) => o.value);
        else values[f.key] = ["", ...f.options.map((o) => o.value)][rand(f.options.length + 1)];
      }
      const text = [describeFinding(mod, finding.value, values), ...describeExtraLines(mod, finding.value, values)].join("\n");
      expect(text).not.toMatch(/undefined|not selected|_|, ,|: $|\b(\w+) \1\b/i);
    }
  });
});
