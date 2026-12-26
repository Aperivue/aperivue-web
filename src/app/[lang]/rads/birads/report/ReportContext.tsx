"use client";

import {
  createContext,
  useContext,
  type ReactNode,
} from "react";
import type {
  BiRadsReportState,
  BiRadsAction,
  BiRadsLesion,
} from "./types";
import { nextNumber, useRadsForm, type RadsSettings } from "@/components/rads/workspace/useRadsForm";

// ── Helpers ───────────────────────────────────────────────────────────────

function createLesion(id: string): BiRadsLesion {
  return {
    id,
    label: `Finding ${id}`,
    laterality: "",
    position: "",
    depth: "",
    distanceFromNippleCm: "",
    size: { mammo: "", us: "", mri: "" },
    selectedCategory: { mammo: "", us: "", mri: "" },
    findingType: { mammo: "", us: "", mri: "" },
    descriptors: { mammo: {}, us: {}, mri: {} },
    notes: "",
  };
}

// ── Initial state ─────────────────────────────────────────────────────────

const createBlank = (): BiRadsReportState => ({
  modality: "mammo",
  clinicalInfo: { indication: "", customIndication: "", comparison: "" },
  tissue: { mammo: {}, us: {}, mri: {} },
  lesions: [createLesion("1")],
  activeLesionId: "1",
  otherFindings: "",
  impressionOverride: null,
});

const SETTINGS: RadsSettings<BiRadsReportState> = { modality: ["mammo", "us", "mri"] as const };

// ── Reducer ───────────────────────────────────────────────────────────────

function reducer(state: BiRadsReportState, action: BiRadsAction): BiRadsReportState {
  switch (action.type) {
    case "SET_CLINICAL_INFO":
      return { ...state, clinicalInfo: { ...state.clinicalInfo, ...action.payload } };

    case "SET_TISSUE":
      return {
        ...state,
        tissue: {
          ...state.tissue,
          [state.modality]: { ...state.tissue[state.modality], [action.key]: action.value },
        },
      };

    case "ADD_LESION": {
      const n = createLesion(nextNumber(state.lesions));
      return { ...state, lesions: [...state.lesions, n], activeLesionId: n.id };
    }

    // The descriptors are copied; place, size, notes and category belong to one finding.
    case "DUPLICATE_LESION": {
      const source = state.lesions.find((l) => l.id === action.id);
      if (!source) return state;
      const { findingType, descriptors } = source;
      const copy = { ...createLesion(nextNumber(state.lesions)), findingType, descriptors };
      return { ...state, lesions: [...state.lesions, copy], activeLesionId: copy.id };
    }

    case "REMOVE_LESION": {
      const next = state.lesions.filter((l) => l.id !== action.id);
      if (next.length === 0) {
        const fresh = createLesion("1");
        return { ...state, lesions: [fresh], activeLesionId: fresh.id };
      }
      const activeId =
        state.activeLesionId === action.id ? next[0].id : state.activeLesionId;
      return { ...state, lesions: next, activeLesionId: activeId };
    }

    case "SET_ACTIVE_LESION":
      return { ...state, activeLesionId: action.id };

    case "UPDATE_LESION":
      return {
        ...state,
        lesions: state.lesions.map((l) =>
          l.id === action.id ? { ...l, ...action.payload } : l,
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

// ── Context ───────────────────────────────────────────────────────────────

interface ReportContextValue {
  state: BiRadsReportState;
  dispatch: (action: BiRadsAction) => void;
  form: ReturnType<typeof useRadsForm<BiRadsReportState, BiRadsAction>>;
  activeLesion: BiRadsLesion;
}

const ReportContext = createContext<ReportContextValue | null>(null);

export function BiRadsReportProvider({ children }: { children: ReactNode }) {
  const form = useRadsForm("birads", reducer, createBlank, SETTINGS);
  const { state, dispatch } = form;

  const activeLesion =
    state.lesions.find((l) => l.id === state.activeLesionId) ?? state.lesions[0];

  return <ReportContext value={{ state, dispatch, form, activeLesion }}>{children}</ReportContext>;
}

export function useBiRadsReport() {
  const ctx = useContext(ReportContext);
  if (!ctx) throw new Error("useBiRadsReport must be used within BiRadsReportProvider");
  return ctx;
}
