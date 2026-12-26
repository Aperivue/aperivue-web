"use client";

import { LabeledInput, LabeledTextarea } from "@/components/rads/LabeledField";
import RadsWorkspace from "@/components/rads/workspace/RadsWorkspace";
import { useRadsForm } from "@/components/rads/workspace/useRadsForm";
import { useRadsText } from "@/components/rads/useRadsText";
import { cadradsConflicts, scoreCadrads } from "@/lib/rads/cadrads";
import CollapsibleSection from "../tirads/sections/CollapsibleSection";
import { EMPTY_CADRADS_REPORT, numberError, toCadradsInput, type CadradsReportState } from "./report/types";
import { generateCadradsImpression, generateCadradsLine, generateCadradsReportText } from "./report/reportTextGenerator";
import { cadradsRows, shownAnswers } from "./sections/cadradsRows";

const reducer = (state: CadradsReportState, patch: Partial<CadradsReportState>) => shownAnswers({ ...state, ...patch });
const createBlank = () => ({ ...EMPTY_CADRADS_REPORT });
const SETTINGS = {};

export default function CadradsReportGenerator() {
  const t = useRadsText();
  const form = useRadsForm("cadrads", reducer, createBlank, SETTINGS);
  const { state, dispatch: update } = form;

  const input = toCadradsInput(state);
  const result = scoreCadrads(input);
  const impression = state.impressionOverride ?? (result ? generateCadradsImpression(state) : "");
  const noPlaqueAnswer = state.stenosis === "0" && state.nonDiagnosticSegment === "no" && state.plaqueVisual === "unreliable";
  const management = result?.management;

  return (
    <RadsWorkspace
      slug="cadrads"
      form={form}
      items={[{
        id: "study", title: "", category: result?.code,
        error: numberError("cac", state.cac) ?? numberError("sis", state.sis) ?? numberError("ctffr", state.ctffr),
      }]}
      activeId="study"
      onSelect={() => {}}
      rows={cadradsRows(state, update)}
      result={result && {
        category: result.code,
        level: management?.interpretation,
        advice: management
          ? [...management.investigation, ...management.treatment]
          : ["Choose stable or acute chest pain to see the management considerations."],
      }}
      pending={cadradsConflicts(input)[0] ?? (noPlaqueAnswer && !result
        ? "With a stenosis of 0%, the category depends on whether there is any plaque. Choose no plaque or a P category."
        : undefined)}
      aside={result && <Notes lines={[...result.notes, ...result.checks]} />}
      reports={{
        line: generateCadradsLine(state),
        impression,
        full: generateCadradsReportText(state),
      }}
    >
      <CollapsibleSection title={t("Comparison and other findings")}>
        <div className="space-y-3">
          <LabeledInput label={t("Comparison")} value={state.comparison} onChange={(e) => update({ comparison: e.target.value })} />
          <LabeledTextarea
            label={t("Other cardiac and extracardiac findings")}
            rows={2}
            value={state.otherFindings}
            onChange={(e) => update({ otherFindings: e.target.value })}
          />
        </div>
      </CollapsibleSection>
      <CollapsibleSection title={t("Impression")} defaultOpen>
        <div className="flex items-center justify-between">
          <p className="text-xs text-foreground/70">
            {state.impressionOverride !== null ? t("Manually edited") : t("Auto-generated from findings")}
          </p>
          {state.impressionOverride !== null && (
            <button type="button" onClick={() => update({ impressionOverride: null })} className="text-xs text-primary hover:underline">
              {t("Reset to auto")}
            </button>
          )}
        </div>
        <textarea
          aria-label={t("Impression")}
          rows={6}
          value={impression}
          onChange={(e) => update({ impressionOverride: e.target.value })}
          className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-sm leading-relaxed"
        />
      </CollapsibleSection>
    </RadsWorkspace>
  );
}

function Notes({ lines }: { lines: string[] }) {
  const t = useRadsText();
  if (lines.length === 0) return null;
  return (
    <div className="border-t border-border pt-3 text-sm">
      <h3 className="mb-1 font-semibold">{t("Notes")}</h3>
      <ul className="list-disc space-y-1 break-keep pl-4 text-foreground/80">
        {lines.map((line) => <li key={line}>{t(line)}</li>)}
      </ul>
    </div>
  );
}
