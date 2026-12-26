import type { RadsRow } from "@/components/rads/workspace/types";
import { APPLICABILITY_OPTIONS, FLEISCHNER_NODULE_TYPES, FLEISCHNER_RISKS, NODULE_COUNTS } from "@/lib/rads/fleischner";
import { FLEISCHNER_LOCATIONS, usedFindings, type FleischnerForm } from "../report/types";

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

/** Input rows. The notes tell how the typed sizes were read. */
export function noduleRows(
  form: FleischnerForm,
  update: (patch: Partial<FleischnerForm>) => void,
  notes: { size?: string; solidSize?: string },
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
      onChange: pick("size"), note: notes.size,
    },
  ];
  if (used.solidSize)
    rows.push({
      kind: "text", id: "solidSize", label: "Solid component (mm)", placeholder: "e.g. 7 or 8 6",
      required: !excluded && form.count === "single", value: form.solidSize, onChange: pick("solidSize"), note: notes.solidSize,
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
