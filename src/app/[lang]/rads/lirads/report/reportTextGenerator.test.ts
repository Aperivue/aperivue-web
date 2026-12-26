import { describe, it, expect } from "vitest";
import { generateLiradsReportText, generateAutoImpression } from "./reportTextGenerator";
import { scoreObservation } from "./ReportContext";
import type { LiradsObservation, LiradsReportState, ScoredLiradsObservation } from "./types";

function emptyObservation(overrides: Partial<LiradsObservation> = {}): LiradsObservation {
  return {
    id: "1",
    label: "Observation 1",
    segment: "VIII",
    sizeMm: "40",
    diagnosticQuality: "adequate",
    aphe: "nonrim",
    washout: "pvp",
    enhancingCapsule: false,
    thresholdGrowth: false,
    tumorInVein: false,
    benignity: "",
    lrm: {
      peripheralWashout: false,
      delayedCentralEnhancement: false,
      targetoidRestriction: false,
      targetoidAppearance: false,
      infiltrative: false,
      markedDiffusionRestriction: false,
      necrosisOrSevereIschemia: false,
    },
    ancillaryMalignancy: {
      restrictedDiffusion: false,
      mildModerateT2Hyperintensity: false,
      coronaEnhancement: false,
      fatSparingInSolidMass: false,
      ironSparingInSolidMass: false,
      bloodProducts: false,
      hbpHypointensity: false,
      subthresholdGrowth: false,
      tpHypointensity: false,
      usVisibility: false,
      nonenhancingCapsule: false,
      noduleInNodule: false,
      mosaicArchitecture: false,
      fatInMass: false,
    },
    ancillaryBenign: {
      sizeStabilityTwoYears: false,
      sizeReduction: false,
      parallelsBloodPool: false,
      hbpIsoOrHyperintensity: false,
      undistortedVessels: false,
      ironInMass: false,
      markedT2Hyperintensity: false,
    },
    ...overrides,
  };
}

function makeState(overrides: Partial<LiradsReportState> = {}): LiradsReportState {
  return {
    modality: "mri",
    contrastAgent: "eca",
    clinicalInfo: { applicableContext: "cirrhosis", indication: "hcc_surveillance", customIndication: "", comparison: "" },
    observations: [emptyObservation()],
    activeObservationId: "1",
    otherFindings: "",
    impressionOverride: null,
    ...overrides,
  };
}

function scoreAll(state: LiradsReportState): ScoredLiradsObservation[] {
  return state.observations.map((o) => {
    return scoreObservation(o, state);
  });
}

describe("LI-RADS report text — required lines", () => {
  it("includes technique, context, observation, category, rationale, and management", () => {
    const state = makeState();
    const text = generateLiradsReportText(state, scoreAll(state));

    // modality + contrast agent
    expect(text).toContain("TECHNIQUE:");
    expect(text).toContain("MRI");
    expect(text).toContain("Extracellular agent");
    // applicable clinical context assumed
    expect(text).toMatch(/applicable clinical context assumed/i);
    // observation label/segment/size
    expect(text).toContain("Observation 1");
    expect(text).toContain("Segment VIII");
    expect(text).toContain("40 mm");
    // category + rationale + management
    expect(text).toContain("LI-RADS category: LR-5");
    expect(text).toContain("Rationale:");
    expect(text).toContain("Recommendation:");
  });

  it("emits a not-applicable warning when the context is not LI-RADS high-risk", () => {
    const state = makeState({
      clinicalInfo: { applicableContext: "not_applicable", indication: "", customIndication: "", comparison: "" },
    });
    const text = generateLiradsReportText(state, scoreAll(state));
    expect(text).toMatch(/does not apply/i);
    expect(generateAutoImpression(state, scoreAll(state))).toMatch(/does not apply/i);
    expect(scoreObservation(state.observations[0], state).result).toBeNull();
    expect(text + generateAutoImpression(state, scoreAll(state))).not.toMatch(/LR-\d|Biopsy|Incomplete input/);
  });

  it("explains LR-NC when an observation is nondiagnostic", () => {
    const state = makeState({
      observations: [emptyObservation({ diagnosticQuality: "nondiagnostic" })],
      activeObservationId: "1",
    });
    const text = generateLiradsReportText(state, scoreAll(state));
    expect(text).toMatch(/nondiagnostic/i);
    expect(text).toContain("LR-NC");
    expect(text).toMatch(/omission or degradation/i);
  });

  it("leaves out a segment that was not selected", () => {
    const state = makeState({ observations: [emptyObservation({ segment: "" })] });
    const text = generateLiradsReportText(state, scoreAll(state));
    expect(text).toContain("Observation 1 (40 mm)");
    expect(text).not.toMatch(/not specified/i);
  });

  it("says nothing about a prior exam that was not entered", () => {
    const state = makeState();
    expect(generateLiradsReportText(state, scoreAll(state))).not.toContain("COMPARISON");
  });

  it("does not call transitional phase hypointensity washout with HBA", () => {
    const state = makeState({ contrastAgent: "hba", observations: [emptyObservation({ washout: "delayed" })] });
    expect(generateLiradsReportText(state, scoreAll(state))).toContain("transitional phase hypointensity (not washout");
  });

  it("leaves out features the modality cannot show, and lists uncategorized observations", () => {
    const o = emptyObservation();
    const ancillaryMalignancy = { ...o.ancillaryMalignancy, restrictedDiffusion: true };
    const state = makeState({
      modality: "ct",
      observations: [{ ...o, ancillaryMalignancy }, emptyObservation({ id: "2", label: "Observation 2", washout: "" })],
    });
    const text = generateLiradsReportText(state, scoreAll(state));
    expect(text).not.toContain("restricted diffusion");
    expect(text).toMatch(/Observation 2 .*Category not assigned/);
  });
});
