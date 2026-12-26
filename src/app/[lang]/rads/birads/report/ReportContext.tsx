"use client";

import {
  createContext,
  useContext,
  useReducer,
  useMemo,
  type ReactNode,
} from "react";
import type {
  BiRadsReportState,
  BiRadsAction,
  BiRadsLesion,
} from "./types";

import { generateAutoImpression } from "./reportTextGenerator";

// ── Helpers ───────────────────────────────────────────────────────────────

let _nextId = 1;

function createLesion(): BiRadsLesion {
  const id = String(_nextId++);
  return {
    id,
    label: `Finding ${id}`,
    laterality: "",
    position: "",
    depth: "",
    distanceFromNippleCm: "",
    size: { mammo: ["", "", ""], us: ["", "", ""], mri: ["", "", ""] },
    selectedCategory: { mammo: "", us: "", mri: "" },
    findingType: { mammo: "", us: "", mri: "" },
    descriptors: { mammo: {}, us: {}, mri: {} },
    notes: "",
  };
}

// ── Initial state ─────────────────────────────────────────────────────────

const firstLesion = createLesion();

const initialState: BiRadsReportState = {
  modality: "mammo",
  clinicalInfo: { indication: "", customIndication: "", comparison: "" },
  tissue: { mammo: {}, us: {}, mri: {} },
  lesions: [firstLesion],
  activeLesionId: firstLesion.id,
  otherFindings: "",
  impressionOverride: null,
  impressionBasis: "",
};

// ── Reducer ───────────────────────────────────────────────────────────────

function reducer(state: BiRadsReportState, action: BiRadsAction): BiRadsReportState {
  switch (action.type) {
    case "SET_MODALITY":
      return { ...state, modality: action.modality };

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
      const n = createLesion();
      return { ...state, lesions: [...state.lesions, n], activeLesionId: n.id };
    }

    case "REMOVE_LESION": {
      const next = state.lesions.filter((l) => l.id !== action.id);
      if (next.length === 0) {
        const fresh = createLesion();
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
      return { ...state, impressionOverride: action.value, impressionBasis: generateAutoImpression(state) };

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────

interface ReportContextValue {
  state: BiRadsReportState;
  dispatch: React.Dispatch<BiRadsAction>;
  activeLesion: BiRadsLesion;
}

const ReportContext = createContext<ReportContextValue | null>(null);

export function BiRadsReportProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const activeLesion =
    state.lesions.find((l) => l.id === state.activeLesionId) ?? state.lesions[0];

  const value = useMemo(
    () => ({ state, dispatch, activeLesion }),
    [state, activeLesion],
  );

  return <ReportContext value={value}>{children}</ReportContext>;
}

export function useBiRadsReport() {
  const ctx = useContext(ReportContext);
  if (!ctx) throw new Error("useBiRadsReport must be used within BiRadsReportProvider");
  return ctx;
}
