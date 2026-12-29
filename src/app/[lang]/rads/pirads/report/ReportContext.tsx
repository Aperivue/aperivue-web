"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  type PiradsReportState,
  type PiradsReportAction,
  type PiradsLesion,
  type ScoredPiradsLesion,
} from "./types";
import { nextNumber, useRadsForm, type RadsSettings } from "@/components/rads/workspace/useRadsForm";
import { scorePirads, describePiradsFeatures, type PiradsInput } from "@/lib/rads/pirads";
import { maxSize } from "@/lib/rads/measure";

function createLesion(id: string): PiradsLesion {
  return {
    id,
    label: `Lesion ${id}`,
    side: "",
    level: "",
    zone: "",
    sizeMm: "",
    epe: false,
    t2w: "",
    dwi: "",
    dce: "",
  };
}

export function parseScore(val: string): number | null {
  const n = parseInt(val, 10);
  return isNaN(n) || n < 1 || n > 5 ? null : n;
}

export function parseDwi(val: string): PiradsInput["dwi"] {
  return val === "X" ? "X" : parseScore(val);
}

export function parseMm(val: string): number | null {
  return maxSize(val, "mm");
}

const createBlank = (): PiradsReportState => ({
  protocol: "mp",
  clinicalInfo: { indication: "", customIndication: "", comparison: "", psa: "", prostateVolumeMl: "" },
  lesions: [createLesion("1")],
  activeLesionId: "1",
  otherFindings: "",
  impressionOverride: null,
});

const SETTINGS: RadsSettings<PiradsReportState> = { protocol: ["mp", "bp"] as const };

export function reducer(state: PiradsReportState, action: PiradsReportAction): PiradsReportState {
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
      const copy = { ...source, id, label, side: "", level: "", sizeMm: "" } satisfies PiradsLesion;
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
        lesions: state.lesions.map((l) => {
          if (l.id !== action.id) return l;
          const next = { ...l, ...action.payload };
          // A T2W score has another definition in the transition zone, so it is asked again.
          if ((l.zone === "tz") !== (next.zone === "tz")) next.t2w = "";
          return needsDce(next) ? next : { ...next, dce: "" as const };
        }),
      };
    case "SET_OTHER_FINDINGS":
      return { ...state, otherFindings: action.value };
    case "SET_IMPRESSION_OVERRIDE":
      return { ...state, impressionOverride: action.value };
    default:
      return state;
  }
}

/** DCE changes the category for a DWI score of 3 in the peripheral zone, and is required without adequate DWI. */
export function needsDce(lesion: PiradsLesion): boolean {
  return (lesion.zone === "pz" && lesion.dwi === "3") || (lesion.zone !== "" && lesion.dwi === "X");
}

export function buildPiradsInput(lesion: PiradsLesion, protocol: PiradsReportState["protocol"] = "mp"): PiradsInput {
  return {
    zone: lesion.zone,
    t2w: parseScore(lesion.t2w),
    dwi: parseDwi(lesion.dwi),
    dce: !needsDce(lesion) ? "" : protocol === "bp" ? "unavailable" : lesion.dce,
  };
}

function scoreLesion(lesion: PiradsLesion, protocol: PiradsReportState["protocol"]): ScoredPiradsLesion {
  const input = buildPiradsInput(lesion, protocol);
  return {
    lesion,
    sizeMmNum: parseMm(lesion.sizeMm),
    input,
    result: scorePirads(input),
    featureDescription: describePiradsFeatures(input),
  };
}

interface PiradsReportContextValue {
  state: PiradsReportState;
  dispatch: (action: PiradsReportAction) => void;
  form: ReturnType<typeof useRadsForm<PiradsReportState, PiradsReportAction>>;
  activeLesion: PiradsLesion;
  scoredLesions: ScoredPiradsLesion[];
  activeScored: ScoredPiradsLesion;
}

const PiradsReportContext = createContext<PiradsReportContextValue | null>(null);

export function PiradsReportProvider({ children }: { children: ReactNode }) {
  const form = useRadsForm("pirads", reducer, createBlank, SETTINGS);
  const { state, dispatch } = form;

  const activeLesion = state.lesions.find((l) => l.id === state.activeLesionId) ?? state.lesions[0];

  const scoredLesions = useMemo(() => state.lesions.map((l) => scoreLesion(l, state.protocol)), [state.lesions, state.protocol]);

  const activeScored =
    scoredLesions.find((s) => s.lesion.id === state.activeLesionId) ?? scoredLesions[0];

  return (
    <PiradsReportContext value={{ state, dispatch, form, activeLesion, scoredLesions, activeScored }}>
      {children}
    </PiradsReportContext>
  );
}

export function usePiradsReport() {
  const ctx = useContext(PiradsReportContext);
  if (!ctx) throw new Error("usePiradsReport must be used within PiradsReportProvider");
  return ctx;
}
