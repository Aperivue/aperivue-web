import { describe, expect, it } from "vitest";
import {
  EMPTY_CADRADS_INPUT,
  cadradsConflicts,
  plaqueFromCac,
  plaqueFromSis,
  resolvePlaque,
  scoreCadrads,
  type CadradsInput,
  type CtpResult,
  type IschemiaMismatch,
  type IschemiaTest,
  type PlaqueVisual,
  type Presentation,
  type Stenosis,
  type YesNo,
} from "./cadrads";

// Expected values are taken by hand from the CAD-RADS 2.0 document (Cury et al., 2022), not from the
// engine. They do not replace a radiologist's check against that document.

const HRP2 = { positiveRemodeling: true, lowAttenuation: true, spottyCalcification: false, napkinRing: false };

function input(overrides: Partial<CadradsInput> = {}): CadradsInput {
  return {
    ...EMPTY_CADRADS_INPUT,
    presentation: "stable",
    stenosis: "25-49",
    nonDiagnosticSegment: "no",
    leftMain: "no",
    threeVessel: "no",
    plaqueVisual: "P2",
    ...overrides,
  };
}
const code = (o: Partial<CadradsInput>) => scoreCadrads(input(o))?.code ?? null;
const inv = (o: Partial<CadradsInput>) => scoreCadrads(input(o))!.management!.investigation.join(" ");
const treat = (o: Partial<CadradsInput>) => scoreCadrads(input(o))!.management!.treatment.join(" ");

describe("stenosis category (Tables 1, 4 and 5)", () => {
  it.each<[Partial<CadradsInput>, string]>([
    [{ stenosis: "0", plaqueVisual: "none" }, "CAD-RADS 0"],
    [{ stenosis: "0", plaqueVisual: "P1" }, "CAD-RADS 1/P1"],
    [{ stenosis: "1-24", plaqueVisual: "P1" }, "CAD-RADS 1/P1"],
    [{ stenosis: "25-49" }, "CAD-RADS 2/P2"],
    [{ stenosis: "50-69" }, "CAD-RADS 3/P2"],
    [{ stenosis: "70-99" }, "CAD-RADS 4A/P2"],
    [{ stenosis: "70-99", threeVessel: "yes" }, "CAD-RADS 4B/P2"],
    [{ stenosis: "50-69", leftMain: "yes" }, "CAD-RADS 4B/P2"],
    [{ stenosis: "70-99", leftMain: "yes", threeVessel: "" }, "CAD-RADS 4B/P2"],
    [{ stenosis: "100" }, "CAD-RADS 5/P2"],
    [{ stenosis: "100", leftMain: "yes", threeVessel: "yes" }, "CAD-RADS 5/P2"],
  ])("%o → %s", (o, expected) => expect(code(o)).toBe(expected));
});

