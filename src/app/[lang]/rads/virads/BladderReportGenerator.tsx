"use client";

import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import type { RadsResultView } from "@/components/rads/workspace/types";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { useSizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { LabeledInput } from "@/components/rads/LabeledField";
import { useRadsText } from "@/components/rads/useRadsText";
import { firstItem } from "@/lib/rads/reportLine";
import CollapsibleSection from "../pirads/sections/CollapsibleSection";
import { createBlank, scoreLesion, sizeError, viradsReducer } from "./report/form";
import { generateViradsImpression, generateViradsReportText } from "./report/reportTextGenerator";
import { VIRADS_LOCATIONS, type ScoredViradsLesion, type ViradsLesion } from "./report/types";
import { tumorRows } from "./sections/tumorRows";

const NO_SETTINGS = {};
const AREA = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm";

export default function BladderReportGenerator() {
  const t = useRadsText();
  const form = useRadsForm("virads", viradsReducer, createBlank, NO_SETTINGS);
  const { state, dispatch } = form;
  const readSize = useSizeCheck("mm", 150);
  const checkSize = (text: string) => {
    const error = sizeError(text);
    return error ? { error } : readSize(text);
  };

  const id = state.activeLesionId;
  const scored = state.lesions.map((l) => scoreLesion(l, state.setting));
  const active = scored.find((s) => s.lesion.id === id) ?? scored[0];
  const update = (payload: Partial<ViradsLesion>) => dispatch({ type: "UPDATE_LESION", id, payload });
  const autoImpression = generateViradsImpression(state, scored);
  const impression = state.impressionOverride ?? autoImpression;

  return (
    <RadsWorkspace
      slug="virads"
      form={form}
      items={scored.map(({ lesion, sizesMm, result }) => {
        const place = VIRADS_LOCATIONS.find((l) => l.value === lesion.location)?.label;
        return {
          id: lesion.id,
          title: [place && t(place), sizesMm.length > 0 && `${Math.max(...sizesMm)} mm`].filter(Boolean).join(", ") || lesion.label,
          category: result ? (result.score ? result.category : "No score") : undefined,
          error: sizeError(lesion.size),
        };
      })}
      activeId={id}
      onSelect={(next) => dispatch({ type: "SET_ACTIVE_LESION", id: next })}
      addLabel="+ Add Tumor"
      onAdd={() => dispatch({ type: "ADD_LESION" })}
      onDuplicate={() => dispatch({ type: "DUPLICATE_LESION", id })}
      onRemove={() => dispatch({ type: "REMOVE_LESION", id })}
      name={{ value: active.lesion.label, onChange: (label) => update({ label }) }}
      rows={tumorRows(
        active.lesion, state.setting, (setting) => dispatch({ type: "SET_EXAM", payload: { setting } }), update, checkSize(active.lesion.size),
      )}
      result={resultView(active)}
      reports={{
        line: active.result ? firstItem(generateViradsImpression(state, [active])).replace(/\n\s*/g, " ") : "",
        impression,
        full: generateViradsReportText(state, scored),
      }}
    >
      <CollapsibleSection title={t("Clinical Information")}>
        <LabeledInput
          label={t("Comparison")}
          type="text"
          placeholder={t("e.g. Prior bladder MRI dated 2024-09-01")}
          value={state.comparison}
          onChange={(e) => dispatch({ type: "SET_EXAM", payload: { comparison: e.target.value } })}
        />
      </CollapsibleSection>
      <CollapsibleSection title={t("Other / Staging Findings")}>
        <textarea
          aria-label={t("Other findings")}
          rows={3}
          placeholder={t("e.g. Adjacent organ invasion, pelvic lymph nodes, hydronephrosis, bone lesions...")}
          value={state.otherFindings}
          onChange={(e) => dispatch({ type: "SET_EXAM", payload: { otherFindings: e.target.value } })}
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
              onClick={() => dispatch({ type: "SET_EXAM", payload: { impressionOverride: null } })}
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
          onChange={(e) => dispatch({ type: "SET_EXAM", payload: { impressionOverride: e.target.value } })}
          className={`${AREA} font-mono leading-relaxed`}
        />
      </CollapsibleSection>
    </RadsWorkspace>
  );
}

function resultView({ lesion, result }: ScoredViradsLesion): RadsResultView | null {
  if (!result) return null;
  if (result.score === null)
    return { category: result.category, advice: [], why: result.rationale, whyLabel: "Why there is no score" };
  return {
    category: result.category,
    level: result.risk,
    advice: result.notes,
    why: [{ label: "T2W", value: lesion.t2w }, { label: "DWI", value: lesion.dwi }, { label: "DCE", value: lesion.dce }],
  };
}
