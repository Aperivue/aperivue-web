"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { LabeledInput } from "@/components/rads/LabeledField";
import { useRadsText } from "@/components/rads/useRadsText";
import { meanSize, parseSizes } from "@/lib/rads/measure";
import { roundMm, type FleischnerResult } from "@/lib/rads/fleischner";
import CollapsibleSection from "../tirads/sections/CollapsibleSection";
import { noduleRows } from "./sections/noduleRows";
import { generateFleischnerImpression, generateFleischnerReportText } from "./report/reportTextGenerator";
import { createBlankForm, scoreForm, toFleischnerInput, type FleischnerForm } from "./report/types";

const reducer = (state: FleischnerForm, patch: Partial<FleischnerForm>): FleischnerForm => ({ ...state, ...patch });
const NO_SETTINGS = {};
const AREA = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm";

export default function FleischnerReportGenerator() {
  const t = useRadsText();
  const form = useRadsForm("fleischner", reducer, createBlankForm, NO_SETTINGS);
  const { state, dispatch } = form;
  const result = scoreForm(state);
  const { sizeMm, solidMm } = toFleischnerInput(state);

  const note = (text: string) => {
    const mean = meanSize(text);
    if (mean === null) return undefined;
    // Under 1 mm the size was probably typed in cm.
    if (mean < 1 || mean > 100) return t("Sizes are in mm. Please check the value.");
    return parseSizes(text).length > 1 ? `${t("Mean diameter:")} ${roundMm(mean)} mm` : undefined;
  };
  const autoImpression = generateFleischnerImpression(state);
  const impression = state.impressionOverride ?? autoImpression;

  return (
    <RadsWorkspace
      slug="fleischner"
      form={form}
      items={[{ id: "1", title: "" }]}
      activeId="1"
      onSelect={() => {}}
      rows={noduleRows(state, dispatch, { size: note(state.size), solidSize: note(state.solidSize) })}
      result={result && resultView(result, t)}
      pending={
        !result && sizeMm !== null && solidMm !== null && solidMm > sizeMm
          ? "The solid component is larger than the nodule. Please check the sizes."
          : undefined
      }
      reports={{
        line: autoImpression.replace(/\n/g, " "),
        impression,
        full: generateFleischnerReportText(state),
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
