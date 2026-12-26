"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { LabeledInput } from "@/components/rads/LabeledField";
import { useRadsText } from "@/components/rads/useRadsText";
import { maxSize, meanSize } from "@/lib/rads/measure";
import { roundMm, type FleischnerResult } from "@/lib/rads/fleischner";
import CollapsibleSection from "../tirads/sections/CollapsibleSection";
import { editForm, noduleRows } from "./sections/noduleRows";
import { generateFleischnerImpression, generateFleischnerReportText } from "./report/reportTextGenerator";
import { createBlankForm, scoreForm, sizeProblem } from "./report/types";

const NO_SETTINGS = {};
const AREA = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm";

export default function FleischnerReportGenerator() {
  const t = useRadsText();
  const form = useRadsForm("fleischner", editForm, createBlankForm, NO_SETTINGS);
  const { state, dispatch } = form;
  const result = scoreForm(state);
  const problem = sizeProblem(state);

  const checkSize = useSizeCheck("mm", 100, (text) => `${t("Mean diameter:")} ${roundMm(meanSize(text, "mm")!)} mm`, 2);
  const checkSolid = useSizeCheck("mm", 100, (text) => `${t("Long axis:")} ${roundMm(maxSize(text, "mm")!)} mm`, 2);
  const check = (field: "size" | "solidSize") =>
    problem?.field === field ? { error: problem.text } : (field === "size" ? checkSize : checkSolid)(state[field]);
  const autoImpression = generateFleischnerImpression(state);
  // Without a result there is nothing to copy, unless the reader wrote the impression.
  const written = result !== null || state.impressionOverride !== null;
  const impression = state.impressionOverride ?? autoImpression;

  return (
    <RadsWorkspace
      slug="fleischner"
      form={form}
      items={[{ id: "1", title: "", error: problem?.text }]}
      activeId="1"
      onSelect={() => {}}
      rows={noduleRows(state, dispatch, { size: check("size"), solidSize: check("solidSize") })}
      result={result && resultView(result, t)}
      reports={{
        line: result ? autoImpression.replace(/\n/g, " ") : "",
        impression: written ? impression : "",
        full: written ? generateFleischnerReportText(state) : "",
      }}
    >
      <CollapsibleSection title={t("Clinical Information")}>
        <LabeledInput
          label={t("Comparison")}
          type="text"
          placeholder={t("e.g. Prior chest CT dated 2024-01-15")}
          value={state.comparison}
          onChange={(e) => dispatch({ comparison: e.target.value })}
        />
      </CollapsibleSection>
      <CollapsibleSection title={t("Other / Incidental Findings")}>
        <textarea
          aria-label={t("Other findings")}
          rows={3}
          value={state.otherFindings}
          onChange={(e) => dispatch({ otherFindings: e.target.value })}
          className={AREA}
        />
      </CollapsibleSection>
      <CollapsibleSection title={t("Impression")}>
        <div className="flex items-center justify-between pb-2 text-xs">
          <p className="text-foreground/70">
            {state.impressionOverride === null ? t("Auto-generated from findings") : t("Manually edited")}
          </p>
          {state.impressionOverride !== null && (
            <button type="button" onClick={() => dispatch({ impressionOverride: null })} className="text-primary hover:underline">
              {t("Reset to auto")}
            </button>
          )}
        </div>
        <textarea
          aria-label={t("Impression")}
          rows={5}
          value={impression}
          onChange={(e) => dispatch({ impressionOverride: e.target.value })}
          className={`${AREA} font-mono leading-relaxed`}
        />
      </CollapsibleSection>
    </RadsWorkspace>
  );
}

/** The short form of the recommendation takes the place of a category, which this guideline does not have. */
function resultView(result: FleischnerResult, t: (s: string) => string): RadsResultView {
  const { action, recommendation, rationale, note } = result;
  return {
    category: t(action),
    advice: [recommendation === `${action}.` ? "" : recommendation, note],
    why: rationale,
    whyLabel: "Why this recommendation",
  };
}
