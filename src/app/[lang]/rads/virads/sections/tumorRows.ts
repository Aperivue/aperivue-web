import type { RadsRow } from "@/components/rads/workspace/types";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { DCE_CATEGORIES, DWI_CATEGORIES, T2W_CATEGORIES, VIRADS_SETTINGS, type SequenceCategory, type ViradsSetting } from "@/lib/rads/virads";
import { VIRADS_LOCATIONS, VIRADS_MORPHOLOGY, type ViradsLesion } from "../report/types";

/** Input rows of one tumor, after the row on treatment, which holds for the whole exam. */
export function tumorRows(
  l: ViradsLesion,
  setting: ViradsSetting,
  setSetting: (setting: ViradsSetting) => void,
  update: (patch: Partial<ViradsLesion>) => void,
  size: SizeCheck,
): RadsRow[] {
  const rows: RadsRow[] = [
    {
      kind: "choice", id: "setting", label: "Treatment status", options: VIRADS_SETTINGS, required: true, value: setting,
      hint: "VI-RADS covers untreated tumors and tumors after diagnostic TURBT only.",
      onChange: (v) => setSetting(v as ViradsSetting),
    },
    {
      kind: "choice", id: "location", label: "Location", options: VIRADS_LOCATIONS, value: l.location,
      onChange: (v) => update({ location: v as ViradsLesion["location"] }),
    },
    {
      kind: "choice", id: "morphology", label: "Morphology", options: VIRADS_MORPHOLOGY, value: l.morphology,
      onChange: (v) => update({ morphology: v as ViradsLesion["morphology"] }),
    },
    {
      kind: "text", id: "size", label: "Size (mm)", placeholder: "e.g. 32 or 32 18", value: l.size, ...size,
      hint: "Category 1 is for a tumor <1 cm and category 2 for a tumor >1 cm.",
      onChange: (v) => update({ size: v }),
    },
  ];
  if (setting === "treated") return rows;
  rows.push(
    {
      kind: "choice", id: "t2w", label: "T2W", options: T2W_CATEGORIES, required: true, value: l.t2w,
      onChange: (v) => update({ t2w: v as SequenceCategory }),
    },
    {
      kind: "choice", id: "dwi", label: "DWI", options: DWI_CATEGORIES, required: true, value: l.dwi,
      onChange: (v) => update({ dwi: v as SequenceCategory }),
    },
    {
      kind: "choice", id: "dce", label: "DCE", options: DCE_CATEGORIES, required: true, value: l.dce,
      onChange: (v) => update({ dce: v as SequenceCategory }),
    },
  );
  return rows;
}
