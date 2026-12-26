"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  type LungReportState,
  type LungReportAction,
  type LungReportNodule,
  type ScoredLungNodule,
} from "./types";
import { nextNumber, useRadsForm, type RadsSettings } from "@/components/rads/workspace/useRadsForm";
import {
  scoreLungRads,
  describeLungRadsFeatures,
  meanDiameterMm,
  crossedThreshold,
  sizeConflict,
  LUNG_NODULE_LOCATIONS,
  NO_SUSPICIOUS_FEATURES,
  type LungRadsInput,
} from "@/lib/rads/lungrads";
import { shownNodule } from "../sections/noduleRows";

// ── Helpers ───────────────────────────────────────────────────────────────

function createLungNodule(id: string): LungReportNodule {
  return {
    id,
    label: `Nodule ${id}`,
    location: "",
    noduleType: "",
    scanType: "baseline",
    sizeMm: "",
    priorSizeMm: "",
    solidComponentMm: "",
    priorSolidMm: "",
    solidGrew: "",
    priorCategory: "",
    suspicious: { ...NO_SUSPICIOUS_FEATURES },
  };
}

/** Mean of the axes typed in the field, in whole millimetres. */
export function parseMm(val: string): number | null {
  return meanDiameterMm(val);
}

// ── Initial state ─────────────────────────────────────────────────────────

const createBlank = (): LungReportState => ({
  clinicalInfo: {
    indication: "",
    customIndication: "",
    comparison: "",
    packYears: "",
    smokingStatus: "",
  },
  specialCategory: "",
  nodules: [createLungNodule("1")],
  activeNoduleId: "1",
  mediastinum: {
    lymphNodeStatus: "",
    lymphNodes: "",
    other: "",
  },
  otherFindings: "",
  significantFinding: false,
  impressionOverride: null,
});

const SETTINGS: RadsSettings<LungReportState> = {};

// ── Reducer ───────────────────────────────────────────────────────────────

function reducer(state: LungReportState, action: LungReportAction): LungReportState {
  switch (action.type) {
    case "SET_CLINICAL_INFO":
      return { ...state, clinicalInfo: { ...state.clinicalInfo, ...action.payload } };

    case "SET_SPECIAL_CATEGORY":
      return { ...state, specialCategory: action.value };

    case "ADD_NODULE": {
      const n = createLungNodule(nextNumber(state.nodules));
      return { ...state, nodules: [...state.nodules, n], activeNoduleId: n.id };
    }

    case "DUPLICATE_NODULE": {
      const source = state.nodules.find((x) => x.id === action.id);
      if (!source) return state;
      const { id, label } = createLungNodule(nextNumber(state.nodules));
      const copy = { ...source, id, label, location: "", sizeMm: "", priorSizeMm: "", solidComponentMm: "", priorSolidMm: "", solidGrew: "" } satisfies LungReportNodule;
      return { ...state, nodules: [...state.nodules, copy], activeNoduleId: id };
    }

    case "REMOVE_NODULE": {
      const next = state.nodules.filter((n) => n.id !== action.id);
      if (next.length === 0) {
        const fresh = createLungNodule("1");
        return { ...state, nodules: [fresh], activeNoduleId: fresh.id };
      }
      const activeId = state.activeNoduleId === action.id ? next[0].id : state.activeNoduleId;
      return { ...state, nodules: next, activeNoduleId: activeId };
    }

    case "SET_ACTIVE_NODULE":
      return { ...state, activeNoduleId: action.id };

    case "UPDATE_NODULE":
      return {
        ...state,
        nodules: state.nodules.map((n) =>
          n.id === action.id ? shownNodule({ ...n, ...action.payload }, createLungNodule(n.id)) : n,
        ),
      };

    case "SET_MEDIASTINUM":
      return { ...state, mediastinum: { ...state.mediastinum, ...action.payload } };

    case "SET_OTHER_FINDINGS":
      return { ...state, otherFindings: action.value };

    case "SET_SIGNIFICANT_FINDING":
      return { ...state, significantFinding: action.value };

    case "SET_IMPRESSION_OVERRIDE":
      return { ...state, impressionOverride: action.value };

    default:
      return state;
  }
}

// ── Score a single nodule ─────────────────────────────────────────────────

export function scoreNodule(nodule: LungReportNodule, state: LungReportState): ScoredLungNodule {
  const sizeMmNum = parseMm(nodule.sizeMm);
  const solidComponentMmNum = parseMm(nodule.solidComponentMm);

  const sizes = {
    noduleType: nodule.noduleType,
    scanType: nodule.scanType,
    sizeMm: sizeMmNum,
    priorSizeMm: parseMm(nodule.priorSizeMm),
    solidComponentMm: solidComponentMmNum,
    priorSolidMm: parseMm(nodule.priorSolidMm),
    solidGrew: nodule.solidGrew,
  };

  // If special category is set (Cat 0 or 1), nodule scoring doesn't apply
  if (state.specialCategory) {
    return {
      nodule,
      sizeMmNum,
      solidComponentMmNum,
      crossedThreshold: false,
      result: null,
      featureDescription: "",
    };
  }

  const input: LungRadsInput = {
    specialCategory: "",
    noduleType: nodule.noduleType,
    scanType: nodule.scanType,
    sizeMm: sizeMmNum,
    solidComponentMm: solidComponentMmNum,
    priorCategory: nodule.priorCategory,
    priorSizeMm: sizes.priorSizeMm,
    priorSolidMm: sizes.priorSolidMm,
    solidGrew: nodule.solidGrew,
    suspicious: nodule.suspicious,
    significantFinding: state.significantFinding,
  };

  return {
    nodule,
    sizeMmNum,
    solidComponentMmNum,
    crossedThreshold: crossedThreshold(input) !== null,
    result: sizeConflict(sizes) ? null : scoreLungRads(input),
    featureDescription: describeLungRadsFeatures(input),
  };
}

// ── Context ───────────────────────────────────────────────────────────────

interface LungReportContextValue {
  state: LungReportState;
  dispatch: (action: LungReportAction) => void;
  form: ReturnType<typeof useRadsForm<LungReportState, LungReportAction>>;
  activeNodule: LungReportNodule;
  scoredNodules: ScoredLungNodule[];
  activeScored: ScoredLungNodule;
}

const LungReportContext = createContext<LungReportContextValue | null>(null);

export function LungReportProvider({ children }: { children: ReactNode }) {
  const form = useRadsForm("lungrads", reducer, createBlank, SETTINGS);
  const { state, dispatch } = form;

  const activeNodule = state.nodules.find((n) => n.id === state.activeNoduleId) ?? state.nodules[0];

  const scoredNodules = useMemo(
    () => state.nodules.map((n) => scoreNodule(n, state)),
    [state],
  );

  const activeScored = scoredNodules.find((s) => s.nodule.id === state.activeNoduleId) ?? scoredNodules[0];

  return (
    <LungReportContext value={{ state, dispatch, form, activeNodule, scoredNodules, activeScored }}>
      {children}
    </LungReportContext>
  );
}

export function useLungReport() {
  const ctx = useContext(LungReportContext);
  if (!ctx) throw new Error("useLungReport must be used within LungReportProvider");
  return ctx;
}

export function lungLocationLabel(loc: string): string {
  return LUNG_NODULE_LOCATIONS.find((l) => l.value === loc)?.label ?? "";
}