describe("worked examples of the document (sections 3.3.1 to 3.3.6 and figures)", () => {
  it.each<[string, Partial<CadradsInput>, string]>([
    ["non-readable stent, moderate plaque", { stenosis: "25-49", nonDiagnosticSegment: "yes", stent: true }, "CAD-RADS N/P2/S"],
    ["stent, moderate stenosis, severe plaque, HRP", { stenosis: "50-69", plaqueVisual: "P3", hrp: HRP2, stent: true }, "CAD-RADS 3/P3/HRP/S"],
    ["stent, grafts, metal artifact", { stenosis: "0", nonDiagnosticSegment: "yes", plaqueVisual: "P3", stent: true, graft: true }, "CAD-RADS N/P3/S/G"],
    ["patent LIMA graft", { stenosis: "25-49", plaqueVisual: "P4", graft: true }, "CAD-RADS 2/P4/G"],
    ["severe stenosis and a non-diagnostic area", { stenosis: "70-99", plaqueVisual: "P3", nonDiagnosticSegment: "yes" }, "CAD-RADS 4A/P3/N"],
    ["moderate stenosis, CT-FFR < 0.75", { stenosis: "50-69", plaqueVisual: "P3", ischemiaTest: "ctffr", ctffr: 0.74 }, "CAD-RADS 3/P3/I+"],
    ["severe RCA stenosis, CTP without ischemia", { stenosis: "70-99", ischemiaTest: "ctp", ctp: "none" }, "CAD-RADS 4A/P2/I-"],
    ["anomalous left main, no plaque, positive CTP", { stenosis: "70-99", plaqueVisual: "none", ischemiaTest: "ctp", ctp: "reversible", exception: true }, "CAD-RADS 4A/I+/E"],
    ["occluded vein graft", { stenosis: "100", plaqueVisual: "P3", graft: true }, "CAD-RADS 5/P3/G"],
    ["Figure 12", { stenosis: "50-69", nonDiagnosticSegment: "yes" }, "CAD-RADS 3/P2/N"],
    ["Figure 11, calcium score 247", { stenosis: "unreadable", nonDiagnosticSegment: "", plaqueVisual: "P2", cac: 247 }, "CAD-RADS N/P2"],
    ["Figure 9, calcium score 640", { stenosis: "50-69", leftMain: "yes", plaqueVisual: "P2", cac: 640 }, "CAD-RADS 4B/P3"],
    ["Figure 5, SIS 7", { stenosis: "1-24", plaqueVisual: "", sis: 7 }, "CAD-RADS 1/P3"],
    ["Figure 6, calcium score 3607", { stenosis: "70-99", threeVessel: "yes", plaqueVisual: "P3", cac: 3607 }, "CAD-RADS 4B/P4"],
    ["Figure 16", { stenosis: "25-49", hrp: HRP2 }, "CAD-RADS 2/P2/HRP"],
  ])("%s", (_, o, expected) => expect(code(o)).toBe(expected));

  // The left main example above is a compression of >= 50%, which Table 4 places in 4B. The document
  // codes it 4A, so the left main question has to be answered "no" to reproduce it.
  it("codes an anomalous left main as 4B when the left main question is answered yes", () => {
    expect(code({ stenosis: "70-99", leftMain: "yes", plaqueVisual: "none", exception: true })).toBe("CAD-RADS 4B/E");
  });
});

describe("modifier N (section 3.3.1)", () => {
  it.each(["0", "1-24", "25-49"] as const)("replaces the number below 50%% (%s)", (stenosis) =>
    expect(code({ stenosis, nonDiagnosticSegment: "yes" })).toBe("CAD-RADS N/P2"));
  it.each([["50-69", "3"], ["70-99", "4A"], ["100", "5"]] as const)("follows P from 50%% (%s)", (stenosis, n) =>
    expect(code({ stenosis, nonDiagnosticSegment: "yes" })).toBe(`CAD-RADS ${n}/P2/N`));
  it("leaves P out when plaque cannot be assessed", () => {
    expect(code({ stenosis: "unreadable", plaqueVisual: "unreliable" })).toBe("CAD-RADS N");
  });
});

describe("plaque burden (Table 2)", () => {
  it.each([[0, null], [1, "P1"], [100, "P1"], [101, "P2"], [300, "P2"], [301, "P3"], [999, "P3"], [1000, "P4"], [1001, "P4"]] as const)(
    "calcium score %s → %s", (cac, p) => expect(plaqueFromCac(cac)).toBe(p));
  it.each([[0, null], [1, "P1"], [2, "P1"], [3, "P2"], [4, "P2"], [5, "P3"], [7, "P3"], [8, "P4"], [16, "P4"]] as const)(
    "SIS %s → %s", (sis, p) => expect(plaqueFromSis(sis)).toBe(p));
  it("uses the most severe method", () => {
    expect(resolvePlaque({ plaqueVisual: "P1", cac: 301, sis: 3 })).toBe("P3");
    expect(resolvePlaque({ plaqueVisual: "P4", cac: 0, sis: null })).toBe("P4");
  });
  it("does not accept the calcium score alone", () => {
    expect(resolvePlaque({ plaqueVisual: "", cac: 50, sis: null })).toBe("incomplete");
    expect(resolvePlaque({ plaqueVisual: "", cac: 0, sis: 0 })).toBe("none");
  });
  it("gives P4 for a score above 1000 when total plaque cannot be assessed, and no P up to 1000", () => {
    const p = (cac: number | null) => resolvePlaque({ plaqueVisual: "unreliable", cac, sis: null });
    expect([null, 0, 300, 999, 1000, 1001, 3000].map(p)).toEqual([...Array(5).fill("unreliable"), "P4", "P4"]);
    expect(code({ stenosis: "0", plaqueVisual: "unreliable", cac: 1200 })).toBe("CAD-RADS 1/P4");
    expect(treat({ plaqueVisual: "unreliable", cac: 1200 })).toMatch(/Intensive/);
  });
  it("rejects values outside the scale", () => {
    for (const bad of [{ cac: -1 }, { cac: NaN }, { cac: Infinity }, { cac: 20001 }, { sis: 17 }, { sis: 2.5 }, { sis: -1 }]) expect(code(bad)).toBeNull();
  });
});

