import type { RadsRow } from "@/components/rads/workspace/types";
import { LIRADS_SEGMENTS } from "@/lib/rads/lirads";
import { checkMm } from "@/lib/rads/liradsExtRows";
import {
  CHANGE_OPTIONS, MASSLIKE_OPTIONS, TRA_EXCLUSIONS, TRA_TREATMENTS, isExamExclusion, traAlgorithm, traAncillaryApplies, traUpgradeEligible,
  type AncillaryState, type TraExclusion, type TraTreatment,
} from "@/lib/rads/liradsTra";
import { keepShown } from "@/components/rads/workspace/keepShown";
import { PRETREATMENT_CATEGORIES, createTraLesion, type TraLesion, type TraReportState } from "../report/types";

const SEGMENTS = LIRADS_SEGMENTS.filter((s) => s.value).map((s) => ({ value: s.value, label: s.value }));

const PRESENCE = [
  { value: "absent", label: "Absent" },
  { value: "present", label: "Present" },
];
const PRESENCE_OVER_TIME = [
  { value: "absent", label: "Absent" },
  { value: "present", label: "Present, not increased" },
  { value: "new_or_increased", label: "New or increased" },
];

/** Input rows of one treated lesion. Rows that cannot change the category or the report are left out. */
export function lesionRows(
  state: TraReportState,
  lesion: TraLesion,
  update: (patch: Partial<TraLesion>) => void,
  /** Changes what applies to the patient or the exam, and optionally the lesion with it. */
  updateExam: (patch: Partial<TraReportState>, lesion?: Partial<TraLesion>) => void,
): RadsRow[] {
  const algorithm = traAlgorithm(lesion.treatment);
  const input = { ...lesion, modality: state.modality, combinedSystemic: state.combinedSystemic };
  /** Passes the chosen value on; the options come from the engine, so the value is one of its own. */
  const set = <K extends keyof TraLesion>(key: K) => (value: string) => update({ [key]: value } as Partial<TraLesion>);

  const exclusion: RadsRow = {
    kind: "choice", id: "exclusion", label: "Do not apply if", options: TRA_EXCLUSIONS, value: state.exclusion || lesion.exclusion,
    onChange: (value) => {
      const reason = value as TraExclusion;
      if (isExamExclusion(reason)) updateExam({ exclusion: reason }, { exclusion: "" });
      else updateExam({ exclusion: "" }, { exclusion: reason });
    },
  };
  const segment: RadsRow = {
    kind: "choice", id: "segment", label: "Segment", options: SEGMENTS, value: lesion.segment, onChange: set("segment"),
  };
  if (state.exclusion) return [exclusion];
  if (lesion.exclusion) return [exclusion, segment];

  const rows: RadsRow[] = [
    {
      kind: "choice", id: "treatment", label: "Treatment", required: true,
      options: TRA_TREATMENTS.map((t) => ({ value: t.value, label: t.short })), value: lesion.treatment,
      onChange: (value) => {
        const treatment = value as TraTreatment;
        // The ancillary answers mean something else in the other algorithm.
        const keep = traAlgorithm(treatment) === algorithm;
        update({ treatment, ...(keep ? {} : { diffusionRestriction: "", t2Hyperintensity: "", applyUpgrade: false }) });
      },
      toggles: [{ label: "On systemic therapy as well", checked: state.combinedSystemic, onChange: () => updateExam({ combinedSystemic: !state.combinedSystemic }) }],
    },
    {
      kind: "choice", id: "enhancement", label: "Masslike enhancement", required: true,
      options: MASSLIKE_OPTIONS.map(({ value, label }) => ({ value, label })), value: lesion.enhancement, onChange: set("enhancement"),
      hint: MASSLIKE_OPTIONS.find((o) => o.value === (lesion.enhancement || "present"))!.desc,
    },
  ];

  if (lesion.enhancement === "present" || lesion.enhancement === "uncertain") {
    const decides = algorithm === "radiation" && lesion.enhancement === "present";
    // After radiation, a change of enhancement that may not be there cannot be judged.
    if (algorithm !== "radiation" || decides) {
      rows.push({
        kind: "choice", id: "change", label: "Change since prior", required: decides, options: CHANGE_OPTIONS,
        value: lesion.change, onChange: set("change"),
        hint: decides ? "On the first scan after treatment, compare with the pretreatment scan. If there is none or the change is unclear, choose unsure." : undefined,
      });
    }
    rows.push(
      {
        kind: "text", id: "size", label: "Enhancing size (mm)", placeholder: "e.g. 15", value: lesion.sizeMm, onChange: set("sizeMm"),
        hint: "Longest dimension, without the nonenhancing areas.", ...checkMm(lesion.sizeMm),
      },
    );
  }

  if (traAncillaryApplies(input)) {
    const options = algorithm === "radiation" ? PRESENCE_OVER_TIME : PRESENCE;
    const hint = algorithm === "radiation"
      ? "In the area of the stable or decreased enhancement."
      : "In the area of the uncertain enhancement.";
    const feature = (key: "diffusionRestriction" | "t2Hyperintensity", label: string): RadsRow => ({
      kind: "choice", id: key, label, options, hint, value: lesion[key],
      onChange: (value) => update({ [key]: value as AncillaryState }),
    });
    rows.push(feature("diffusionRestriction", "Diffusion restriction"), feature("t2Hyperintensity", "Mild-moderate T2 hyperintensity"));
    if (traUpgradeEligible(input)) {
      rows.push({
        kind: "choice", id: "upgrade", label: "Upgrade", fixed: true,
        options: [{ value: "keep", label: "Keep the category" }, { value: "upgrade", label: "Upgrade to LR-TR Viable" }],
        value: lesion.applyUpgrade ? "upgrade" : "keep", onChange: (value) => update({ applyUpgrade: value === "upgrade" }),
        hint: "Optional, at the reader's discretion.",
      });
    }
  }

  rows.push(
    segment,
    {
      kind: "choice", id: "pretreatment", label: "Category before treatment", value: lesion.pretreatmentCategory,
      options: PRETREATMENT_CATEGORIES.map((c) => ({ value: c, label: c })), onChange: set("pretreatmentCategory"),
    },
    {
      kind: "text", id: "pretreatmentSize", label: "Size before treatment (mm)", placeholder: "e.g. 15",
      value: lesion.pretreatmentSizeMm, onChange: set("pretreatmentSizeMm"), ...checkMm(lesion.pretreatmentSizeMm),
    },
    exclusion,
  );
  return rows;
}

const noop = () => {};

/**
 * The lesion without answers to questions that are not on the screen. A reason not to apply the algorithm
 * hides the whole form; the answers are kept for when it is taken back, and the report leaves them out.
 */
export const shownLesion = (state: TraReportState, lesion: TraLesion): TraLesion =>
  keepShown(lesion, createTraLesion(lesion.id), (l) => lesionRows({ ...state, exclusion: "" }, { ...l, exclusion: "" }, noop, noop), {
    change: ["change"], size: ["sizeMm"], diffusionRestriction: ["diffusionRestriction"], t2Hyperintensity: ["t2Hyperintensity"],
    upgrade: ["applyUpgrade"],
  });

/** The exam with every lesion as shown. The list stays the same object when no answer is cleared, as moving between lesions changes no finding. */
export const shownExam = (state: TraReportState): TraReportState => {
  const lesions = state.lesions.map((l) => shownLesion(state, l));
  return lesions.some((l, i) => l !== state.lesions[i]) ? { ...state, lesions } : state;
};
