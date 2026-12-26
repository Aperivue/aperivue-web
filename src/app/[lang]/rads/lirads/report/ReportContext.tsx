"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  type LiradsReportState,
  type LiradsReportAction,
  type LiradsObservation,
  type ScoredLiradsObservation,
} from "./types";
import { nextNumber, useRadsForm, type RadsSettings } from "@/components/rads/workspace/useRadsForm";
import {
  scoreLirads,
  describeLiradsFeatures,
  LIRADS_SEGMENTS,
  type LiradsInput,
} from "@/lib/rads/lirads";
import { maxSize } from "@/lib/rads/measure";

// ── Helpers ───────────────────────────────────────────────────────────────

function emptyLrm() {
  return {
    peripheralWashout: false,
    delayedCentralEnhancement: false,
    targetoidRestriction: false,
    targetoidAppearance: false,
    infiltrative: false,
    markedDiffusionRestriction: false,
    necrosisOrSevereIschemia: false,
  };
}

function emptyAncillaryMalignancy() {
  return {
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
  };
}

function emptyAncillaryBenign() {
  return {
    sizeStabilityTwoYears: false,
    sizeReduction: false,
    parallelsBloodPool: false,
    hbpIsoOrHyperintensity: false,
    undistortedVessels: false,
    ironInMass: false,
    markedT2Hyperintensity: false,
  };
}

function createObservation(id: string): LiradsObservation {
  return {
    id,
    label: `Observation ${id}`,
    segment: "",
    sizeMm: "",
    diagnosticQuality: "adequate",
    aphe: "",
    washout: "",
    enhancingCapsule: false,
    thresholdGrowth: false,
    tumorInVein: false,
    benignity: "",
    lrm: emptyLrm(),
    ancillaryMalignancy: emptyAncillaryMalignancy(),
    ancillaryBenign: emptyAncillaryBenign(),
  };
}

export function parseMm(val: string): number | null {
  return maxSize(val, "mm");
}

// ── Initial state ─────────────────────────────────────────────────────────

const createBlank = (): LiradsReportState => ({
  modality: "mri",
  contrastAgent: "eca",
  clinicalInfo: {
    applicableContext: "",
    indication: "",
    customIndication: "",
    comparison: "",
  },
  observations: [createObservation("1")],
  activeObservationId: "1",
  otherFindings: "",
  impressionOverride: null,
});

const SETTINGS: RadsSettings<LiradsReportState> = { modality: ["ct", "mri"] as const, contrastAgent: ["eca", "hba"] as const };

// ── Reducer ───────────────────────────────────────────────────────────────

function reducer(state: LiradsReportState, action: LiradsReportAction): LiradsReportState {
  switch (action.type) {
    case "SET_CLINICAL_INFO":
      return { ...state, clinicalInfo: { ...state.clinicalInfo, ...action.payload } };

    case "ADD_OBSERVATION": {
      const o = createObservation(nextNumber(state.observations));
      return { ...state, observations: [...state.observations, o], activeObservationId: o.id };
    }

    case "DUPLICATE_OBSERVATION": {
      const source = state.observations.find((x) => x.id === action.id);
      if (!source) return state;
      const { id, label } = createObservation(nextNumber(state.observations));
      const copy = { ...source, id, label, segment: "", sizeMm: "" } satisfies LiradsObservation;
      return { ...state, observations: [...state.observations, copy], activeObservationId: id };
    }

    case "REMOVE_OBSERVATION": {
      const next = state.observations.filter((o) => o.id !== action.id);
      if (next.length === 0) {
        const fresh = createObservation("1");
        return { ...state, observations: [fresh], activeObservationId: fresh.id };
      }
      const activeId = state.activeObservationId === action.id ? next[0].id : state.activeObservationId;
      return { ...state, observations: next, activeObservationId: activeId };
    }

    case "SET_ACTIVE_OBSERVATION":
      return { ...state, activeObservationId: action.id };

    case "UPDATE_OBSERVATION":
      return {
        ...state,
        observations: state.observations.map((o) =>
          o.id === action.id ? { ...o, ...action.payload } : o,
        ),
      };

    case "SET_OTHER_FINDINGS":
      return { ...state, otherFindings: action.value };

    case "SET_IMPRESSION_OVERRIDE":
      return { ...state, impressionOverride: action.value };

    default:
      return state;
  }
}

// ── Build engine input from an observation + study-level settings ──────────

export function buildLiradsInput(
  observation: LiradsObservation,
  { modality, contrastAgent }: Pick<LiradsReportState, "modality" | "contrastAgent">,
): LiradsInput {
  return {
    modality,
    contrastAgent,
    diagnosticQuality: observation.diagnosticQuality,
    tumorInVein: observation.tumorInVein,
    benignity: observation.benignity,
    aphe: observation.aphe,
    sizeMm: parseMm(observation.sizeMm),
    washout: observation.washout,
    enhancingCapsule: observation.enhancingCapsule,
    thresholdGrowth: observation.thresholdGrowth,
    lrm: observation.lrm,
    ancillaryMalignancy: observation.ancillaryMalignancy,
    ancillaryBenign: observation.ancillaryBenign,
  };
}

export function scoreObservation(
  observation: LiradsObservation,
  state: LiradsReportState,
): ScoredLiradsObservation {
  const input = buildLiradsInput(observation, state);
  // The categories are defined for patients at high risk of HCC only.
  const result = state.clinicalInfo.applicableContext === "not_applicable" ? null : scoreLirads(input);
  return {
    observation,
    sizeMmNum: input.sizeMm,
    input,
    result,
    featureDescription: describeLiradsFeatures(input),
  };
}

// ── Context ───────────────────────────────────────────────────────────────

interface LiradsReportContextValue {
  state: LiradsReportState;
  dispatch: (action: LiradsReportAction) => void;
  form: ReturnType<typeof useRadsForm<LiradsReportState, LiradsReportAction>>;
  activeObservation: LiradsObservation;
  scoredObservations: ScoredLiradsObservation[];
  activeScored: ScoredLiradsObservation;
}

const LiradsReportContext = createContext<LiradsReportContextValue | null>(null);

export function LiradsReportProvider({ children }: { children: ReactNode }) {
  const form = useRadsForm("lirads", reducer, createBlank, SETTINGS);
  const { state, dispatch } = form;

  const activeObservation =
    state.observations.find((o) => o.id === state.activeObservationId) ?? state.observations[0];

  const scoredObservations = useMemo(
    () => state.observations.map((o) => scoreObservation(o, state)),
    [state],
  );

  const activeScored =
    scoredObservations.find((s) => s.observation.id === state.activeObservationId) ?? scoredObservations[0];

  return (
    <LiradsReportContext value={{ state, dispatch, form, activeObservation, scoredObservations, activeScored }}>
      {children}
    </LiradsReportContext>
  );
}

export function useLiradsReport() {
  const ctx = useContext(LiradsReportContext);
  if (!ctx) throw new Error("useLiradsReport must be used within LiradsReportProvider");
  return ctx;
}

export function liradsSegmentLabel(seg: string): string {
  return LIRADS_SEGMENTS.find((s) => s.value === seg)?.label ?? "";
}
