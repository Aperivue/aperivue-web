import type { RadsRow } from "@/components/rads/workspace/types";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import {
  bosniakQuestions, bosniakRequired, BOSNIAK_APPLICABILITY, BOSNIAK_CALCIFICATIONS, BOSNIAK_CONTENTS, BOSNIAK_EXAMS,
  BOSNIAK_NONENHANCING_SEPTA, BOSNIAK_PROTRUSIONS, BOSNIAK_SEPTA_COUNTS, BOSNIAK_SEPTA_THICKNESS, BOSNIAK_WALLS, type BosniakExam,
} from "@/lib/rads/bosniak";
import { KIDNEY_LEVELS, KIDNEY_SIDES, type BosniakMass } from "../report/types";

interface Handlers {
  setExam?: (exam: BosniakExam) => void;
  update?: (patch: Partial<BosniakMass>) => void;
  size?: SizeCheck;
}

/** Input rows of one mass, after the row on the exam, which holds for all masses. */
export function massRows(mass: BosniakMass, exam: BosniakExam, { setExam, update, size }: Handlers): RadsRow[] {
  // Any size will do here: it changes no question.
  const input = { ...mass, exam, sizeMm: null };
  const ask = bosniakQuestions(input);
  const required = bosniakRequired(input);
  const kind = exam === "mri_protocol" ? "mri" : "ct";
  const pick = (key: keyof BosniakMass) => (value: string) => update?.({ [key]: value });

  const rows: RadsRow[] = [
    {
      kind: "choice", id: "exam", label: "Exam", options: BOSNIAK_EXAMS, required: true, value: exam,
      hint: "A renal mass protocol has images before and after contrast. Changing the exam clears the findings of every mass.",
      onChange: (v) => setExam?.(v as BosniakExam),
    },
    {
      kind: "choice", id: "applicability", label: "Mass type", options: BOSNIAK_APPLICABILITY, required: true, value: mass.applicability,
      hint: "An ill-defined border or a thick solid rim suggests necrosis in a solid mass.", onChange: pick("applicability"),
    },
    { kind: "choice", id: "side", label: "Kidney", options: KIDNEY_SIDES, value: mass.side, onChange: pick("side") },
    { kind: "choice", id: "level", label: "Location", options: KIDNEY_LEVELS, value: mass.level, onChange: pick("level") },
    {
      kind: "text", id: "size", label: "Size (mm)", placeholder: "e.g. 24 or 24 18", required: required.size, value: mass.size, ...size,
      hint: "Size does not change the class. It is needed for a hyperattenuating mass, because MRI is advised above 3 cm.",
      onChange: pick("size"),
    },
  ];
  if (ask.contents && exam !== "")
    rows.push({
      kind: "choice", id: "contents", label: exam.startsWith("ct") ? "Attenuation" : "Signal", options: BOSNIAK_CONTENTS[exam],
      required: required.contents, value: mass.contents, onChange: pick("contents"),
      hint: ask.structure || mass.contents === "too_small"
        ? "Describe the fluid between the septa. Enhancement is clearly visible, or ≥20 HU on CT or ≥15% on MRI."
        : "Homogeneous here means a thin smooth wall, no septa and no calcification.",
    });
  if (!ask.structure) return rows;
  rows.push(
    {
      kind: "choice", id: "protrusion", label: "Enhancing protrusion", options: BOSNIAK_PROTRUSIONS, required: required.protrusion,
      value: mass.protrusion, onChange: pick("protrusion"),
      hint: "Measure perpendicular to the wall or septum, without its thickness. If it bulges on both sides, add the two heights.",
    },
    {
      kind: "choice", id: "wall", label: "Wall", options: BOSNIAK_WALLS, required: required.structure, value: mass.wall, onChange: pick("wall"),
      hint: kind === "mri" ? "Do not measure the wall or septa on T2-weighted images." : undefined,
    },
    {
      kind: "choice", id: "enhancingSepta", label: "Enhancing septa", options: BOSNIAK_SEPTA_COUNTS, required: required.structure,
      value: mass.enhancingSepta, onChange: pick("enhancingSepta"),
    },
  );
  if (ask.septaThickness)
    rows.push({
      kind: "choice", id: "septaThickness", label: "Thickest enhancing septum", options: BOSNIAK_SEPTA_THICKNESS, required: required.structure,
      value: mass.septaThickness, onChange: pick("septaThickness"),
    });
  rows.push(
    {
      kind: "choice", id: "nonenhancingSepta", label: "Nonenhancing septa", options: BOSNIAK_NONENHANCING_SEPTA[kind],
      required: required.structure, value: mass.nonenhancingSepta, onChange: pick("nonenhancingSepta"),
    },
    {
      kind: "choice", id: "calcification", label: "Calcification", options: BOSNIAK_CALCIFICATIONS[kind], required: required.structure,
      value: mass.calcification, onChange: pick("calcification"),
      hint: kind === "mri" ? "MRI is insensitive to calcification. Use a CT if there is one." : undefined,
    },
  );
  return rows;
}
