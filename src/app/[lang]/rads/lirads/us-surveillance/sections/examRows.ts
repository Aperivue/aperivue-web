import type { RadsRow } from "@/components/rads/workspace/types";
import { LIRADS_SEGMENTS } from "@/lib/rads/lirads";
import { checkMm } from "@/lib/rads/liradsExtRows";
import { maxSize } from "@/lib/rads/measure";
import {
  US_AFP_DEFINITION, US_AFP_OPTIONS, US_FOLLOW_UPS, US_OBSERVATIONS, US_POPULATIONS, US_VIS_C_CONTEXTS, US_VIS_SCORES, parseAfp, resolveAfp,
  type UsAfp, type UsObservation,
} from "@/lib/rads/liradsUs";
import { keepShown } from "@/components/rads/workspace/keepShown";
import { initialUsState, type UsReportState } from "../report/types";

const SEGMENTS = LIRADS_SEGMENTS.filter((s) => s.value).map((s) => ({ value: s.value, label: s.value }));
const labels = (options: readonly { value: string; label: string }[]) => options.map(({ value, label }) => ({ value, label }));

const decidedByValue = (afpValue: string) => resolveAfp("", parseAfp(afpValue)) === "positive";

/** Input rows of the exam. Rows that cannot change the category, the recommendation or the report are left out. */
export function examRows(state: UsReportState, update: (patch: Partial<UsReportState>) => void): RadsRow[] {
  const set = <K extends keyof UsReportState>(key: K) => (value: string) => update({ [key]: value } as Partial<UsReportState>);
  const size = maxSize(state.sizeMm, "mm");
  const { observation, newThrombus } = state;
  const afpValue = parseAfp(state.afpValue);
  const afp = resolveAfp(state.afp, afpValue);

  const population: RadsRow = {
    kind: "choice", id: "population", label: "HCC risk", options: US_POPULATIONS, value: state.population, onChange: set("population"),
  };
  if (state.population === "not_high_risk") return [population];

  const rows: RadsRow[] = [{
    kind: "choice", id: "observation", label: "Observation", options: labels(US_OBSERVATIONS), value: observation,
    onChange: (value) => {
      const next = value as UsObservation;
      // A benign observation is another one than a suspicious one: its size and description do not carry over.
      const other = next !== observation && (next === "benign_only" || observation === "benign_only");
      update({ observation: next, ...(next !== observation ? { followUp: "" } : {}), ...(other ? { sizeMm: "", segment: "", description: "" } : {}) });
    },
    // A new thrombus settles the category on its own.
    required: !newThrombus,
    hint: US_OBSERVATIONS.find((o) => o.value === (observation || "not_benign"))!.desc,
    toggles: [{ label: "New thrombus in a portal or hepatic vein", checked: newThrombus, onChange: () => update({ newThrombus: !newThrombus }) }],
  }];

  if (observation !== "" && observation !== "none") {
    rows.push({
      kind: "text", id: "size", label: "Size (mm)", placeholder: "e.g. 8", value: state.sizeMm, onChange: set("sizeMm"),
      required: observation === "not_benign" && !newThrombus, ...checkMm(state.sizeMm),
      hint: observation === "distortion" ? "Largest diameter. Below 10 mm, distortion does not meet its definition." : undefined,
    });
    if (observation !== "benign_only" && size !== null && size < 10) {
      rows.push({
        kind: "choice", id: "followUp", label: "Follow-up of US-2", options: US_FOLLOW_UPS, value: state.followUp, onChange: set("followUp"),
      });
    }
  }

  rows.push({
    kind: "choice", id: "vis", label: "Visualization", options: labels(US_VIS_SCORES), value: state.vis, onChange: set("vis"), required: true,
    hint: US_VIS_SCORES.find((o) => o.value === state.vis)?.desc,
  });
  if (state.vis === "C") {
    rows.push({
      kind: "choice", id: "visC", label: "VIS-C before or risk", options: labels(US_VIS_C_CONTEXTS), value: state.visCContext,
      onChange: set("visCContext"), hint: US_VIS_C_CONTEXTS.find((o) => o.value === "risk_factor")!.desc,
    });
  }
  rows.push(
    {
      kind: "choice", id: "afp", label: "AFP", options: US_AFP_OPTIONS, value: afp, hint: US_AFP_DEFINITION,
      // The value decides from 20 ng/mL on, so no other answer is stored behind it.
      onChange: (value) => { if (!decidedByValue(state.afpValue)) update({ afp: value as UsAfp }); },
    },
    {
      kind: "text", id: "afpValue", label: "AFP value (ng/mL)", placeholder: "e.g. 4.2", value: state.afpValue,
      onChange: (afpValue) => update({ afpValue, ...(decidedByValue(afpValue) ? { afp: "" } : {}) }),
      error: state.afpValue.trim() && !afpValue ? "Not read as a value in ng/mL. Enter one number." : undefined,
      note: afp !== state.afp ? "A value of 20 ng/mL or more counts as positive." : undefined,
    },
  );
  if (observation !== "" && observation !== "none") {
    rows.push({ kind: "choice", id: "segment", label: "Segment", options: SEGMENTS, value: state.segment, onChange: set("segment") });
  }
  rows.push(population);
  return rows;
}

/**
 * The exam without answers to questions that are not on the screen. "Not at high risk" hides the whole form;
 * the answers are kept for when it is taken back, and the report leaves them out.
 */
export const shownExam = (state: UsReportState): UsReportState =>
  keepShown(state, initialUsState(), (s) => examRows({ ...s, population: "" }, () => {}), {
    size: ["sizeMm"], followUp: ["followUp"], visC: ["visCContext"], segment: ["segment", "description"],
  });
