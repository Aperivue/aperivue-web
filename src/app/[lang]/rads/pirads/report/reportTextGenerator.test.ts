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
});
