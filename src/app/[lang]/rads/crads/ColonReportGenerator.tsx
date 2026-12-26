"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { LabeledInput } from "@/components/rads/LabeledField";
import { useRadsText } from "@/components/rads/useRadsText";
import { scoreCrads, type CradsResult } from "@/lib/rads/crads";
import CollapsibleSection from "../tirads/sections/CollapsibleSection";
import { editForm, examRows } from "./sections/examRows";
import { generateCradsImpression, generateCradsReportText } from "./report/reportTextGenerator";
import { createBlankForm, polypSizeError, toReport } from "./report/types";

const NO_SETTINGS = {};
const AREA = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm";

export default function ColonReportGenerator() {
  const t = useRadsText();
  const form = useRadsForm("crads", editForm, createBlankForm, NO_SETTINGS);
  const { state, dispatch } = form;
  const report = toReport(state);
  const autoImpression = generateCradsImpression(report);
  const impression = state.impressionOverride ?? autoImpression;

  return (
    <RadsWorkspace
      slug="crads"
      form={form}
      items={[{ id: "1", title: "", error: polypSizeError(state) }]}
      activeId="1"
      onSelect={() => {}}
      rows={examRows(state, dispatch)}
      result={resultView(scoreCrads(report))}
      reports={{
        line: autoImpression.replace(/\n/g, " "),
        impression,
        full: generateCradsReportText(report),
      }}
    >
      <CollapsibleSection title={t("Clinical Information")}>
        <LabeledInput
          label={t("Comparison")}
          type="text"
          placeholder={t("e.g. Prior CT colonography dated 2024-01-15")}
          value={state.comparison}
          onChange={(e) => dispatch({ comparison: e.target.value })}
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

/** The colonic category leads. The extracolonic one joins it once the reader has chosen it. */
function resultView({ colonic, extracolonic }: CradsResult): RadsResultView | null {
  if (!colonic) return null;
  return {
    category: [colonic.category, extracolonic?.category].filter(Boolean).join(", "),
    level: colonic.meaning,
    advice: [
      colonic.management,
      ...colonic.notes,
      ...(extracolonic ? [`${extracolonic.meaning}.`, extracolonic.management] : ["Choose the extracolonic category as well."]),
    ].filter(Boolean),
    why: colonic.rationale.map((label) => ({ label, value: "" })),
  };
}
