"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  type ReportState,
  type ReportAction,
  type ReportNodule,
  type ScoredNodule,
} from "./types";
import {
  describeAcrFeatures,
  describeKtiradsFeatures,
  KTIRADS_EXTENSION_ADVICE,
  LYMPH_NODE_ADVICE,
  describeEutiradsFeatures,
  type TiradsSystem,
} from "@/lib/rads/tirads";
import { EMPTY_COMPARE_INPUT, compareTirads, toTiradsInputs } from "@/lib/rads/tiradsCompare";
import { maxSize } from "@/lib/rads/measure";
import { NOT_TALLER, shownFindings } from "../sections/noduleRows";
import { nextNumber, useRadsForm } from "@/components/rads/workspace/useRadsForm";

// ── Helpers ───────────────────────────────────────────────────────────────

function createNodule(id: string): ReportNodule {
  return { id, label: `Nodule ${id}`, location: "", size: "", findings: EMPTY_COMPARE_INPUT };
}

function createAbnormalLN() {
  return { id: String(Date.now()), level: "", size: "", features: [] as string[], description: "" };
}

// ── Initial state ─────────────────────────────────────────────────────────

const createBlank = (system: TiradsSystem) => (): ReportState => ({
  system,
  clinicalInfo: { indication: "", customIndication: "", comparison: "" },
  glandAssessment: {
    rightLobe: { l: "", w: "", h: "" },
    leftLobe: { l: "", w: "", h: "" },
    isthmusAP: "",
    echotexture: "",
    vascularity: "",
    thyroiditis: "",
    additionalFindings: "",
  },
  nodules: [createNodule("1")],
  activeNoduleId: "1",
  lymphNodes: { status: "", nodes: [], additionalDescription: "" },
  otherFindings: "",
  impressionOverride: null,
});

// Korean radiologists report with K-TIRADS, so the Korean page opens on it.
const BLANK = { en: createBlank("acr"), ko: createBlank("ktirads") };
const SETTINGS = { system: ["acr", "ktirads", "eutirads"] as const };

// ── Reducer ───────────────────────────────────────────────────────────────

