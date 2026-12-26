"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { LabeledInput } from "@/components/rads/LabeledField";
import { useRadsText } from "@/components/rads/useRadsText";
import { scorePerads, type PeradsResult } from "@/lib/rads/perads";
import CollapsibleSection from "../tirads/sections/CollapsibleSection";
import { generatePeradsImpression, generatePeradsReportText } from "./report/reportTextGenerator";
import { createBlankForm, PERADS_EXAMS, rvLvError, type PeradsForm } from "./report/types";
import { editForm, studyRows } from "./sections/studyRows";

const SETTINGS = { exam: PERADS_EXAMS.map((e) => e.value) };
const AREA = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm";

export default function PulmonaryEmbolismReportGenerator() {
  const t = useRadsText();
  const form = useRadsForm("perads", editForm, createBlankForm, SETTINGS);
  const { state, dispatch } = form;
  const autoImpression = generatePeradsImpression(state);
  const impression = state.impressionOverride ?? autoImpression;

  return (
    <RadsWorkspace
      slug="perads"
      form={form}
      modes={[{
        label: "Exam", options: PERADS_EXAMS, value: state.exam,
        onChange: (exam) => form.setSettings({ exam: exam as PeradsForm["exam"] }),
      }]}
      items={[{ id: "1", title: "", error: rvLvError(state.rvLv) }]}
      activeId="1"
      onSelect={() => {}}
      rows={studyRows(state, dispatch)}
      result={resultView(scorePerads(state))}
      reports={{
        line: autoImpression.replace(/\n/g, " "),
        impression,
        full: generatePeradsReportText(state),
      }}
    >
      <CollapsibleSection title={t("Clinical Information")}>
        <LabeledInput
          label={t("Comparison")}
          type="text"
          placeholder={t("e.g. Prior CT pulmonary angiography dated 2026-01-15")}
          value={state.comparison}
          onChange={(e) => dispatch({ comparison: e.target.value })}
        />
      </CollapsibleSection>
      <CollapsibleSection title={t("Other findings")}>
        <textarea
          aria-label={t("Other findings")}
          rows={3}
          placeholder={t("e.g. Pleural effusion, consolidation, lung nodule...")}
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

function resultView(result: PeradsResult | null): RadsResultView | null {
  if (!result) return null;
  return {
    category: `PE-RADS ${result.category}`,
    level: result.meaning,
    advice: [...result.management, ...result.investigations, ...result.notes],
    why: result.rationale.map((label) => ({ label, value: "" })),
  };
}
