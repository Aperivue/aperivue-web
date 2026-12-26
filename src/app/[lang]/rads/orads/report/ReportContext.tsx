"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  type OradsReportState,
  type OradsReportAction,
  type OradsLesion,
  type ScoredOradsLesion,
} from "./types";
import { nextNumber, useRadsForm, type RadsSettings } from "@/components/rads/workspace/useRadsForm";
import {
  scoreOradsUs,
  scoreOradsMri,
  pendingOradsUs,
  pendingOradsMri,
  describeOradsUsFeatures,
  describeOradsMriFeatures,
  type OradsUsInput,
  type OradsMriInput,
  type ColorScore,
  type Menopausal,
} from "@/lib/rads/orads";
import { maxSize } from "@/lib/rads/measure";
import { shownMri, shownUs } from "../sections/lesionRows";

function createLesion(id: string): OradsLesion {
  return {
    id,
    label: `Lesion ${id}`,
    laterality: "",
    sizeCm: "",
    us: {
      lesionType: "",
      physiologicType: "",
      innerWall: "",
      cystContent: "",
      solidComponent: "",
      papillaryProjections: "",
      outerContour: "",
      shadowing: "",
      colorScore: "",
      classicBenignType: "",
      ascitesNodules: false,
    },
    mri: {
      lesionType: "",
      locularity: "",
      fluid: "",
      wallEnhancement: "",
      tubeFluid: "",
      tubeWall: "",
      cystWall: "",
      fatEnhancingSolid: "",
      darkT2Dwi: false,
      tic: "",
      nonDce: "",
      peritonealImplants: false,
    },
  };
}

export function parseCm(val: string): number | null {
  return maxSize(val, "cm");
}

function parseCount(val: string): number | null {
  return /^\d+$/.test(val.trim()) ? Number(val) : null;
}

function parseColorScore(val: string): ColorScore {
  const n = parseInt(val, 10);
  return n === 1 || n === 2 || n === 3 || n === 4 ? (n as ColorScore) : null;
}

const createBlank = (): OradsReportState => ({
  system: "us",
  clinicalInfo: { indication: "", customIndication: "", comparison: "", menopausal: "" },
  lesions: [createLesion("1")],
  activeLesionId: "1",
  otherFindings: "",
  impressionOverride: null,
});

const SETTINGS: RadsSettings<OradsReportState> = { system: ["us", "mri"] as const };