function reducer(state: ReportState, action: ReportAction): ReportState {
  switch (action.type) {
    case "SET_CLINICAL_INFO":
      return { ...state, clinicalInfo: { ...state.clinicalInfo, ...action.payload } };

    case "SET_GLAND":
      return { ...state, glandAssessment: { ...state.glandAssessment, ...action.payload } };

    case "ADD_NODULE": {
      const n = createNodule(nextNumber(state.nodules));
      return { ...state, nodules: [...state.nodules, n], activeNoduleId: n.id };
    }

    case "DUPLICATE_NODULE": {
      const source = state.nodules.find((n) => n.id === action.id);
      if (!source) return state;
      const n = { ...createNodule(nextNumber(state.nodules)), findings: source.findings };
      return { ...state, nodules: [...state.nodules, n], activeNoduleId: n.id };
    }

    case "REMOVE_NODULE": {
      const next = state.nodules.filter((n) => n.id !== action.id);
      if (next.length === 0) {
        const fresh = createNodule("1");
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
        nodules: state.nodules.map((n) => {
          if (n.id !== action.id) return n;
          const next = { ...n, ...action.payload };
          return { ...next, findings: shownFindings(next, state.system) };
        }),
      };

    case "SET_LYMPH_STATUS":
      return { ...state, lymphNodes: { ...state.lymphNodes, status: action.status } };

    case "ADD_ABNORMAL_LN":
      return {
        ...state,
        lymphNodes: {
          ...state.lymphNodes,
          nodes: [...state.lymphNodes.nodes, createAbnormalLN()],
        },
      };

    case "REMOVE_ABNORMAL_LN":
      return {
        ...state,
        lymphNodes: {
          ...state.lymphNodes,
          nodes: state.lymphNodes.nodes.filter((n) => n.id !== action.id),
        },
      };

    case "UPDATE_ABNORMAL_LN":
      return {
        ...state,
        lymphNodes: {
          ...state.lymphNodes,
          nodes: state.lymphNodes.nodes.map((n) =>
            n.id === action.id ? { ...n, ...action.payload } : n,
          ),
        },
      };

    case "SET_LYMPH_DESCRIPTION":
      return { ...state, lymphNodes: { ...state.lymphNodes, additionalDescription: action.value } };

    case "SET_OTHER_FINDINGS":
      return { ...state, otherFindings: action.value };

    case "SET_IMPRESSION_OVERRIDE":
      return { ...state, impressionOverride: action.value };

    default:
      return state;
  }
}

// ── Score a single nodule ─────────────────────────────────────────────────

export function scoreNodule(nodule: ReportNodule, system: TiradsSystem, abnormalNode = false): ScoredNodule {
  const maxDiameter = maxSize(nodule.size, "cm");
  const allResults = compareTirads(nodule.findings, maxDiameter);
  const result = allResults[system];
  const extension = !!nodule.findings.extrathyroidal;
  const description = describe(nodule, system);
  return {
    nodule, maxDiameter, result, allResults,
    // ACR scores the extension as the margin, so its description already has it.
    featureDescription: extension && description && system !== "acr" ? `${description}, extra-thyroidal extension` : description,
    extensionAdvice: extension && system === "ktirads" && result ? KTIRADS_EXTENSION_ADVICE : "",
    lymphNodeAdvice: abnormalNode && result && result.fna !== "FNA recommended" ? LYMPH_NODE_ADVICE[system].nodule : "",
  };
}

/** EU-TIRADS rates the echogenicity, so the composition is written as entered. */
const EU_COMPOSITION: Record<string, string> = {
  solid: "Solid",
  almost_solid: "Almost completely solid",
  predominantly_solid: "Predominantly solid",
  predominantly_cystic: "Predominantly cystic",
  almost_cystic: "Almost completely cystic",
};

function describe({ findings }: ReportNodule, system: TiradsSystem): string {
  const { acr, ktirads: k, eutirads: eu } = toTiradsInputs(findings);
  if (system === "acr") {
    // Only the composition of a pure cyst was entered.
    if (findings.composition === "cyst") return describeAcrFeatures([acr[0], [], [], [], []]);
    const text = describeAcrFeatures(acr);
    return findings.shape === "other_non_oval" ? text.replace("Wider-than-tall", NOT_TALLER) : text;
  }
  if (system === "eutirads") {
    if (!eu) return "";
    const text = describeEutiradsFeatures(eu.composition, eu.highRisk, ["isoechoic", "hyperechoic"].includes(findings.echogenicity ?? ""));
    const composition = EU_COMPOSITION[findings.composition ?? ""];
    return composition ? `${composition}, ${text[0].toLowerCase()}${text.slice(1)}` : text;
  }
  if (!k) return "";
  return describeKtiradsFeatures(k.composition, k.echogenicity, k.suspicious, k.entirelyCalcified);
}

// ── Context ───────────────────────────────────────────────────────────────

interface ReportContextValue {
  state: ReportState;
  dispatch: (action: ReportAction) => void;
  form: ReturnType<typeof useRadsForm<ReportState, ReportAction>>;
  activeNodule: ReportNodule;
  scoredNodules: ScoredNodule[];
  activeScored: ScoredNodule;
}

const ReportContext = createContext<ReportContextValue | null>(null);

export function ReportProvider({ lang, children }: { lang: "en" | "ko"; children: ReactNode }) {
  const form = useRadsForm("tirads", reducer, BLANK[lang], SETTINGS);
  const { state, dispatch } = form;

  const activeNodule = state.nodules.find((n) => n.id === state.activeNoduleId) ?? state.nodules[0];

  const scoredNodules = useMemo(
    () => state.nodules.map((n) => scoreNodule(n, state.system, state.lymphNodes.status === "abnormal")),
    [state.nodules, state.system, state.lymphNodes.status],
  );

  const activeScored = scoredNodules.find((s) => s.nodule.id === state.activeNoduleId) ?? scoredNodules[0];


  return (
    <ReportContext value={{ state, dispatch, form, activeNodule, scoredNodules, activeScored }}>
      {children}
    </ReportContext>
  );
}

export function useReport() {
  const ctx = useContext(ReportContext);
  if (!ctx) throw new Error("useReport must be used within ReportProvider");
  return ctx;
}
