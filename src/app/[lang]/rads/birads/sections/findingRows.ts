import type { RadsRow } from "@/components/rads/workspace/types";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import {
  BREAST_LOCATIONS,
  CATEGORY_CONFLICT,
  DEPTHS,
  FINDINGS,
  LATERALITY_OPTIONS,
  TISSUE_FIELDS,
  getCategories,
  hasCategoryConflict,
  type BiRadsCategory,
  type BiRadsModality,
  type LexiconField,
  type LexiconOption,
  type LexiconValues,
} from "@/lib/rads/birads";
import { withFindingType, type BiRadsLesion } from "../report/types";

const plain = (options: LexiconOption[]) => options.map(({ value, label }) => ({ value, label }));

// 1 to 12 o'clock, so that the number keys match the clock.
const isClock = (o: LexiconOption) => /^\d+$/.test(o.value);
const PLACES = [
  ...plain(BREAST_LOCATIONS.filter(isClock)).sort((a, b) => Number(a.value) - Number(b.value)),
  ...plain(BREAST_LOCATIONS.filter((o) => !isClock(o))),
];

const CATEGORY_KEYS: Partial<Record<BiRadsCategory, string>> = {
  "0-imaging": "0", "1": "1", "2": "2", "3": "3", "4A": "4", "4B": "7", "4C": "8", "5": "5", "6": "6",
};

/** Row of a lexicon field. Fields marked `multi` become rows with several choices. */
function fieldRow(field: LexiconField, values: LexiconValues, set: (value: string | string[]) => void): RadsRow {
  const value = values[field.key];
  const base = { id: field.key, label: field.label };
  if (field.multi) {
    const chosen = Array.isArray(value) ? value : [];
    return {
      ...base, kind: "multi", options: plain(field.options), values: chosen, hint: field.hint, folded: field.line !== undefined,
      onToggle: (v) => set(chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v]),
    };
  }
  const chosen = typeof value === "string" ? value : "";
  // The reading aid is for choosing, so it leaves once a choice is made.
  return { ...base, kind: "choice", options: field.options.map(({ value: v, label, desc }) => ({ value: v, label, desc })), value: chosen, hint: chosen ? undefined : field.hint, onChange: set };
}

/** Input rows of one finding, after the breast tissue, which belongs to the study. */
export function findingRows(
  l: BiRadsLesion,
  modality: BiRadsModality,
  tissue: LexiconValues,
  setTissue: (key: string, value: string) => void,
  update: (patch: Partial<BiRadsLesion>) => void,
  size: SizeCheck,
  distanceError?: string,
): RadsRow[] {
  const values = l.descriptors[modality];
  const finding = FINDINGS[modality].find((f) => f.value === l.findingType[modality]);

  function setField(field: LexiconField, value: string | string[]) {
    const next = { ...values, [field.key]: value };
    if (field.excludes && value.length > 0) delete next[field.excludes];
    update({ descriptors: { ...l.descriptors, [modality]: next } });
  }

  // Without a finding there is nothing to locate or measure; only the side still means something.
  const located = finding?.value !== "no_finding";

  const rows: RadsRow[] = [
    ...TISSUE_FIELDS[modality].map((field) => fieldRow(field, tissue, (v) => setTissue(field.key, String(v)))),
    {
      kind: "choice", id: "laterality", label: "Laterality", options: plain(LATERALITY_OPTIONS), value: l.laterality,
      onChange: (laterality) => update({ laterality }),
    },
    {
      kind: "choice", id: "position", label: "Location in breast", options: PLACES, value: l.position,
      onChange: (position) => update({ position }),
    },
    {
      kind: "choice", id: "depth", label: "Depth", options: plain(DEPTHS), value: l.depth, onChange: (depth) => update({ depth }),
    },
    {
      kind: "text", id: "distance", label: "Distance from nipple (cm)", placeholder: "e.g. 3", value: l.distanceFromNippleCm,
      error: distanceError,
      onChange: (distanceFromNippleCm) => update({ distanceFromNippleCm }),
    },
    {
      kind: "text", id: "size", label: modality === "us" ? "Size (mm)" : "Size (cm)", value: l.size[modality], ...size,
      placeholder: modality === "us" ? "e.g. 12 or 12 8 6" : "e.g. 1.6 or 1.6 1.2 1.1",
      onChange: (text) => update({ size: { ...l.size, [modality]: text } }),
    },
    {
      kind: "choice", id: "type", label: "Finding type", options: plain(FINDINGS[modality]), value: l.findingType[modality],
      hint: finding?.desc, onChange: (v) => update(withFindingType(l, modality, v)),
    },
    ...(finding?.fields ?? []).map((field) => {
      const row = fieldRow(field, values, (v) => setField(field, v));
      // The associated features are the finding itself here, so they are not folded away.
      return finding?.value === "associated_only" ? { ...row, folded: false } : row;
    }),
    {
      kind: "choice", id: "category", label: "BI-RADS category", required: true, value: l.selectedCategory[modality],
      hint: hasCategoryConflict(l.findingType[modality], l.selectedCategory[modality]) ? CATEGORY_CONFLICT : undefined,
      options: getCategories(modality).map((c) => ({ value: c.category, label: c.button, key: CATEGORY_KEYS[c.category] })),
      onChange: (v) => update({ selectedCategory: { ...l.selectedCategory, [modality]: v as BiRadsCategory | "" } }),
    },
    {
      kind: "text", id: "notes", label: "Notes (optional)", placeholder: "Additional notes for this finding...", prose: true,
      value: l.notes, onChange: (notes) => update({ notes }),
    },
  ];
  return located ? rows : rows.filter((row) => !["position", "depth", "distance", "size"].includes(row.id));
}