describe("modifier HRP (section 3.3.4)", () => {
  it("needs two features", () => {
    expect(code({ hrp: { ...HRP2, lowAttenuation: false } })).toBe("CAD-RADS 2/P2");
    expect(code({ hrp: HRP2 })).toBe("CAD-RADS 2/P2/HRP");
  });
});

describe("modifier I (Tables 6 and 7)", () => {
  it.each([[0.6, "I+"], [0.75, "I+"], [0.755, "I+/-"], [0.76, "I+/-"], [0.8, "I+/-"], [0.81, "I-"]] as const)("CT-FFR %s → %s", (ctffr, i) =>
    expect(code({ stenosis: "50-69", ischemiaTest: "ctffr", ctffr })).toBe(`CAD-RADS 3/P2/${i}`));
  it.each([["none", "I-"], ["fixed", "I-"], ["reversible", "I+"], ["peri_infarct", "I+"], ["borderline", "I+/-"]] as const)("CTP %s → %s", (ctp, i) =>
    expect(code({ stenosis: "50-69", ischemiaTest: "ctp", ctp })).toBe(`CAD-RADS 3/P2/${i}`));
  it("follows the reader when no stenosis matches", () => {
    const o = { stenosis: "50-69", ischemiaTest: "ctffr", ctffr: 0.7 } as const;
    expect(code({ ...o, ischemiaMismatch: "false_positive" })).toBe("CAD-RADS 3/P2/I-");
    expect(code({ ...o, ischemiaMismatch: "indeterminate" })).toBe("CAD-RADS 3/P2/I+/-");
    expect(code({ ...o, ctffr: 0.9, ischemiaMismatch: "indeterminate" })).toBe("CAD-RADS 3/P2/I-");
  });
  it("adds no I for a non-diagnostic test, and says so", () => {
    const r = scoreCadrads(input({ stenosis: "50-69", ischemiaTest: "nondiagnostic" }))!;
    expect(r.code).toBe("CAD-RADS 3/P2");
    expect(r.notes.join()).toMatch(/non-diagnostic, so no I modifier/);
  });
});

it("orders all modifiers N, HRP, I, S, G, E", () => {
  expect(
    code({ stenosis: "50-69", nonDiagnosticSegment: "yes", hrp: HRP2, ischemiaTest: "ctp", ctp: "reversible", stent: true, graft: true, exception: true }),
  ).toBe("CAD-RADS 3/P2/N/HRP/I+/S/G/E");
});

