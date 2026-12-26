"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { koreanLiradsExtText } from "@/lib/rads/liradsExtKo";
import { rowError, translateRows } from "@/lib/rads/liradsExtRows";
import type { UsSurveillanceResult } from "@/lib/rads/liradsUs";
import DetailFields from "../DetailFields";
import { generateUsImpression, generateUsLine, generateUsReport, scoreUsState } from "./report/reportTextGenerator";
import { initialUsState, type UsReportState } from "./report/types";
import { examRows, shownExam } from "./sections/examRows";

const reducer = (state: UsReportState, patch: Partial<UsReportState>): UsReportState => shownExam({ ...state, ...patch });
const SETTINGS = {};
const english = (text: string) => text;

function resultView(result: UsSurveillanceResult | null, t: (text: string) => string): RadsResultView | null {
  if (!result) return null;
  if (result.kind === "not_applicable") return { category: t("Not applicable"), advice: [t(result.reason)] };
  return {
    category: result.vis ? `${result.category}, VIS-${result.vis}` : result.category,
    level: result.level,
    advice: [t(result.management ?? "Choose the visualization score to see the recommendation.")],
    why: t(result.rationale),
  };
}

export default function UsSurveillanceCalculator({ lang }: { lang: "en" | "ko" }) {
  const t = lang === "ko" ? koreanLiradsExtText : english;
  const form = useRadsForm("lirads-us", reducer, initialUsState, SETTINGS);
  const { state, dispatch } = form;
  const rows = translateRows(examRows(state, dispatch), t);
  const applies = state.population !== "not_high_risk";
  const field = (label: string, key: "liverDisease" | "comparison" | "description" | "visReason" | "otherFindings") => ({
    label: t(label), value: state[key], onChange: (value: string) => dispatch({ [key]: value }),
  });

  return (
    <RadsWorkspace
      slug="lirads-us"
      form={form}
      items={[{ id: "study", title: "", error: rowError(rows) }]}
      activeId="study"
      onSelect={() => {}}
      rows={rows}
      result={resultView(scoreUsState(state), t)}
      reports={{ line: generateUsLine(state), impression: generateUsImpression(state), full: generateUsReport(state) }}
    >
      <DetailFields
        title={t("Exam details")}
        fields={[
          field("Liver disease", "liverDisease"),
          field("Comparison", "comparison"),
          ...(applies && state.observation !== "" && state.observation !== "none" ? [field("Observation description", "description")] : []),
          ...(applies && (state.vis === "B" || state.vis === "C") ? [field("Reason for VIS-B or VIS-C", "visReason")] : []),
          { ...field("Other findings", "otherFindings"), multiline: true },
        ]}
      />
    </RadsWorkspace>
  );
}
