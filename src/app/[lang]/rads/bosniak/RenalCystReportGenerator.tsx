"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { LabeledInput } from "@/components/rads/LabeledField";
import { useRadsText } from "@/components/rads/useRadsText";
import { firstItem } from "@/lib/rads/reportLine";
import CollapsibleSection from "../pirads/sections/CollapsibleSection";
import { bosniakReducer, createBlank, scoreMass, sizeError } from "./report/form";
import { generateBosniakImpression, generateBosniakReportText } from "./report/reportTextGenerator";
import { KIDNEY_LEVELS, KIDNEY_SIDES, type BosniakMass, type ScoredBosniakMass } from "./report/types";
import { massRows } from "./sections/massRows";

const NO_SETTINGS = {};
const AREA = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm";

export default function RenalCystReportGenerator() {
  const t = useRadsText();
  const form = useRadsForm("bosniak", bosniakReducer, createBlank, NO_SETTINGS);
  const { state, dispatch } = form;
  const readSize = useSizeCheck("mm", 200);

  const id = state.activeMassId;
  const scored = state.masses.map((m) => scoreMass(m, state.exam));
  const active = scored.find((s) => s.mass.id === id) ?? scored[0];
  const update = (payload: Partial<BosniakMass>) => dispatch({ type: "UPDATE_MASS", id, payload });
  const autoImpression = generateBosniakImpression(scored);
  const error = sizeError(active.mass);
  const impression = state.impressionOverride ?? autoImpression;

  return (
    <RadsWorkspace
      slug="bosniak"
      form={form}
      items={scored.map(({ mass, sizesMm, result }) => {
        const side = KIDNEY_SIDES.find((s) => s.value === mass.side)?.label;
        const level = KIDNEY_LEVELS.find((l) => l.value === mass.level)?.label;
        return {
          id: mass.id,
          title: [side && t(side), level && t(level), sizesMm.length > 0 && `${Math.max(...sizesMm)} mm`].filter(Boolean).join(", ") || mass.label,
          category: result ? (result.class ?? "No class") : undefined,
          error: sizeError(mass),
        };
      })}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_MASS", id: next })}
      addLabel="+ Add Mass"
      onAdd={() => dispatch({ type: "ADD_MASS" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_MASS", id })}
      onRemove={() => dispatch({ type: "REMOVE_MASS", id })}
      name={{ value: active.mass.label, onChange: (label) => update({ label }) }}
      rows={massRows(active.mass, state.exam, {
        setExam: (exam) => dispatch({ type: "SET_EXAM", exam }),
        update,
        size: error ? { error } : readSize(active.mass.size),
      })}
      result={resultView(active)}
      reports={{
        line: active.result ? firstItem(generateBosniakImpression([active])).replace(/\n\s*/g, " ") : "",
        impression,
        full: generateBosniakReportText(state, scored),
      }}
    >
      <CollapsibleSection title={t("Clinical Information")}>
        <LabeledInput
          label={t("Comparison")}
          type="text"
          placeholder={t("e.g. Prior renal CT dated 2024-09-01")}
          value={state.comparison}
          onChange={(e) => dispatch({ type: "SET_TEXT", payload: { comparison: e.target.value } })}
        />
      </CollapsibleSection>
      <CollapsibleSection title={t("Other findings")}>
        <textarea
          aria-label={t("Other findings")}
          rows={3}
          placeholder={t("e.g. Renal vein, lymph nodes, other kidney lesions...")}
          value={state.otherFindings}
          onChange={(e) => dispatch({ type: "SET_TEXT", payload: { otherFindings: e.target.value } })}
          className={AREA}
        />
      </CollapsibleSection>
      <CollapsibleSection title={t("Impression")} defaultOpen>
        <div className="flex items-center justify-between pb-2 text-xs">
          <p className="text-foreground/70">
            {state.impressionOverride === null ? t("Auto-generated from lesions") : t("Manually edited")}
          </p>
          {state.impressionOverride !== null && (
            <button
              type="button"
              onClick={() => dispatch({ type: "SET_TEXT", payload: { impressionOverride: null } })}
              className="text-primary hover:underline"
            >
              {t("Reset to auto")}
            </button>
          )}
        </div>
        <textarea
          aria-label={t("Impression")}
          rows={5}
          value={impression}
          onChange={(e) => dispatch({ type: "SET_TEXT", payload: { impressionOverride: e.target.value } })}
          className={`${AREA} font-mono leading-relaxed`}
        />
      </CollapsibleSection>
    </RadsWorkspace>
  );
}

function resultView({ result }: ScoredBosniakMass): RadsResultView | null {
  if (!result) return null;
  return {
    category: result.category,
    level: result.meaning || undefined,
    advice: [result.management, ...result.notes].filter(Boolean),
    why: result.rationale.map((label) => ({ label, value: "" })),
    whyLabel: result.class ? undefined : "Why there is no class",
  };
}
