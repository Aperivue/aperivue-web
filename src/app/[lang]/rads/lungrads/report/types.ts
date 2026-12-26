import type {
  LungNoduleLocation,
  NoduleType,
  ScanType,
  SolidGrew,
  SpecialCategory,
  PriorCategory,
  SuspiciousFeatures,
  LungRadsResult,
} from "@/lib/rads/lungrads";

// ── Report State ──────────────────────────────────────────────────────────

export interface LungReportState {
  clinicalInfo: {
    indication: string;        // preset key or "other"
    customIndication: string;
    comparison: string;
    packYears: string;
    smokingStatus: "" | "current" | "former" | "never";
  };

  specialCategory: SpecialCategory;

  nodules: LungReportNodule[];
  activeNoduleId: string;

  mediastinum: {
    /** "" until the reader chooses. */
    lymphNodeStatus: "" | "normal" | "abnormal";
    lymphNodes: string;
    other: string;
  };

  otherFindings: string;
  significantFinding: boolean; // exam-level S modifier
  impressionOverride: string | null;
}

export interface LungReportNodule {
  id: string;
  label: string;
  location: LungNoduleLocation;
  noduleType: NoduleType;
  scanType: ScanType;
  priorCategory: PriorCategory; // for stable solid and part-solid nodules
  sizeMm: string;          // total mean diameter in mm
  priorSizeMm: string;     // prior size for comparison
  solidComponentMm: string;
  priorSolidMm: string; // for part-solid
  solidGrew: SolidGrew; // for growing part-solid
  suspicious: SuspiciousFeatures;
}

// ── Scored result for a nodule ────────────────────────────────────────────

export type ScoredLungNodule = {
  nodule: LungReportNodule;
  sizeMmNum: number | null;
  solidComponentMmNum: number | null;
  result: LungRadsResult | null;
  /** Classified by size because it passed a threshold without matching a growth row (Note 3). */
  crossedThreshold: boolean;
  featureDescription: string;
};

// ── Reducer Actions ───────────────────────────────────────────────────────

export type LungReportAction =
  | { type: "SET_CLINICAL_INFO"; payload: Partial<LungReportState["clinicalInfo"]> }
  | { type: "SET_SPECIAL_CATEGORY"; value: SpecialCategory }
  | { type: "ADD_NODULE" }
  | { type: "DUPLICATE_NODULE"; id: string }
  | { type: "REMOVE_NODULE"; id: string }
  | { type: "SET_ACTIVE_NODULE"; id: string }
  | { type: "UPDATE_NODULE"; id: string; payload: Partial<LungReportNodule> }
  | { type: "SET_MEDIASTINUM"; payload: Partial<LungReportState["mediastinum"]> }
  | { type: "SET_OTHER_FINDINGS"; value: string }
  | { type: "SET_SIGNIFICANT_FINDING"; value: boolean }
  | { type: "SET_IMPRESSION_OVERRIDE"; value: string | null };

// ── Constants ─────────────────────────────────────────────────────────────

export const LUNG_INDICATIONS = [
  { value: "lung_cancer_screening", label: "Lung cancer screening (LDCT)" },
  { value: "follow_up_nodule", label: "Follow-up of known pulmonary nodule(s)" },
  { value: "incidental_nodule", label: "Incidentally detected pulmonary nodule" },
  { value: "history_lung_cancer", label: "History of lung cancer" },
  { value: "high_risk_exposure", label: "High-risk exposure (asbestos, radon, etc.)" },
  { value: "other", label: "Other" },
] as const;
