import type { BiRadsModality, BiRadsCategory, FindingLocation, LexiconValues } from "@/lib/rads/birads";

// ── Report State ──────────────────────────────────────────────────────────

export interface BiRadsReportState {
  modality: BiRadsModality;

  clinicalInfo: {
    indication: string;         // preset key or "other"
    customIndication: string;
    comparison: string;
  };

  // Breast density, tissue composition, FGT and BPE, by field key
  tissue: Record<BiRadsModality, LexiconValues>;

  lesions: BiRadsLesion[];
  activeLesionId: string;

  otherFindings: string;
  impressionOverride: string | null;
}

// ── A single lesion ───────────────────────────────────────────────────────

export interface BiRadsLesion extends FindingLocation {
  id: string;
  label: string;  // "Finding 1"

  // Size (cm for mammography and MRI, mm for US, stored as string)
  sizeA: string;  // largest dimension
  sizeB: string;
  sizeC: string;

  // Radiologist-selected category
  selectedCategory: BiRadsCategory | "";

  // Finding type and its descriptors, kept apart for each modality
  findingType: Record<BiRadsModality, string>;
  descriptors: Record<BiRadsModality, LexiconValues>;

  // Free-text notes per lesion
  notes: string;
}

// ── Reducer Actions ───────────────────────────────────────────────────────

export type BiRadsAction =
  | { type: "SET_MODALITY"; modality: BiRadsModality }
  | { type: "SET_CLINICAL_INFO"; payload: Partial<BiRadsReportState["clinicalInfo"]> }
  | { type: "SET_TISSUE"; key: string; value: string }
  | { type: "ADD_LESION" }
  | { type: "REMOVE_LESION"; id: string }
  | { type: "SET_ACTIVE_LESION"; id: string }
  | { type: "UPDATE_LESION"; id: string; payload: Partial<BiRadsLesion> }
  | { type: "SET_OTHER_FINDINGS"; value: string }
  | { type: "SET_IMPRESSION_OVERRIDE"; value: string | null };

// ── Constants ─────────────────────────────────────────────────────────────

export const BIRADS_INDICATIONS = [
  { value: "screening", label: "Routine screening" },
  { value: "palpable_mass", label: "Palpable mass" },
  { value: "nipple_discharge", label: "Nipple discharge" },
  { value: "skin_change", label: "Skin change" },
  { value: "follow_up_birads3", label: "Follow-up of BI-RADS 3 lesion" },
  { value: "post_treatment", label: "Post-treatment surveillance" },
  { value: "high_risk_screening", label: "High-risk screening" },
  { value: "other", label: "Other" },
] as const;
