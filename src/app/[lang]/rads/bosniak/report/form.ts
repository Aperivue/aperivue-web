import { keepShown } from "@/components/rads/workspace/keepShown";
import { nextNumber } from "@/components/rads/workspace/useRadsForm";
import { createBlankBosniakInput, scoreBosniak, type BosniakExam, type BosniakInput } from "@/lib/rads/bosniak";
import { readSizes } from "@/lib/rads/measure";
import { massRows } from "../sections/massRows";
import type { BosniakMass, BosniakReportState, ScoredBosniakMass } from "./types";

export type BosniakAction =
  | { type: "SET_EXAM"; exam: BosniakExam }
  | { type: "SET_TEXT"; payload: Partial<Pick<BosniakReportState, "comparison" | "otherFindings" | "impressionOverride">> }
  | { type: "ADD_MASS" }
  | { type: "DUPLICATE_MASS"; id: string }
  | { type: "REMOVE_MASS"; id: string }
  | { type: "SET_ACTIVE_MASS"; id: string }
  | { type: "UPDATE_MASS"; id: string; payload: Partial<BosniakMass> };

const NO_FINDINGS = {
  contents: "", wall: "", enhancingSepta: "", septaThickness: "", nonenhancingSepta: "", protrusion: "", calcification: "",
} as const;

const createMass = (id: string): BosniakMass => ({
  id, label: `Mass ${id}`, side: "", level: "", size: "", applicability: "", ...NO_FINDINGS,
});

export const createBlank = (): BosniakReportState => ({
  exam: "", comparison: "", masses: [createMass("1")], activeMassId: "1", otherFindings: "", impressionOverride: null,
});

/** An answer whose row has gone is cleared. */
const clearHidden = (mass: BosniakMass, exam: BosniakExam): BosniakMass =>
  keepShown(mass, createMass(mass.id), (m) => massRows(m, exam, {}), {
    contents: ["contents"], wall: ["wall"], enhancingSepta: ["enhancingSepta"], septaThickness: ["septaThickness"],
    nonenhancingSepta: ["nonenhancingSepta"], protrusion: ["protrusion"], calcification: ["calcification"],
  });

export function bosniakReducer(state: BosniakReportState, action: BosniakAction): BosniakReportState {
  switch (action.type) {
    case "SET_EXAM":
      // Findings belong to the images they were read on, so they do not carry over from CT to MRI.
      return action.exam === state.exam
        ? state
        : { ...state, exam: action.exam, masses: state.masses.map((m) => ({ ...m, ...NO_FINDINGS })) };
    case "SET_TEXT":
      return { ...state, ...action.payload };
    case "ADD_MASS": {
      const mass = createMass(nextNumber(state.masses));
      return { ...state, masses: [...state.masses, mass], activeMassId: mass.id };
    }
    case "DUPLICATE_MASS": {
      const source = state.masses.find((m) => m.id === action.id);
      if (!source) return state;
      const { id, label } = createMass(nextNumber(state.masses));
      return { ...state, masses: [...state.masses, { ...source, id, label, side: "", level: "", size: "" }], activeMassId: id };
    }
    case "REMOVE_MASS": {
      const left = state.masses.filter((m) => m.id !== action.id);
      const masses = left.length > 0 ? left : [createMass("1")];
      const activeMassId = masses.some((m) => m.id === state.activeMassId) ? state.activeMassId : masses[0].id;
      return { ...state, masses, activeMassId };
    }
    case "SET_ACTIVE_MASS":
      return { ...state, activeMassId: action.id };
    case "UPDATE_MASS":
      return {
        ...state,
        masses: state.masses.map((m) => (m.id === action.id ? clearHidden({ ...m, ...action.payload }, state.exam) : m)),
      };
  }
}

export const BOSNIAK_SIZE_ERRORS = {
  range: "Type 3 to 300 mm. Check that the size was not typed in cm.",
  decimal: "Below 10 mm, type a whole number. A size such as 4.5 may be in cm.",
  tooSmall: "A mass larger than 15 mm is unlikely to be too small to characterize. Check the size or the attenuation.",
} as const;

/** Why the size cannot be used, if it cannot. No class or report is given until it is corrected. */
export function sizeError(mass: Pick<BosniakMass, "size" | "contents">): string | undefined {
  const { sizes, error } = readSizes(mass.size, "mm");
  if (error) return error;
  if (sizes.length === 0) return undefined;
  const largest = Math.max(...sizes);
  if (largest < 10 && !Number.isInteger(largest)) return BOSNIAK_SIZE_ERRORS.decimal;
  if (largest < 3 || largest > 300) return BOSNIAK_SIZE_ERRORS.range;
  if (mass.contents === "too_small" && largest > 15) return BOSNIAK_SIZE_ERRORS.tooSmall;
  return undefined;
}

export function toInput(mass: BosniakMass, exam: BosniakExam): BosniakInput {
  const sizes = sizeError(mass) ? [] : readSizes(mass.size, "mm").sizes;
  const input: BosniakInput = { ...createBlankBosniakInput(), exam, sizeMm: sizes.length > 0 ? Math.max(...sizes) : null };
  const { applicability, contents, wall, enhancingSepta, septaThickness, nonenhancingSepta, protrusion, calcification } = mass;
  return { ...input, applicability, contents, wall, enhancingSepta, septaThickness, nonenhancingSepta, protrusion, calcification };
}

export function scoreMass(mass: BosniakMass, exam: BosniakExam): ScoredBosniakMass {
  if (sizeError(mass)) return { mass, sizesMm: [], result: null };
  return { mass, sizesMm: readSizes(mass.size, "mm").sizes, result: scoreBosniak(toInput(mass, exam)) };
}
