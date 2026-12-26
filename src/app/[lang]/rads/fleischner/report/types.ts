import {
  isNoduleSize, roundMm, scoreFleischner,
  type Applicability, type FleischnerInput, type FleischnerNoduleType, type FleischnerResult, type FleischnerRisk,
  type NoduleCount, type YesNo,
} from "@/lib/rads/fleischner";
import { meanSize, parseSizes } from "@/lib/rads/measure";

export const FLEISCHNER_LOCATIONS = [
  { value: "rul", label: "Right upper lobe" },
  { value: "rml", label: "Right middle lobe" },
  { value: "rll", label: "Right lower lobe" },
  { value: "lul", label: "Left upper lobe" },
  { value: "lll", label: "Left lower lobe" },
] as const;

export type FleischnerLocation = "" | (typeof FLEISCHNER_LOCATIONS)[number]["value"];

/** "" means not entered. With several nodules, type, location and size are those of the most suspicious one. */
export interface FleischnerForm {
  applicability: Applicability;
  count: NoduleCount;
  type: FleischnerNoduleType;
  location: FleischnerLocation;
  /** As typed, in mm: the mean diameter, or the long and short axes. */
  size: string;
  solidSize: string;
  risk: FleischnerRisk;
  otherSixMm: YesNo;
  suspicious: YesNo;
  comparison: string;
  otherFindings: string;
  impressionOverride: string | null;
}

export const createBlankForm = (): FleischnerForm => ({
  applicability: "", count: "", type: "", location: "", size: "", solidSize: "",
  risk: "", otherSixMm: "", suspicious: "", comparison: "", otherFindings: "", impressionOverride: null,
});

/** Findings that the guideline uses for this nodule. The screen shows only these, and the report states only these. */
export function usedFindings(form: FleischnerForm) {
  const assessed = form.applicability === "" || form.applicability === "applies";
  const size = meanSize(form.size);
  const mm = size === null ? null : roundMm(size);
  const partSolid = form.type === "part_solid" && (mm === null || mm >= 6 || !assessed);
  const solid = partSolid ? meanSize(form.solidSize) : null;
  const solidMm = solid === null ? null : roundMm(solid);
  const single = form.count === "single";
  return {
    solidSize: partSolid,
    suspicious: assessed && single && partSolid && solidMm !== null && solidMm >= 6 && solidMm <= 8,
    otherSixMm: assessed && form.count === "multiple" && mm !== null && mm < 6,
    risk: assessed && form.type === "solid" && !(single && mm !== null && mm > 8),
  };
}

export const FLEISCHNER_SIZE_PROBLEMS = {
  axes: "Enter the long and short axes only.",
  range: "The size must be 1 to 30 mm. A larger lesion is a mass, and this guideline does not cover it.",
  solid: "The solid component is larger than the nodule. Please check the sizes.",
};

/** Why the typed sizes cannot be used, or null. A third number has no place in this guideline and is not dropped silently. */
export function sizeProblem(form: FleischnerForm): { field: "size" | "solidSize"; text: string } | null {
  const size = meanSize(form.size);
  if (parseSizes(form.size).length > 2) return { field: "size", text: FLEISCHNER_SIZE_PROBLEMS.axes };
  if (size !== null && !isNoduleSize(size)) return { field: "size", text: FLEISCHNER_SIZE_PROBLEMS.range };
  if (!usedFindings(form).solidSize) return null;
  if (parseSizes(form.solidSize).length > 2) return { field: "solidSize", text: FLEISCHNER_SIZE_PROBLEMS.axes };
  const solid = meanSize(form.solidSize);
  return size !== null && solid !== null && solid > size ? { field: "solidSize", text: FLEISCHNER_SIZE_PROBLEMS.solid } : null;
}

export function toFleischnerInput(form: FleischnerForm): FleischnerInput {
  const used = usedFindings(form);
  return {
    applicability: form.applicability,
    count: form.count,
    type: form.type,
    sizeMm: meanSize(form.size),
    solidMm: used.solidSize ? meanSize(form.solidSize) : null,
    risk: used.risk ? form.risk : "",
    otherSixMm: used.otherSixMm ? form.otherSixMm : "",
    suspicious: used.suspicious ? form.suspicious : "",
  };
}

export function scoreForm(form: FleischnerForm): FleischnerResult | null {
  const result = scoreFleischner(toFleischnerInput(form));
  return result?.applies && sizeProblem(form) ? null : result;
}