describe("stable chest pain (Table 4)", () => {
  it("scales prevention with plaque burden", () => {
    expect(treat({ stenosis: "1-24", plaqueVisual: "P1" })).toMatch(/can be considered/);
    expect(treat({ stenosis: "1-24", plaqueVisual: "P2" })).toMatch(/\. Risk factor modification and preventive drug therapy\.$/);
    expect(treat({ stenosis: "25-49", plaqueVisual: "P1" })).toMatch(/\. Risk factor modification and preventive drug therapy\.$/);
    for (const stenosis of ["1-24", "25-49"] as const) for (const plaqueVisual of ["P3", "P4"] as const)
      expect(treat({ stenosis, plaqueVisual })).toMatch(/Intensive/);
  });
  it("gives the next test by category", () => {
    for (const stenosis of ["0", "1-24", "25-49"] as const) expect(inv({ stenosis })).toBe("No further cardiac testing.");
    expect(inv({ stenosis: "50-69" })).toMatch(/^Consider functional testing/);
    expect(inv({ stenosis: "70-99" })).toMatch(/^Consider ICA or functional testing/);
    expect(inv({ stenosis: "50-69", leftMain: "yes" })).toBe("ICA is recommended.");
    expect(inv({ stenosis: "100" })).toMatch(/viability/);
    expect(inv({ stenosis: "unreadable" })).toMatch(/Additional or alternative/);
  });
  it("uses the ischemia result in CAD-RADS 3 and 4A", () => {
    const ffr = (ctffr: number) => ({ ischemiaTest: "ctffr", ctffr }) as const;
    expect(inv({ stenosis: "50-69", ...ffr(0.7) })).toMatch(/Consider ICA, especially/);
    expect(inv({ stenosis: "50-69", ...ffr(0.85) })).toMatch(/defer ICA/);
    expect(inv({ stenosis: "70-99", ...ffr(0.85) })).toMatch(/defer ICA/);
    expect(inv({ stenosis: "50-69", ...ffr(0.78) })).toMatch(/Borderline CT-FFR/);
    expect(inv({ stenosis: "70-99", over90: true })).toMatch(/ICA is favored/);
    expect(inv({ stenosis: "70-99" })).not.toMatch(/favored/);
  });
  it("never defers ICA in 4B", () => {
    expect(inv({ stenosis: "50-69", leftMain: "yes", ischemiaTest: "ctffr", ctffr: 0.9 })).toBe("ICA is recommended.");
  });
});

describe("acute chest pain (Table 5)", () => {
  const acute = (o: Partial<CadradsInput>) => ({ presentation: "acute", ...o }) as const;
  it("gives the next step by category", () => {
    expect(inv(acute({ stenosis: "0", plaqueVisual: "none" }))).toMatch(/^No further evaluation for ACS\. If troponin/);
    expect(inv(acute({ stenosis: "25-49" }))).toMatch(/^No further evaluation for ACS\. Consider admission/);
    expect(inv(acute({ stenosis: "50-69" }))).toMatch(/^Consider admission.*functional testing/);
    expect(inv(acute({ stenosis: "50-69", ischemiaTest: "ctp", ctp: "reversible" }))).toMatch(/Consider ICA\.$/);
    expect(inv(acute({ stenosis: "70-99" }))).toMatch(/^Admit.*ICA or functional/);
    expect(inv(acute({ stenosis: "70-99", threeVessel: "yes" }))).toBe("Admit with cardiology consultation. ICA is recommended.");
    expect(inv(acute({ stenosis: "100" }))).toMatch(/^Admit.*Expedited ICA/);
    expect(inv(acute({ stenosis: "unreadable" }))).toMatch(/evaluation for ACS is needed/);
  });
  it("raises admission for high-risk plaque in CAD-RADS 2", () => {
    const text = inv(acute({ stenosis: "25-49", hrp: HRP2 }));
    expect(text).toMatch(/High-risk plaque is present: consider admission/);
    expect(text).not.toMatch(/No further evaluation/);
  });
  it("intensifies follow-up from P3", () => {
    expect(treat(acute({ stenosis: "1-24", plaqueVisual: "P2" }))).not.toMatch(/intensive/);
    expect(treat(acute({ stenosis: "1-24", plaqueVisual: "P3" }))).toMatch(/intensive/);
  });
});