function reducer(state: OradsReportState, action: OradsReportAction): OradsReportState {
  switch (action.type) {
    case "SET_CLINICAL_INFO":
      return { ...state, clinicalInfo: { ...state.clinicalInfo, ...action.payload } };
    case "ADD_LESION": {
      const l = createLesion(nextNumber(state.lesions));
      return { ...state, lesions: [...state.lesions, l], activeLesionId: l.id };
    }

    case "DUPLICATE_LESION": {
      const source = state.lesions.find((x) => x.id === action.id);
      if (!source) return state;
      const { id, label } = createLesion(nextNumber(state.lesions));
      const copy = { ...source, id, label, laterality: "", sizeCm: "" } satisfies OradsLesion;
      return { ...state, lesions: [...state.lesions, copy], activeLesionId: id };
    }

    case "REMOVE_LESION": {
      const next = state.lesions.filter((l) => l.id !== action.id);
      if (next.length === 0) {
        const fresh = createLesion("1");
        return { ...state, lesions: [fresh], activeLesionId: fresh.id };
      }
      const activeId = state.activeLesionId === action.id ? next[0].id : state.activeLesionId;
      return { ...state, lesions: next, activeLesionId: activeId };
    }
    case "SET_ACTIVE_LESION":
      return { ...state, activeLesionId: action.id };
    case "UPDATE_LESION":
      return {
        ...state,
        lesions: state.lesions.map((l) => (l.id === action.id ? { ...l, ...action.payload } : l)),
      };
    case "UPDATE_US":
      return {
        ...state,
        lesions: state.lesions.map((l) =>
          l.id === action.id ? { ...l, us: shownUs({ ...l.us, ...action.payload }, createLesion(l.id).us) } : l,
        ),
      };
    case "UPDATE_MRI":
      return {
        ...state,
        lesions: state.lesions.map((l) =>
          l.id === action.id ? { ...l, mri: shownMri({ ...l.mri, ...action.payload }, createLesion(l.id).mri) } : l,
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

export function buildUsInput(lesion: OradsLesion, menopausal: Menopausal): OradsUsInput {
  return {
    lesionType: lesion.us.lesionType,
    menopausal,
    sizeCm: parseCm(lesion.sizeCm),
    physiologicType: lesion.us.physiologicType,
    innerWall: lesion.us.innerWall,
    cystContent: lesion.us.cystContent,
    solidComponent: lesion.us.solidComponent,
    papillaryProjections: parseCount(lesion.us.papillaryProjections),
    outerContour: lesion.us.outerContour,
    shadowing: lesion.us.shadowing,
    colorScore: parseColorScore(lesion.us.colorScore),
    classicBenignType: lesion.us.classicBenignType,
    ascitesNodules: lesion.us.ascitesNodules,
  };
}

export function buildMriInput(lesion: OradsLesion, menopausal: Menopausal): OradsMriInput {
  return {
    lesionType: lesion.mri.lesionType,
    menopausal,
    sizeCm: parseCm(lesion.sizeCm),
    locularity: lesion.mri.locularity,
    fluid: lesion.mri.fluid,
    wallEnhancement: lesion.mri.wallEnhancement,
    tubeFluid: lesion.mri.tubeFluid,
    tubeWall: lesion.mri.tubeWall,
    cystWall: lesion.mri.cystWall,
    fatEnhancingSolid: lesion.mri.fatEnhancingSolid,
    darkT2Dwi: lesion.mri.darkT2Dwi,
    tic: lesion.mri.tic,
    nonDce: lesion.mri.nonDce,
    peritonealImplants: lesion.mri.peritonealImplants,
  };
}

function scoreLesion(lesion: OradsLesion, state: OradsReportState): ScoredOradsLesion {
  if (state.system === "us") {
    const input = buildUsInput(lesion, state.clinicalInfo.menopausal);
    return {
      lesion,
      sizeCmNum: parseCm(lesion.sizeCm),
      result: scoreOradsUs(input),
      pending: pendingOradsUs(input),
      featureDescription: describeOradsUsFeatures(input),
    };
  }
  const input = buildMriInput(lesion, state.clinicalInfo.menopausal);
  return {
    lesion,
    sizeCmNum: parseCm(lesion.sizeCm),
    result: scoreOradsMri(input),
    pending: pendingOradsMri(input),
    featureDescription: describeOradsMriFeatures(input),
  };
}

interface OradsReportContextValue {
  state: OradsReportState;
  dispatch: (action: OradsReportAction) => void;
  form: ReturnType<typeof useRadsForm<OradsReportState, OradsReportAction>>;
  activeLesion: OradsLesion;
  scoredLesions: ScoredOradsLesion[];
  activeScored: ScoredOradsLesion;
}

const OradsReportContext = createContext<OradsReportContextValue | null>(null);

export function OradsReportProvider({ children }: { children: ReactNode }) {
  const form = useRadsForm("orads", reducer, createBlank, SETTINGS);
  const { state, dispatch } = form;

  const activeLesion = state.lesions.find((l) => l.id === state.activeLesionId) ?? state.lesions[0];

  const scoredLesions = useMemo(
    () => state.lesions.map((l) => scoreLesion(l, state)),
    [state],
  );

  const activeScored =
    scoredLesions.find((s) => s.lesion.id === state.activeLesionId) ?? scoredLesions[0];

  return (
    <OradsReportContext value={{ state, dispatch, form, activeLesion, scoredLesions, activeScored }}>
      {children}
    </OradsReportContext>
  );
}

export function useOradsReport() {
  const ctx = useContext(OradsReportContext);
  if (!ctx) throw new Error("useOradsReport must be used within OradsReportProvider");
  return ctx;
}
