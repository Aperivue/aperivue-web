import { describe, it, expect } from "vitest";
import { generatePiradsReportText, generateAutoImpression } from "./reportTextGenerator";
import { buildPiradsInput, parseMm, reducer } from "./ReportContext";
import { scorePirads } from "@/lib/rads/pirads";
import type { PiradsLesion, PiradsReportState, ScoredPiradsLesion } from "./types";

function lesion(overrides: Partial<PiradsLesion> = {}): PiradsLesion {
  return {
    id: "1",
    label: "Lesion 1",
    side: "right",
    level: "base",
    zone: "pz",
    sizeMm: "12",
    epe: false,
    t2w: "",
    dwi: "4",
    dce: "",
    ...overrides,
  };
}

function makeState(overrides: Partial<PiradsReportState> = {}): PiradsReportState {
  return {
    protocol: "mp",
    clinicalInfo: { indication: "elevated_psa", customIndication: "", comparison: "", psa: "8", prostateVolumeMl: "40" },
    lesions: [lesion()],
    activeLesionId: "1",
    otherFindings: "",
    impressionOverride: null,
    ...overrides,
  };
}

function scoreAll(state: PiradsReportState): ScoredPiradsLesion[] {
  return state.lesions.map((l) => {
    const input = buildPiradsInput(l, state.protocol);
    return { lesion: l, sizeMmNum: parseMm(l.sizeMm), input, result: scorePirads(input), featureDescription: "" };
  });
}