describe("entries that contradict each other", () => {
  const FFR = { ischemiaTest: "ctffr", ctffr: 0.7 } as const;
  it.each<[string, Partial<CadradsInput>]>([
    ["no plaque with SIS 8", { plaqueVisual: "none", sis: 8 }],
    ["no plaque with a calcium score", { plaqueVisual: "none", cac: 50 }],
    ["SIS 0 with visible plaque", { plaqueVisual: "P2", sis: 0 }],
    ["plaque not assessable with an SIS", { plaqueVisual: "unreliable", sis: 8 }],
    ["no plaque with high-risk features", { stenosis: "0", plaqueVisual: "none", hrp: HRP2 }],
    ["0% with ischemia that matches a stenosis", { stenosis: "0", plaqueVisual: "none", ischemiaTest: "ctp", ctp: "reversible" }],
  ])("gives no code and names the problem: %s", (_, o) => {
    expect(scoreCadrads(input(o))).toBeNull();
    expect(cadradsConflicts(input(o))).toHaveLength(1);
  });
  it("accepts 0% once the reader has judged the ischemia test, and a non-diagnostic segment that may explain it", () => {
    const zero = { stenosis: "0", plaqueVisual: "none", ...FFR } as const;
    expect(code({ ...zero, ischemiaMismatch: "false_positive" })).toBe("CAD-RADS 0/I-");
    expect(code({ ...zero, ischemiaMismatch: "indeterminate" })).toBe("CAD-RADS 0/I+/-");
    expect(code({ ...zero, nonDiagnosticSegment: "yes" })).toBe("CAD-RADS N/I+");
  });
  it("does not call an abnormal CT-FFR borderline or normal because the stenosis does not match", () => {
    const o = { stenosis: "50-69", ...FFR } as const;
    expect(inv({ ...o, ischemiaMismatch: "indeterminate" })).not.toMatch(/Borderline/);
    expect(inv({ ...o, ischemiaMismatch: "false_positive" })).toMatch(/^No lesion-specific ischemia \(I-\): defer ICA/);
  });
});

