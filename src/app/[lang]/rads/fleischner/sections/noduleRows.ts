import type { RadsRow } from "@/components/rads/workspace/types";
import { keepShown } from "@/components/rads/workspace/keepShown";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { APPLICABILITY_OPTIONS, FLEISCHNER_NODULE_TYPES, FLEISCHNER_RISKS, NODULE_COUNTS } from "@/lib/rads/fleischner";
import { createBlankForm, FLEISCHNER_LOCATIONS, usedFindings, type FleischnerForm } from "../report/types";

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

/** Input rows. The checks tell how the typed sizes were read, or why they cannot be used. */
export function noduleRows(
  form: FleischnerForm,
  update: (patch: Partial<FleischnerForm>) => void,
  checks: { size?: SizeCheck; solidSize?: SizeCheck } = {},
): RadsRow[] {
  const used = usedFindings(form);
  const excluded = form.applicability !== "" && form.applicability !== "applies";
  const several = form.count === "multiple";
  const pick = (key: keyof FleischnerForm) => (value: string) => update({ [key]: value });

  const rows: RadsRow[] = [
    {
      kind: "choice", id: "applicability", label: "Exclusions", options: APPLICABILITY_OPTIONS, required: true,
      value: form.applicability, onChange: pick("applicability"),
    },
    {
      kind: "choice", id: "count", label: "Number", options: NODULE_COUNTS, required: !excluded, value: form.count, onChange: pick("count"),
      hint: several ? "Enter the most suspicious nodule below. It may not be the largest." : undefined,
    },
    {
      kind: "choice", id: "type", label: "Nodule type", options: FLEISCHNER_NODULE_TYPES, required: !excluded, value: form.type, onChange: pick("type"),
    },
    { kind: "choice", id: "location", label: "Location", options: FLEISCHNER_LOCATIONS, value: form.location, onChange: pick("location") },
    {
      kind: "text", id: "size", label: "Size (mm)", placeholder: "e.g. 7 or 8 6", required: !excluded, value: form.size,
      onChange: pick("size"), ...checks.size,
    },
  ];
  if (used.solidSize)
    rows.push({
      kind: "text", id: "solidSize", label: "Solid component (mm)", placeholder: "e.g. 7 or 8 6",
      required: !excluded && form.count === "single", value: form.solidSize, hint: "Type the long axis.", onChange: pick("solidSize"), ...checks.solidSize,
    });
  if (used.suspicious)
    rows.push({
      kind: "choice", id: "suspicious", label: "Lobulated margin or cystic component", options: YES_NO, required: true,
      value: form.suspicious, onChange: pick("suspicious"),
    });
  if (used.otherSixMm)
    rows.push({
      kind: "choice", id: "otherSixMm", label: "Another nodule ≥6 mm", options: YES_NO, required: true,
      value: form.otherSixMm, onChange: pick("otherSixMm"),
    });
  if (used.risk)
    rows.push({
      kind: "choice", id: "risk", label: "Lung cancer risk", options: FLEISCHNER_RISKS, required: true, value: form.risk, onChange: pick("risk"),
      hint: "Older age, heavy smoking, larger size, irregular or spiculated margin and upper lobe location raise the risk.",
    });
  return rows;
}

/** Reducer of the form. An answer whose row has gone is cleared. */
export const editForm = (form: FleischnerForm, patch: Partial<FleischnerForm>): FleischnerForm =>
  keepShown({ ...form, ...patch }, createBlankForm(), (f) => noduleRows(f, () => {}), {
    solidSize: ["solidSize"], suspicious: ["suspicious"], otherSixMm: ["otherSixMm"], risk: ["risk"],
  });