describe("PI-RADS report text — required lines", () => {
  it("includes technique, clinical, lesion, category, rationale, management", () => {
    const state = makeState();
    const text = generatePiradsReportText(state, scoreAll(state));
    expect(text).toContain("TECHNIQUE:");
    expect(text).toMatch(/multiparametric/i);
    expect(text).toContain("PSA 8 ng/mL");
    expect(text).toMatch(/PSA density 0\.20/);
    expect(text).toContain("Lesion 1");
    expect(text).toContain("PI-RADS 4");
    expect(text).toContain("Rationale:");
    expect(text).toContain("Clinical note:");
  });

  it("flags incomplete lesions", () => {
    const state = makeState({ lesions: [lesion({ zone: "", dwi: "" })], activeLesionId: "1" });
    const text = generatePiradsReportText(state, scoreAll(state));
    expect(text).toMatch(/incomplete input/i);
  });

  it("tags the highest-scoring lesion as the index lesion", () => {
    const state = makeState({
      lesions: [lesion({ id: "1", dwi: "2" }), lesion({ id: "2", label: "Lesion 2", dwi: "5" })],
      activeLesionId: "1",
    });
    const impression = generateAutoImpression(state, scoreAll(state));
    expect(impression).toMatch(/Lesion 2.*index lesion/);
  });

  it("breaks an equal-PI-RADS tie by extraprostatic extension", () => {
    const state = makeState({
      lesions: [
        lesion({ id: "1", label: "Lesion 1", dwi: "4" }),
        lesion({ id: "2", label: "Lesion 2", dwi: "4", epe: true }),
      ],
      activeLesionId: "1",
    });
    const impression = generateAutoImpression(state, scoreAll(state));
    expect(impression).toMatch(/Lesion 2.*index lesion/);
  });

  it("does not tag an index lesion when all findings are PI-RADS <3", () => {
    const state = makeState({
      lesions: [lesion({ id: "1", dwi: "2" }), lesion({ id: "2", label: "Lesion 2", dwi: "1" })],
      activeLesionId: "1",
    });
    const impression = generateAutoImpression(state, scoreAll(state));
    expect(impression).not.toMatch(/index lesion/);
  });

  it("leaves out a side or level that was not selected", () => {
    const text = (o: Partial<PiradsLesion>) => {
      const state = makeState({ lesions: [lesion(o)] });
      return generatePiradsReportText(state, scoreAll(state));
    };
    expect(text({ side: "", level: "" })).toContain("Lesion 1 (peripheral zone, 12 mm)");
    expect(text({ level: "" })).toContain("Lesion 1 (Right, peripheral zone, 12 mm)");
    expect(text({ side: "" })).toContain("Lesion 1 (Base, peripheral zone, 12 mm)");
    expect(text({ side: "", level: "" })).not.toMatch(/not specified/i);
  });

  it("takes the technique from the protocol, whether or not DCE was needed", () => {
    for (const dwi of ["3", "4"]) {
      const bp = makeState({ protocol: "bp", lesions: [lesion({ dwi })] });
      expect(generatePiradsReportText(bp, scoreAll(bp))).toContain("TECHNIQUE: Biparametric MRI");
      expect(generatePiradsReportText(bp, scoreAll(bp))).not.toContain("COMPARISON");
    }
  });

  it("does not claim DCE when it is unavailable, and lists lesions without a category", () => {
    const state = makeState({ lesions: [lesion({ dwi: "3", dce: "unavailable" }), lesion({ id: "2", label: "Lesion 2", dwi: "" })] });
    const text = generatePiradsReportText(state, scoreAll(state));
    expect(text).toContain("Dynamic contrast-enhanced imaging unavailable or inadequate.");
    expect(text).not.toMatch(/multiparametric/i);
    expect(text).toMatch(/Lesion 2 .*Category not assigned/);
  });

  it("asks for the T2W score again when the zone changes", () => {
    const change = (from: PiradsLesion["zone"], to: PiradsLesion["zone"]) =>
      reducer(makeState({ lesions: [lesion({ zone: from, t2w: "3", dwi: "4" })] }), { type: "UPDATE_LESION", id: "1", payload: { zone: to } }).lesions[0];
    expect(change("pz", "tz")).toMatchObject({ t2w: "", dwi: "4" });
    expect(change("tz", "pz").t2w).toBe("");
    expect(change("", "tz").t2w).toBe("");
    expect(change("", "pz").t2w).toBe("3");
  });

  it("states the missing DWI and never claims that it was read", () => {
    const run = (o: Partial<PiradsLesion>, protocol: PiradsReportState["protocol"] = "mp") => {
      const state = makeState({ protocol, lesions: [lesion({ dwi: "X", ...o })] });
      return generatePiradsReportText(state, scoreAll(state));
    };
    const scored = run({ t2w: "3", dce: "positive" });
    expect(scored).toContain("TECHNIQUE: MRI with T2-weighted and dynamic contrast-enhanced imaging. Diffusion-weighted imaging inadequate or absent.");
    expect(scored).toMatch(/PI-RADS 4\. Assessed without adequate DWI, which is a substantial limitation\./);
    expect(scored).not.toMatch(/multiparametric|biparametric/i);
    for (const text of [run({ t2w: "4", dce: "unavailable", epe: true }), run({ t2w: "4", epe: true }, "bp")]) {
      expect(text).toContain("Diffusion-weighted and dynamic contrast-enhanced imaging inadequate or absent.");
      expect(text).toMatch(/1\. Lesion 1 \(.*\): Extraprostatic extension present\. Category not assigned\. DWI and DCE are both inadequate or absent/);
      expect(text).not.toMatch(/PI-RADS [1-5]\b(?!\.1)|Complete the/);
    }
  });

  it("keeps the missing DWI in the technique while another lesion has no DWI answer yet", () => {
    const text = (dwi: string) => {
      const state = makeState({ lesions: [lesion({ t2w: "4", dwi: "X", dce: "positive" }), lesion({ id: "2", label: "Lesion 2", dwi })] });
      return generatePiradsReportText(state, scoreAll(state));
    };
    expect(text("")).toContain("Diffusion-weighted imaging inadequate or absent.");
    expect(text("")).not.toMatch(/multiparametric/i);
    // A scored DWI on any lesion shows that the series was read.
    expect(text("4")).toMatch(/multiparametric/i);
  });

  it("asks for DCE with DWI X in both zones, and drops the answer when DWI is scored", () => {
    for (const zone of ["pz", "tz"] as const) {
      const state = makeState({ lesions: [lesion({ zone, t2w: "4", dwi: "X", dce: "positive" })] });
      expect(buildPiradsInput(state.lesions[0]).dce).toBe("positive");
      expect(reducer(state, { type: "UPDATE_LESION", id: "1", payload: { dwi: "4" } }).lesions[0].dce).toBe("");
    }
  });
});
