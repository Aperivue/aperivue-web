import {
  isNoduleSize, roundMm, scoreFleischner, solidTooLong,
  type Applicability, type FleischnerInput, type FleischnerNoduleType, type FleischnerResult, type FleischnerRisk,
  type NoduleCount, type YesNo,
} from "@/lib/rads/fleischner";
import { maxSize, meanSize, parseSizes, readSizes } from "@/lib/rads/measure";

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
  /** As typed, in mm: the long axis, or both axes. */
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
  const size = meanSize(form.size, "mm");
  const mm = size === null ? null : roundMm(size);
  const partSolid = form.type === "part_solid" && (mm === null || mm >= 6 || !assessed);
  const solid = partSolid ? maxSize(form.solidSize, "mm") : null;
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
  small: "The size is under 1 mm. Please check that it was typed in mm.",
  range: "The size must be 1 to 30 mm. A larger lesion is a mass, and this guideline does not cover it.",
  solid: "The solid component is larger than the nodule. Check the sizes, or type both axes of the nodule.",
};

/** Both short axes are known and that of the solid component is the larger one. */
function solidTooWide(form: FleischnerForm): boolean {
  const nodule = parseSizes(form.size, "mm", 2);
  const solid = parseSizes(form.solidSize, "mm", 2);
  return nodule.length === 2 && solid.length === 2 && Math.min(...solid) > Math.min(...nodule);
}

/** Why the typed sizes cannot be used, or null. No result or report is given until they are corrected. */
export function sizeProblem(form: FleischnerForm): { field: "size" | "solidSize"; text: string } | null {
  const unread = readSizes(form.size, "mm", 2).error;
  if (unread) return { field: "size", text: unread };
  const size = meanSize(form.size, "mm");
  if (size !== null && size < 1) return { field: "size", text: FLEISCHNER_SIZE_PROBLEMS.small };
  // An excluded patient gets no recommendation from the size, so a mass can be described.
  const excluded = form.applicability !== "" && form.applicability !== "applies";
  if (size !== null && !isNoduleSize(size) && !excluded) return { field: "size", text: FLEISCHNER_SIZE_PROBLEMS.range };
  if (!usedFindings(form).solidSize) return null;
  const unreadSolid = readSizes(form.solidSize, "mm", 2).error;
  if (unreadSolid) return { field: "solidSize", text: unreadSolid };
  const solid = maxSize(form.solidSize, "mm");
  if (solid !== null && solid < 1) return { field: "solidSize", text: FLEISCHNER_SIZE_PROBLEMS.small };
  return solidTooLong(toFleischnerInput(form)) || solidTooWide(form) ? { field: "solidSize", text: FLEISCHNER_SIZE_PROBLEMS.solid } : null;
}

export function toFleischnerInput(form: FleischnerForm): FleischnerInput {
  const used = usedFindings(form);
  return {
    applicability: form.applicability,
    count: form.count,
    type: form.type,
    sizeMm: meanSize(form.size, "mm"),
    longMm: parseSizes(form.size, "mm", 2).length === 2 ? maxSize(form.size, "mm") : null,
    solidMm: used.solidSize ? maxSize(form.solidSize, "mm") : null,
    risk: used.risk ? form.risk : "",
    otherSixMm: used.otherSixMm ? form.otherSixMm : "",
    suspicious: used.suspicious ? form.suspicious : "",
  };
}

export function scoreForm(form: FleischnerForm): FleischnerResult | null {
  return sizeProblem(form) ? null : scoreFleischner(toFleischnerInput(form));
}
