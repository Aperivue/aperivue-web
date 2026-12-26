"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { nextNumber, useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { TRA_MODALITIES, traAncillaryApplies, type TraModality, type TraResult } from "@/lib/rads/liradsTra";
import { koreanLiradsExtText } from "@/lib/rads/liradsExtKo";
import { rowError, translateRows } from "@/lib/rads/liradsExtRows";
import { maxSize } from "@/lib/rads/measure";
import DetailFields from "../DetailFields";
import { generateTraImpression, generateTraReport, scoreTraLesion, traLine } from "./report/reportTextGenerator";
import { createTraLesion, initialTraState, type TraLesion, type TraReportState } from "./report/types";
import { lesionRows, shownLesion } from "./sections/lesionRows";

const noop = () => {};
const reducer = (state: TraReportState, patch: Partial<TraReportState>): TraReportState => {
  const next = { ...state, ...patch };
  return { ...next, lesions: next.lesions.map((l) => shownLesion(next, l)) };
};
const SETTINGS = {};
const english = (text: string) => text;

function resultView(result: TraResult | null, needsModality: boolean, t: (text: string) => string): RadsResultView | null {
  if (!result) return null;
  if (result.kind === "not_applicable") return { category: t("Not applicable"), advice: [t(result.reason)] };
  return {
    category: result.category,
    advice: [
      result.management,
      needsModality ? "Choose CT or MRI. On MRI, ancillary features can be entered." : "",
      result.upgradeAvailable ? "Ancillary features allow an optional upgrade to LR-TR Viable." : "",
      result.note ?? "",
    ].filter(Boolean).map(t),
    why: t(result.rationale),
  };
}

export default function TreatmentResponseCalculator({ lang }: { lang: "en" | "ko" }) {
  const t = lang === "ko" ? koreanLiradsExtText : english;
  const form = useRadsForm("lirads-tra", reducer, initialTraState, SETTINGS);
  const { state, dispatch } = form;
  const { lesions } = state;
  const lesion = lesions.find((l) => l.id === state.activeLesionId) ?? lesions[0];
  const excluded = state.exclusion || lesion.exclusion;
  const scored = lesions.map((l) => scoreTraLesion(state, l));
  const active = scored.find((s) => s.lesion === lesion)!;

  const update = (patch: Partial<TraLesion>) =>
    dispatch({ lesions: lesions.map((l) => (l === lesion ? { ...l, ...patch } : l)) });
  const updateExam = (patch: Partial<TraReportState>, own: Partial<TraLesion> = {}) =>
    dispatch({ ...patch, lesions: lesions.map((l) => (l === lesion ? { ...l, ...own } : l)) });
  const add = (from: Partial<TraLesion>) => {
    const fresh = createTraLesion(nextNumber(lesions));
    dispatch({ lesions: [...lesions, { ...fresh, ...from, id: fresh.id, label: fresh.label }], activeLesionId: fresh.id });
  };
  const remove = () => {
    const left = lesions.filter((l) => l !== lesion);
    const next = left.length > 0 ? left : [createTraLesion(nextNumber(lesions))];
    dispatch({ lesions: next, activeLesionId: next[0].id });
  };

  return (
    <RadsWorkspace
      slug="lirads-tra"
      form={form}
      modes={[{
        label: "Modality", options: TRA_MODALITIES, value: state.modality,
        onChange: (modality) => dispatch({ modality: modality as TraModality }),
      }]}
      items={scored.map(({ lesion: l, result }) => ({
        id: l.id,
        title: [!state.exclusion && l.segment && `S${l.segment}`, !state.exclusion && !l.exclusion && maxSize(l.sizeMm, "mm") && `${maxSize(l.sizeMm, "mm")} mm`].filter(Boolean).join(", ") || l.label,
        error: rowError(translateRows(lesionRows(state, l, noop, noop), t)),
        category: result?.kind === "category" ? result.category.replace("LR-TR ", "") : undefined,
      }))}
      activeId={lesion.id}
      onSelect={(activeLesionId) => dispatch({ activeLesionId })}
      addLabel={t("+ Add lesion")}
      onAdd={() => add({})}
      onDuplicate={() => add({ ...lesion, segment: "", sizeMm: "", pretreatmentSizeMm: "", applyUpgrade: false })}
      onRemove={remove}
      name={{ value: lesion.label, onChange: (label) => update({ label }) }}
      rows={translateRows(lesionRows(state, lesion, update, updateExam), t)}
      result={resultView(active.result, state.modality === "" && traAncillaryApplies({ ...lesion, modality: "mri_eca" }), t)}
      reports={{ line: traLine(active), impression: generateTraImpression(state), full: generateTraReport(state) }}
    >
      <DetailFields
        title={t("Lesion and exam details")}
        fields={[
          ...(excluded
            ? []
            : [{ label: t("Treatment date"), value: lesion.treatmentDate, onChange: (treatmentDate: string) => update({ treatmentDate }) }]),
          ...(lesion.enhancement === "not_assessable" && !excluded
            ? [{ label: t("Cause of the limitation"), value: lesion.limitation, onChange: (limitation: string) => update({ limitation }) }]
            : []),
          { label: t("Comparison"), value: state.comparison, onChange: (comparison) => dispatch({ comparison }) },
          { label: t("Other findings"), value: state.otherFindings, onChange: (otherFindings) => dispatch({ otherFindings }), multiline: true },
        ]}
      />
    </RadsWorkspace>
  );
}
