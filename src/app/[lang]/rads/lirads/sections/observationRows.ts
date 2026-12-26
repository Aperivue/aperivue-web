import type { RadsRow } from "@/components/rads/workspace/types";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import {
  ANCILLARY_BENIGN_OPTIONS,
  ANCILLARY_MALIGNANCY_OPTIONS,
  APHE_OPTIONS,
  DIAGNOSTIC_QUALITY_OPTIONS,
  LIRADS_SEGMENTS,
  LRM_FEATURE_OPTIONS,
  WASHOUT_OPTIONS,
  isEvaluable,
  type LiradsContrastAgent,
  type LiradsModality,
} from "@/lib/rads/lirads";
import type { LiradsObservation } from "../report/types";

/** Keys follow the segment numbers: IVa is on 4 and IVb on 9. */
const SEGMENT_KEYS: Record<string, string> = { I: "1", II: "2", III: "3", IVa: "4", IVb: "9", V: "5", VI: "6", VII: "7", VIII: "8" };
const SEGMENTS = LIRADS_SEGMENTS.filter((s) => s.value !== "").map(({ value }) => ({ value, label: value, key: SEGMENT_KEYS[value] }));

const BENIGNITY = [
  { value: "definite", label: "Definitely benign (LR-1)" },
  { value: "probable", label: "Probably benign (LR-2)" },
];

const MAJOR = [
  { value: "enhancingCapsule", label: "Enhancing capsule" },
  { value: "thresholdGrowth", label: "Threshold growth (≥50% in ≤6 months)" },
];

/** Input rows of one observation. Features that the modality or agent cannot show are left out. */
export function observationRows(
  o: LiradsObservation,
  modality: LiradsModality,
  agent: LiradsContrastAgent,
  update: (patch: Partial<LiradsObservation>) => void,
  size: SizeCheck,
): RadsRow[] {
  /** Options of a feature group, and the row fields that read and switch them. */
  function features<K extends string>(
    options: { key: K; label: string; needs?: "mri" | "hba" }[],
    values: Record<K, boolean>,
    save: (values: Record<K, boolean>) => void,
  ) {
    const usable = options.filter((f) => isEvaluable(f, modality, agent));
    return {
      options: usable.map((f) => ({ value: f.key, label: f.label })),
      values: usable.filter((f) => values[f.key]).map((f) => f.key),
      onToggle: (key: string) => save({ ...values, [key]: !values[key as K] }),
    };
  }

  // These settle the category before the diagnostic table is read.
  const settled = o.tumorInVein || o.benignity !== "" || o.diagnosticQuality === "nondiagnostic";
  return [
    {
      kind: "choice", id: "segment", label: "Segment", options: SEGMENTS, value: o.segment,
      onChange: (v) => update({ segment: v as LiradsObservation["segment"] }),
    },
    {
      kind: "text", id: "size", label: "Size (mm)", placeholder: "e.g. 18", required: !settled, value: o.sizeMm, ...size,
      onChange: (sizeMm) => update({ sizeMm }),
    },
    {
      kind: "choice", id: "aphe", label: "APHE", required: !settled, value: o.aphe,
      options: APHE_OPTIONS.map(({ value, label }) => ({ value, label })),
      onChange: (v) => update({ aphe: v as LiradsObservation["aphe"] }),
    },
    {
      kind: "choice", id: "washout", label: "Nonperipheral washout", required: !settled, value: o.washout, options:
        WASHOUT_OPTIONS.map(({ value, label }) => ({ value, label })),
      hint: agent === "hba" && o.washout === "delayed"
        ? "With a hepatobiliary agent, hypointensity in the transitional phase is not washout. Record it under Ancillary Features."
        : undefined,
      onChange: (v) => update({ washout: v as LiradsObservation["washout"] }),
    },
    {
      kind: "multi", id: "major", label: "Other major features", options: MAJOR,
      values: MAJOR.filter((m) => o[m.value as "enhancingCapsule" | "thresholdGrowth"]).map((m) => m.value),
      onToggle: (v) =>
        update(v === "enhancingCapsule" ? { enhancingCapsule: !o.enhancingCapsule } : { thresholdGrowth: !o.thresholdGrowth }),
    },
    {
      kind: "multi", id: "lrm", label: "LR-M features", folded: true,
      ...features(LRM_FEATURE_OPTIONS, o.lrm, (lrm) => update({ lrm })),
      hint: "Any targetoid feature assigns LR-M. Nontargetoid features assign LR-M only when LR-5 criteria are not met.",
    },
    {
      kind: "multi", id: "malignancy", label: "Ancillary, favoring malignancy", folded: true,
      ...features(ANCILLARY_MALIGNANCY_OPTIONS, o.ancillaryMalignancy, (ancillaryMalignancy) => update({ ancillaryMalignancy })),
      hint: "Upgrades by one category, never to LR-5. With features of both kinds there is no adjustment.",
    },
    {
      kind: "multi", id: "benign", label: "Ancillary, favoring benignity", folded: true,
      ...features(ANCILLARY_BENIGN_OPTIONS, o.ancillaryBenign, (ancillaryBenign) => update({ ancillaryBenign })),
      hint: "Downgrades by one category, LR-5 included. With features of both kinds there is no adjustment.",
    },
    {
      kind: "choice", id: "benignity", label: "Benign diagnosis or tumor in vein", options: BENIGNITY, value: o.benignity,
      onChange: (v) => update({ benignity: v as LiradsObservation["benignity"] }),
      toggles: [{
        label: "Definite tumor in vein (LR-TIV)", checked: o.tumorInVein,
        onChange: () => update({ tumorInVein: !o.tumorInVein }),
      }],
      hint: o.benignity
        ? "A benign diagnosis is assigned before LR-M and the diagnostic table, so it overrides APHE, washout, and LR-M features."
        : undefined,
    },
    {
      kind: "choice", id: "quality", label: "Diagnostic quality", fixed: true, value: o.diagnosticQuality,
      options: DIAGNOSTIC_QUALITY_OPTIONS.map(({ value, label }) => ({ value, label })),
      onChange: (v) => update({ diagnosticQuality: v as LiradsObservation["diagnosticQuality"] }),
    },
  ];
}
