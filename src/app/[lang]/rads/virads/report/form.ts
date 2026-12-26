import { nextNumber } from "@/components/rads/workspace/useRadsForm";
import { readSizes } from "@/lib/rads/measure";
import { scoreVirads } from "@/lib/rads/virads";
import type { ScoredViradsLesion, ViradsLesion, ViradsReportState } from "./types";

export type ViradsAction =
  | { type: "SET_EXAM"; payload: Partial<Pick<ViradsReportState, "setting" | "comparison" | "otherFindings" | "impressionOverride">> }
  | { type: "ADD_LESION" }
  | { type: "DUPLICATE_LESION"; id: string }
  | { type: "REMOVE_LESION"; id: string }
  | { type: "SET_ACTIVE_LESION"; id: string }
  | { type: "UPDATE_LESION"; id: string; payload: Partial<ViradsLesion> };

const NO_CATEGORIES = { t2w: "", dwi: "", dce: "" } as const;

const createLesion = (id: string): ViradsLesion => ({
  id, label: `Tumor ${id}`, location: "", morphology: "", size: "", ...NO_CATEGORIES,
});

export const createBlank = (): ViradsReportState => ({
  setting: "", comparison: "", lesions: [createLesion("1")], activeLesionId: "1", otherFindings: "", impressionOverride: null,
});

export function viradsReducer(state: ViradsReportState, action: ViradsAction): ViradsReportState {
  switch (action.type) {
    case "SET_EXAM": {
      const next = { ...state, ...action.payload };
      // The three categories are not on the screen for a treated bladder, so they must not stay in the report.
      return action.payload.setting === "treated"
        ? { ...next, lesions: next.lesions.map((l) => ({ ...l, ...NO_CATEGORIES })) }
        : next;
    }
    case "ADD_LESION": {
      const lesion = createLesion(nextNumber(state.lesions));
      return { ...state, lesions: [...state.lesions, lesion], activeLesionId: lesion.id };
    }
    case "DUPLICATE_LESION": {
      const source = state.lesions.find((l) => l.id === action.id);
      if (!source) return state;
      const { id, label } = createLesion(nextNumber(state.lesions));
      return { ...state, lesions: [...state.lesions, { ...source, id, label, location: "", size: "" }], activeLesionId: id };
    }
    case "REMOVE_LESION": {
      const left = state.lesions.filter((l) => l.id !== action.id);
      const lesions = left.length > 0 ? left : [createLesion("1")];
      const activeLesionId = lesions.some((l) => l.id === state.activeLesionId) ? state.activeLesionId : lesions[0].id;
      return { ...state, lesions, activeLesionId };
    }
    case "SET_ACTIVE_LESION":
      return { ...state, activeLesionId: action.id };
    case "UPDATE_LESION":
      return { ...state, lesions: state.lesions.map((l) => (l.id === action.id ? { ...l, ...action.payload } : l)) };
  }
}

/** Why the size cannot be used, if it cannot. A size below 1 mm was probably typed in cm. */
export function sizeError(text: string): string | undefined {
  const { sizes, error } = readSizes(text, "mm");
  if (error) return error;
  return sizes.some((mm) => mm < 1) ? "Sizes in mm must be 1 or larger. Check that the size was not typed in cm." : undefined;
}

export function scoreLesion(lesion: ViradsLesion, setting: ViradsReportState["setting"]): ScoredViradsLesion {
  if (sizeError(lesion.size)) return { lesion, sizesMm: [], result: null };
  const sizesMm = readSizes(lesion.size, "mm").sizes;
  const { t2w, dwi, dce } = lesion;
  const sizeMm = sizesMm.length > 0 ? Math.max(...sizesMm) : null;
  return { lesion, sizesMm, result: scoreVirads({ setting, t2w, dwi, dce, sizeMm, diverticulum: lesion.location === "diverticulum" }) };
}
