import { keepShown } from "@/components/rads/workspace/keepShown";
import type { RadsRow } from "@/components/rads/workspace/types";
import {
  isRvEnlarged, peradsRequired, PERADS_EXCEPTIONS, PERADS_LOCATIONS, PERADS_QUALITIES, PERADS_RV, PERADS_THROMBUS, rvLvRatioText,
} from "@/lib/rads/perads";
import { createBlankForm, PERADS_SIGNS, readRvLv, rvLvError, type PeradsForm, type PeradsSign } from "../report/types";

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

/** Input rows of the study. One category is given for the whole study. */
export function studyRows(form: PeradsForm, update: (patch: Partial<PeradsForm>) => void): RadsRow[] {
  const required = peradsRequired(form);
  const pick = (key: keyof PeradsForm) => (value: string) => update({ [key]: value });
  const diameters = readRvLv(form.rvLv);

  const rows: RadsRow[] = [
    {
      kind: "choice", id: "location", label: "Most proximal acute PE", options: PERADS_LOCATIONS, required: true, value: form.location, onChange: pick("location"),
      hint: "For a study done to look for PE. Do not grade septic emboli. PE-RADS does not say how to grade a subacute clot (2–12 weeks).",
    },
  ];
  if (form.location !== "" && form.location !== "none")
    rows.push({
      kind: "text", id: "clotDetails", label: "PE location", placeholder: "e.g. Right interlobar and left lower lobe segmental arteries", prose: true,
      value: form.clotDetails, onChange: pick("clotDetails"),
    });
  rows.push(
    {
      kind: "choice", id: "quality", label: "Image quality", options: PERADS_QUALITIES, required: required.quality, value: form.quality, onChange: pick("quality"),
      hint: "It changes the category only when no acute PE is identified.",
    },
    {
      kind: "choice", id: "exception", label: "Exception (E)", options: PERADS_EXCEPTIONS, required: true, value: form.exception, onChange: pick("exception"),
      hint: "A filling defect in a pulmonary artery that is not acute PE. It can be present together with acute PE.",
    },
  );
  if (form.exception !== "" && form.exception !== "none")
    rows.push({
      kind: "text", id: "exceptionDetails", label: "Exception details", placeholder: "e.g. Webs in the right lower lobe segmental arteries", prose: true,
      value: form.exceptionDetails, onChange: pick("exceptionDetails"),
      hint: "Describe where the filling defect is and what it is thought to be.",
    });
  rows.push(
    {
      kind: "text", id: "rvLv", label: "RV and LV diameters (mm)", placeholder: "e.g. 42 38", value: form.rvLv, onChange: pick("rvLv"),
      hint: "Optional, RV first. Measure from the endocardium to the septum, perpendicular to the septum, on axial or four-chamber images.",
      error: rvLvError(form.rvLv), note: "rv" in diameters ? `RV/LV ${rvLvRatioText(diameters.rv, diameters.lv)}` : undefined,
    },
    {
      kind: "choice", id: "rv", label: "RV/LV ratio", options: PERADS_RV, required: required.rv, value: form.rv, onChange: pick("rv"),
      hint: "Filled in from the diameters. With RV hypertrophy and no prior imaging, note that the enlargement may be long-standing.",
    },
    {
      kind: "choice", id: "thrombus", label: "Right heart thrombus", options: PERADS_THROMBUS, required: true, value: form.thrombus, onChange: pick("thrombus"),
      hint: "Right atrium or right ventricle. Tell it apart from trabeculation and mixing artifact.",
    },
  );
  if (form.thrombus === "yes")
    rows.push({
      kind: "choice", id: "crossesPfo", label: "Crosses a patent foramen ovale", options: YES_NO, value: form.crossesPfo, onChange: pick("crossesPfo"),
    });
  rows.push({
    kind: "multi", id: "signs", label: "Other signs", options: PERADS_SIGNS, values: form.signs,
    hint: "These do not change the category.",
    onToggle: (value) => {
      const sign = value as PeradsSign;
      update({ signs: form.signs.includes(sign) ? form.signs.filter((s) => s !== sign) : [...form.signs, sign] });
    },
  });
  return rows;
}

/** Keeps the typed diameters and the chosen ratio from contradicting each other: the later entry wins. */
function matchRv(form: PeradsForm, patch: Partial<PeradsForm>): PeradsForm {
  const next = { ...form, ...patch };
  const read = readRvLv(next.rvLv);
  const measured = "rv" in read ? (isRvEnlarged(read.rv, read.lv) ? "yes" : "no") : "";
  if (patch.rvLv !== undefined) return patch.rvLv.trim() === form.rvLv.trim() ? next : { ...next, rv: measured };
  if (patch.rv !== undefined && patch.rv !== measured) return { ...next, rvLv: "" };
  return next;
}

/** Reducer of the form. An answer whose row has gone is cleared. */
export const editForm = (form: PeradsForm, patch: Partial<PeradsForm>): PeradsForm =>
  keepShown(matchRv(form, patch), createBlankForm(), (f) => studyRows(f, () => {}), {
    clotDetails: ["clotDetails"], exceptionDetails: ["exceptionDetails"], crossesPfo: ["crossesPfo"],
  });
