import type { RadsRow } from "@/components/rads/workspace/types";
import { LIRADS_SEGMENTS } from "@/lib/rads/lirads";
import { mmNote } from "@/lib/rads/liradsExtRows";
import { maxSize } from "@/lib/rads/measure";
import {
  CHANGE_OPTIONS, MASSLIKE_OPTIONS, TRA_EXCLUSIONS, TRA_TREATMENTS, traAlgorithm, traAncillaryApplies, traUpgradeEligible,
  type AncillaryState, type TraTreatment,
} from "@/lib/rads/liradsTra";
import { PRETREATMENT_CATEGORIES, type TraLesion, type TraReportState } from "../report/types";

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
  setSystemic: (on: boolean) => void,
): RadsRow[] {
  const algorithm = traAlgorithm(lesion.treatment);
  const input = { ...lesion, modality: state.modality, combinedSystemic: state.combinedSystemic };
  /** Passes the chosen value on; the options come from the engine, so the value is one of its own. */
  const set = <K extends keyof TraLesion>(key: K) => (value: string) => update({ [key]: value } as Partial<TraLesion>);

  const exclusion: RadsRow = {
    kind: "choice", id: "exclusion", label: "Do not apply if", options: TRA_EXCLUSIONS, value: lesion.exclusion, onChange: set("exclusion"),
  };
  if (lesion.exclusion) return [exclusion];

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
      toggles: [{ label: "On systemic therapy as well", checked: state.combinedSystemic, onChange: () => setSystemic(!state.combinedSystemic) }],
    },
    {
      kind: "choice", id: "enhancement", label: "Masslike enhancement", required: true,
      options: MASSLIKE_OPTIONS.map(({ value, label }) => ({ value, label })), value: lesion.enhancement, onChange: set("enhancement"),
      hint: MASSLIKE_OPTIONS.find((o) => o.value === (lesion.enhancement || "present"))!.desc,
    },
  ];

  if (lesion.enhancement === "present" || lesion.enhancement === "uncertain") {
    const decides = algorithm === "radiation" && lesion.enhancement === "present";
    rows.push(
      {
        kind: "choice", id: "change", label: "Change since prior", required: decides, options: CHANGE_OPTIONS,
        value: lesion.change, onChange: set("change"),
        hint: decides ? "If unsure, or without an earlier exam after treatment, choose unsure." : undefined,
      },
      {
        kind: "text", id: "size", label: "Enhancing size (mm)", placeholder: "e.g. 15", value: lesion.sizeMm, onChange: set("sizeMm"),
        hint: "Longest dimension, without the nonenhancing areas.", note: mmNote(maxSize(lesion.sizeMm)),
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
    { kind: "choice", id: "segment", label: "Segment", options: SEGMENTS, value: lesion.segment, onChange: set("segment") },
    {
      kind: "choice", id: "pretreatment", label: "Category before treatment", value: lesion.pretreatmentCategory,
      options: PRETREATMENT_CATEGORIES.map((c) => ({ value: c, label: c })), onChange: set("pretreatmentCategory"),
    },
    {
      kind: "text", id: "pretreatmentSize", label: "Size before treatment (mm)", placeholder: "e.g. 15",
      value: lesion.pretreatmentSizeMm, onChange: set("pretreatmentSizeMm"), note: mmNote(maxSize(lesion.pretreatmentSizeMm)),
    },
    exclusion,
  );
  return rows;
}
