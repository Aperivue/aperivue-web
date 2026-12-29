import type { RadsRow } from "@/components/rads/workspace/types";
import { keepShown } from "@/components/rads/workspace/keepShown";
import {
  cradsC3Findings, cradsQuestions, CRADS_DIVERTICULAR, CRADS_EXTRACOLONIC, CRADS_MORPHOLOGIES, CRADS_POLYP_COUNTS, CRADS_POLYPS, CRADS_QUALITIES,
} from "@/lib/rads/crads";
import {
  BENIGN_COLONIC_FINDINGS, COLON_SEGMENTS, createBlankForm, MEASURED_ON, polypSizeError, toReport,
  type BenignColonicFinding, type CradsForm,
} from "../report/types";

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

/** Input rows of the study. One C and one E category are given for the whole study. */
export function examRows(form: CradsForm, update: (patch: Partial<CradsForm>) => void): RadsRow[] {
  const input = toReport(form);
  const ask = cradsQuestions(input);
  // With a C3 finding the smaller findings no longer decide the category.
  const open = cradsC3Findings(input).length === 0;
  const pick = (key: keyof CradsForm) => (value: string) => update({ [key]: value });
  const segment = (id: "massSegment" | "polypSegment" | "subepithelialSegment" | "diverticularSegment", label: string): RadsRow =>
    ({ kind: "choice", id, label, options: COLON_SEGMENTS, value: form[id], onChange: pick(id) });

  const rows: RadsRow[] = [
    {
      kind: "choice", id: "quality", label: "Study quality", options: CRADS_QUALITIES, required: true, value: form.quality, onChange: pick("quality"),
      hint: "If a segment is collapsed because of suspected myochosis coli, select Adequate and enter it as a mass-like diverticular area.",
    },
    {
      kind: "choice", id: "malignantMass", label: "Malignant-appearing mass", options: YES_NO, required: true, value: form.malignantMass, onChange: pick("malignantMass"),
      hint: "For example, a mass that narrows the lumen or extends outside the colon.",
    },
  ];
  if (form.malignantMass === "yes") rows.push(segment("massSegment", "Mass location"));
  rows.push({
    kind: "choice", id: "polyps", label: "Polyps", options: CRADS_POLYPS, required: true, value: form.polyps, onChange: pick("polyps"),
  });
  if (ask.polypMm)
    rows.push({
      kind: "text", id: "polypSize", label: "Largest polyp (mm)", placeholder: "e.g. 8", required: true, value: form.polypSize, onChange: pick("polypSize"),
      hint: "Largest single dimension of the polyp head, without the stalk.", error: polypSizeError(form),
    });
  if (ask.polypCount)
    rows.push({
      kind: "choice", id: "polypCount", label: "Number of 6–9 mm polyps", options: CRADS_POLYP_COUNTS, required: open, value: form.polypCount, onChange: pick("polypCount"),
    });
  if (ask.grownC2a)
    rows.push({
      kind: "choice", id: "grownC2a", label: "Growth of a previous C2a polyp", options: YES_NO, required: open, value: form.grownC2a, onChange: pick("grownC2a"),
      hint: "Select Yes only for unequivocal growth. Select No if there was no such polyp. C2 in the 2005 version counts as C2a.",
    });
  if (ask.morphology)
    rows.push(
      {
        kind: "choice", id: "morphology", label: "Morphology", options: CRADS_MORPHOLOGIES, required: ask.morphologyRequired, value: form.morphology, onChange: pick("morphology"),
      },
      segment("polypSegment", "Polyp location"),
      { kind: "choice", id: "measuredOn", label: "Measured on", options: MEASURED_ON, value: form.measuredOn, onChange: pick("measuredOn") },
    );
  rows.push({
    kind: "choice", id: "subepithelial", label: "Subepithelial lesion ≥10 mm", options: YES_NO, required: open, value: form.subepithelial, onChange: pick("subepithelial"),
    hint: "Do not count a lipoma. Enter a smaller lesion as a polyp.",
  });
  if (form.subepithelial === "yes") rows.push(segment("subepithelialSegment", "Subepithelial lesion location"));
  rows.push({
    kind: "choice", id: "diverticular", label: "Mass-like diverticular area", options: CRADS_DIVERTICULAR, required: true, value: form.diverticular, onChange: pick("diverticular"),
    // The C0 row of the ACR table makes an exception for a segment collapsed by suspected myochosis coli.
    hint: form.quality === "insufflation" && (form.diverticular === "likely_benign" || form.diverticular === "uncertain")
      ? "If this area is the only collapsed segment, select Adequate for the study quality. The category is then C2b, not C0."
      : "Severe myochosis coli, muscular hypertrophy or stricture. Preserved haustra and smooth mucosa suggest a benign cause.",
  });
  if (form.diverticular !== "" && form.diverticular !== "none") rows.push(segment("diverticularSegment", "Diverticular area location"));
  rows.push(
    {
      kind: "multi", id: "benign", label: "Benign colonic findings", options: BENIGN_COLONIC_FINDINGS, values: form.benign,
      onToggle: (value) => {
        const finding = value as BenignColonicFinding;
        update({ benign: form.benign.includes(finding) ? form.benign.filter((b) => b !== finding) : [...form.benign, finding] });
      },
    },
    {
      kind: "choice", id: "extracolonic", label: "Extracolonic category", options: CRADS_EXTRACOLONIC, value: form.extracolonic, onChange: pick("extracolonic"),
      hint: "Choose the category of the most important extracolonic finding. The calculator does not assign it.",
    },
    {
      kind: "text", id: "extracolonicFindings", label: "Extracolonic findings", placeholder: "e.g. Bosniak III cyst in the left kidney", prose: true,
      value: form.extracolonicFindings, onChange: pick("extracolonicFindings"),
    },
  );
  return rows;
}

/** Reducer of the form. An answer whose row has gone is cleared. */
export const editForm = (form: CradsForm, patch: Partial<CradsForm>): CradsForm =>
  keepShown({ ...form, ...patch }, createBlankForm(), (f) => examRows(f, () => {}), {
    massSegment: ["massSegment"], polypSize: ["polypSize"], polypCount: ["polypCount"], grownC2a: ["grownC2a"], morphology: ["morphology"],
    polypSegment: ["polypSegment"], measuredOn: ["measuredOn"], subepithelialSegment: ["subepithelialSegment"], diverticularSegment: ["diverticularSegment"],
  });