describe("cases the tables do not spell out", () => {
  const acute = { presentation: "acute" } as const;
  const ctp = (result: CtpResult) => ({ ischemiaTest: "ctp", ctp: result }) as const;
  it("does not advise the test that was just done", () => {
    expect(inv({ stenosis: "70-99", ...ctp("none") })).toBe(
      "Stress CTP is read as negative for ischemia (I-). Consider ICA or functional testing (CT-FFR, stress test or invasive FFR).",
    );
    expect(inv({ stenosis: "50-69", ischemiaTest: "ctffr", ctffr: 0.78 })).toMatch(/^Consider functional testing \(CTP, stress test or invasive FFR\)/);
    expect(inv({ stenosis: "50-69", ischemiaTest: "nondiagnostic" })).toMatch(/\(CT-FFR, CTP, stress test/);
  });
  it("states a negative CTP in category 3, stable and acute", () => {
    expect(inv({ stenosis: "50-69", ...ctp("none") })).toMatch(/negative for ischemia \(I-\)\. Consider further evaluation if symptoms persist/);
    expect(inv({ ...acute, stenosis: "50-69", ...ctp("fixed") })).toMatch(/^Consider admission.*negative for ischemia \(I-\)\.$/);
  });
  it("limits reassurance to atherosclerosis when modifier E is set", () => {
    const zero = { stenosis: "0", plaqueVisual: "none", exception: true } as const;
    expect(inv(zero)).toMatch(/for atherosclerotic disease/);
    expect(treat(zero)).toMatch(/^Reassurance applies to atherosclerotic disease only/);
    expect(scoreCadrads(input(zero))!.notes.join()).not.toMatch(/narrowing/);
    expect(inv({ ...acute, ...zero })).toMatch(/ACS caused by atherosclerosis/);
  });
  it("warns in the report when ischemia is found without obstructive stenosis", () => {
    const notes = (o: Partial<CadradsInput>) => scoreCadrads(input(o))!.notes.join();
    expect(notes({ ischemiaTest: "ctffr", ctffr: 0.72 })).toMatch(/no stenosis of 50% or more was found/);
    expect(notes({ ischemiaTest: "ctffr", ctffr: 0.9 })).toBe("");
  });
  it("gives one statement on admission in acute CAD-RADS 1 with high-risk plaque", () => {
    const text = inv({ ...acute, stenosis: "1-24", hrp: HRP2 });
    expect(text).toMatch(/^The stenosis alone needs no further evaluation for ACS, but admission or observation can be considered/);
    expect(text).not.toMatch(/^No further/);
  });
});

describe("incomplete input", () => {
  it.each<[string, Partial<CadradsInput>]>([
    ["nothing entered", EMPTY_CADRADS_INPUT],
    ["stenosis not selected", { stenosis: "" }],
    ["readability not selected", { nonDiagnosticSegment: "" }],
    ["left main not answered at 50-69%", { stenosis: "50-69", leftMain: "" }],
    ["three vessels not answered at 70-99%", { stenosis: "70-99", threeVessel: "" }],
    ["plaque not selected", { plaqueVisual: "" }],
    ["0% with plaque that cannot be assessed", { stenosis: "0", plaqueVisual: "unreliable" }],
    ["CT-FFR without a value", { ischemiaTest: "ctffr" }],
    ["CT-FFR above 1", { ischemiaTest: "ctffr", ctffr: 75 }],
    ["CTP without a result", { ischemiaTest: "ctp" }],
  ])("returns null: %s", (_, o) => expect(scoreCadrads(input(o))).toBeNull());

  it("gives the code without management until the presentation is selected", () => {
    const r = scoreCadrads(input({ presentation: "" }))!;
    expect(r.code).toBe("CAD-RADS 2/P2");
    expect(r.management).toBeNull();
  });
});

it("keeps its invariants over 10,000 random inputs", () => {
  let seed = 20261226;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];
  const flag = () => rnd() < 0.5;
  const yn: YesNo[] = ["", "no", "yes"];
  let scored = 0;
  for (let i = 0; i < 10000; i++) {
    const x: CadradsInput = {
      presentation: pick<Presentation>(["", "stable", "acute"]),
      stenosis: pick<Stenosis>(["", "0", "1-24", "25-49", "50-69", "70-99", "100", "unreadable"]),
      nonDiagnosticSegment: pick(yn), leftMain: pick(yn), threeVessel: pick(yn), over90: flag(),
      plaqueVisual: pick<PlaqueVisual>(["", "none", "P1", "P2", "P3", "P4", "unreliable"]),
      cac: pick([null, 0, 50, 250, 700, 2000]), sis: pick([null, 0, 2, 4, 6, 12]),
      hrp: { positiveRemodeling: flag(), lowAttenuation: flag(), spottyCalcification: flag(), napkinRing: flag() },
      ischemiaTest: pick<IschemiaTest>(["", "ctffr", "ctp", "nondiagnostic"]), ctffr: pick([null, 0.6, 0.78, 0.9]),
      ctp: pick<CtpResult>(["", "none", "fixed", "reversible", "peri_infarct", "borderline"]),
      ischemiaMismatch: pick<IschemiaMismatch>(["", "false_positive", "indeterminate"]),
      stent: flag(), graft: flag(), exception: flag(),
    };
    const r = scoreCadrads(x);
    if (!r) continue;
    scored++;
    expect(r.code).toMatch(/^CAD-RADS (0|((1|2|3|4A|4B|5|N)(\/P[1-4])?))(\/N)?(\/HRP)?(\/I(\+\/-|\+|-))?(\/S)?(\/G)?(\/E)?$/);
    expect(r.management === null).toBe(x.presentation === "");
    if (r.category === "0") expect(r.plaque).toBeNull();
    if (x.stenosis === "100") expect(r.category).toBe("5");
    if (x.leftMain === "yes" && (x.stenosis === "50-69" || x.stenosis === "70-99")) expect(r.category).toBe("4B");
    // A number below CAD-RADS 3 is never given when a segment could not be read.
    if (x.nonDiagnosticSegment === "yes") expect(["0", "1", "2"]).not.toContain(r.category);
  }
  expect(scored).toBeGreaterThan(1000);
});

it("gives the code of the worked example in the guide post", () => {
  const result = scoreCadrads({
    ...EMPTY_CADRADS_INPUT,
    presentation: "stable",
    stenosis: "50-69",
    nonDiagnosticSegment: "no",
    leftMain: "no",
    plaqueVisual: "P2",
    cac: 210,
    hrp: { ...EMPTY_CADRADS_INPUT.hrp, positiveRemodeling: true, spottyCalcification: true },
    ischemiaTest: "ctffr",
    ctffr: 0.73,
  });
  expect(result?.code).toBe("CAD-RADS 3/P2/HRP/I+");
});
