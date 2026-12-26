import type { RadsRow } from "@/components/rads/workspace/types";
import { keepShown } from "@/components/rads/workspace/keepShown";
import {
  CTP_RESULTS,
  HRP_FEATURES,
  ISCHEMIA_MISMATCHES,
  ISCHEMIA_TESTS,
  PLAQUE_VISUALS,
  PRESENTATIONS,
  STENOSES,
  isAbnormalIschemia,
  type HrpFeature,
} from "@/lib/rads/cadrads";
import { EMPTY_CADRADS_REPORT, numberError, toCadradsInput, type CadradsReportState } from "../report/types";

const YES_NO = [
  { value: "no", label: "No" },
  { value: "yes", label: "Yes" },
];

/** The state field asks whether a segment is unreadable, so a readable study is its "no". */
const READABLE = [
  { value: "no", label: "Yes, all readable" },
  { value: "yes", label: "No, at least one is not" },
];

const HRP_OPTIONS = HRP_FEATURES.map((f) => ({ value: f.key, label: f.label, desc: f.desc }));

const MODIFIERS = [
  { value: "stent", label: "S: coronary stent" },
  { value: "graft", label: "G: bypass graft" },
  { value: "exception", label: "E: non-atherosclerotic abnormality", desc: "dissection, anomalous origin, aneurysm, vasculitis, fistula, extrinsic compression" },
] as const;

/** Input rows of one study. */
export function cadradsRows(state: CadradsReportState, update: (patch: Partial<CadradsReportState>) => void): RadsRow[] {
  const { stenosis, leftMain, ischemiaTest, hrp } = state;
  const severe = stenosis === "70-99";
  const features = HRP_FEATURES.filter((f) => hrp[f.key]).map((f) => f.key);
  /** Selecting a chosen option again passes "", which every one of these fields accepts. */
  const set = (key: keyof CadradsReportState) => (value: string) => update({ [key]: value });

  const rows: RadsRow[] = [
    {
      kind: "choice", id: "presentation", label: "Clinical presentation", options: PRESENTATIONS, value: state.presentation,
      onChange: set("presentation"), hint: "Selects the management table. The code does not depend on it.",
    },
    {
      kind: "choice", id: "stenosis", label: "Most severe stenosis", options: STENOSES, required: true, value: stenosis,
      onChange: set("stenosis"),
      hint: "Grade vessels wider than 1.5 mm, stents and grafts included. With a bypass graft, leave out the native segments proximal to its anastomosis.",
      toggles: severe ? [{ id: "over90", label: "Stenosis > 90%", checked: state.over90, onChange: () => update({ over90: !state.over90 }) }] : [],
    },
  ];
  if (stenosis !== "unreadable")
    rows.push({
      kind: "choice", id: "readable", label: "Every segment > 1.5 mm readable?", options: READABLE, required: true,
      value: state.nonDiagnosticSegment, onChange: set("nonDiagnosticSegment"),
    });
  if (severe || stenosis === "50-69")
    rows.push({
      kind: "choice", id: "leftMain", label: "Left main stenosis ≥ 50%?", options: YES_NO, required: true, value: leftMain, onChange: set("leftMain"),
    });
  if (severe && leftMain === "no")
    rows.push({
      kind: "choice", id: "threeVessel", label: "Stenosis ≥ 70% in all three vessels?", options: YES_NO, required: true,
      value: state.threeVessel, onChange: set("threeVessel"),
    });
  if (stenosis !== "" && stenosis !== "0" && stenosis !== "unreadable")
    rows.push({ kind: "text", id: "location", label: "Location", prose: true, placeholder: "e.g. proximal LAD", value: state.location, onChange: set("location") });

  rows.push(
    {
      kind: "choice", id: "plaque", label: "Plaque burden", options: PLAQUE_VISUALS, value: state.plaqueVisual,
      required: state.sis.trim() === "", onChange: set("plaqueVisual"),
      hint: "Count calcified and non-calcified plaque, in native vessels and grafts. With more than one method, the most severe P is used.",
    },
    {
      kind: "text", id: "cac", label: "Calcium score", placeholder: "Optional", value: state.cac, onChange: set("cac"), error: numberError("cac", state.cac),
      hint: "Needs a visual estimate or SIS beside it, because it misses non-calcified plaque.",
    },
    { kind: "text", id: "sis", label: "SIS, 0–16", placeholder: "Optional", value: state.sis, onChange: set("sis"), error: numberError("sis", state.sis) },
    {
      kind: "multi", id: "hrp", label: "High-risk plaque features", options: HRP_OPTIONS, values: features,
      onToggle: (v) => update({ hrp: { ...hrp, [v]: !hrp[v as HrpFeature] } }),
      hint: features.length === 1 ? "One feature: HRP is not added." : "HRP is added when one plaque shows two or more.",
    },
    {
      kind: "choice", id: "ischemiaTest", label: "CT ischemia test", options: ISCHEMIA_TESTS, value: ischemiaTest,
      onChange: set("ischemiaTest"), hint: ischemiaTest ? undefined : "Leave empty if none was done.",
    },
  );
  if (ischemiaTest === "ctffr")
    rows.push({
      kind: "text", id: "ctffr", label: "CT-FFR value", placeholder: "e.g. 0.78", required: true, value: state.ctffr, onChange: set("ctffr"),
      error: numberError("ctffr", state.ctffr), hint: "Value 1–2 cm distal to the stenosis. I+ applies to a vessel large enough for PCI.",
    });
  if (ischemiaTest === "ctp")
    rows.push({ kind: "choice", id: "ctp", label: "Stress CTP result", options: CTP_RESULTS, required: true, value: state.ctp, onChange: set("ctp") });
  if (isAbnormalIschemia(toCadradsInput(state)))
    rows.push({
      kind: "choice", id: "mismatch", label: "Abnormal result and stenosis", options: ISCHEMIA_MISMATCHES, fixed: true,
      value: state.ischemiaMismatch, onChange: set("ischemiaMismatch"),
    });
  rows.push({
    kind: "multi", id: "modifiers", label: "Other modifiers", options: MODIFIERS, values: MODIFIERS.filter((m) => state[m.value]).map((m) => m.value),
    onToggle: (v) => { const key = v as (typeof MODIFIERS)[number]["value"]; update({ [key]: !state[key] }); },
  });
  return rows;
}

/** The state without answers to questions that are not on the screen. */
export const shownAnswers = (state: CadradsReportState): CadradsReportState =>
  keepShown(state, EMPTY_CADRADS_REPORT, (s) => cadradsRows(s, () => {}), {
    readable: ["nonDiagnosticSegment"], leftMain: ["leftMain"], threeVessel: ["threeVessel"], over90: ["over90"], location: ["location"],
    ctffr: ["ctffr"], ctp: ["ctp"], mismatch: ["ischemiaMismatch"],
  });
