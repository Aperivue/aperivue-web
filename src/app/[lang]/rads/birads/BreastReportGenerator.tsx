"use client";

import { useId } from "react";
import { BiRadsReportProvider, useBiRadsReport } from "./report/ReportContext";
import type { BiRadsModality } from "@/lib/rads/birads";
import { CATEGORY_CONFLICT, TISSUE_FIELDS, getCategoryInfo, hasCategoryConflict } from "@/lib/rads/birads";
import { BIRADS_INDICATIONS } from "./report/types";
import LesionSidebar from "./sections/LesionSidebar";
import LesionDetailPanel from "./sections/LesionDetailPanel";
import BiRadsReportPreview from "./sections/ReportPreview";
import { generateBiRadsReportText } from "./report/reportTextGenerator";
import ResultBar from "@/components/rads/ResultBar";
import { useRadsText } from "@/components/rads/useRadsText";

const MODALITIES: { id: BiRadsModality; label: string; desc: string }[] = [
  { id: "mammo", label: "Mammography", desc: "2D / tomosynthesis" },
  { id: "us", label: "Ultrasound", desc: "B-mode ± Doppler" },
  { id: "mri", label: "MRI", desc: "CE breast MRI" },
];

// ── UI text (Korean / English) ────────────────────────────────────────────

const UI_TEXT = {
  en: {
    modality: "Modality",
    indication: "Indication",
    comparison: "Comparison",
    compPlaceholder: "e.g. Mammography 2023-04",
    findings: "Findings",
    otherFindings: "Other Findings",
    otherPlaceholder: "Skin changes, axillary findings, etc.",
  },
  ko: {
    modality: "Modality",
    indication: "검사 적응증",
    comparison: "비교 검사",
    compPlaceholder: "예: Mammography 2023-04",
    findings: "소견",
    otherFindings: "기타 소견",
    otherPlaceholder: "Skin changes, axillary findings 등",
  },
} as const;

// ── Main inner component ──────────────────────────────────────────────────

function ReportContent({ locale }: { locale: "en" | "ko" }) {
  const t = useRadsText();
  const { state, dispatch, activeLesion } = useBiRadsReport();
  const selected = activeLesion.selectedCategory[state.modality];
  const category = selected ? getCategoryInfo(selected, state.modality) : null;
  const conflict = hasCategoryConflict(activeLesion.findingType[state.modality], selected);
  const ui = UI_TEXT[locale];
  const indicationId = useId();
  const comparisonId = useId();

  return (
    <div className="space-y-4">
      {/* Modality selector */}
      <div className="flex rounded-lg border border-border bg-muted p-1">
        {MODALITIES.map((mod) => (
          <button
            key={mod.id}
            onClick={() => dispatch({ type: "SET_MODALITY", modality: mod.id })}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              state.modality === mod.id
                ? "bg-surface text-foreground shadow-sm"
                : "text-foreground/50 hover:text-foreground/80"
            }`}
          >
            {t(mod.label)}
            <span className="ml-1 text-[10px] text-foreground/60">{t(mod.desc)}</span>
          </button>
        ))}
      </div>

      {/* Clinical Info */}
      <section className="rounded-xl border border-border p-4">
        <h3 className="mb-3 text-sm font-semibold">{ui.indication}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={indicationId} className="mb-1 block text-xs font-medium text-foreground/70">
              {ui.indication}
            </label>
            <select
              id={indicationId}
              value={state.clinicalInfo.indication}
              onChange={(e) =>
                dispatch({
                  type: "SET_CLINICAL_INFO",
                  payload: { indication: e.target.value },
                })
              }
              className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="">{t("— Select —")}</option>
              {BIRADS_INDICATIONS.map((ind) => (
                <option key={ind.value} value={ind.value}>
                  {t(ind.label)}
                </option>
              ))}
            </select>
            {state.clinicalInfo.indication === "other" && (
              <input
                type="text"
                aria-label={t("Custom indication")}
                value={state.clinicalInfo.customIndication}
                onChange={(e) =>
                  dispatch({
                    type: "SET_CLINICAL_INFO",
                    payload: { customIndication: e.target.value },
                  })
                }
                placeholder={t("Specify indication...")}
                className="mt-2 w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none"
              />
            )}
          </div>
          <div>
            <label htmlFor={comparisonId} className="mb-1 block text-xs font-medium text-foreground/70">
              {ui.comparison}
            </label>
            <input
              id={comparisonId}
              type="text"
              value={state.clinicalInfo.comparison}
              onChange={(e) =>
                dispatch({
                  type: "SET_CLINICAL_INFO",
                  payload: { comparison: e.target.value },
                })
              }
              placeholder={ui.compPlaceholder}
              className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Breast tissue of the modality */}
      {TISSUE_FIELDS[state.modality].map((field) => (
        <section key={field.key} className="rounded-xl border border-border p-4">
          <h3 className="mb-3 text-sm font-semibold">{t(field.label)}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {field.options.map((option) => {
              const selected = state.tissue[state.modality][field.key] === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => dispatch({ type: "SET_TISSUE", key: field.key, value: selected ? "" : option.value })}
                  className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
                    selected
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border bg-surface text-foreground/60 hover:border-primary/30"
                  }`}
                >
                  <div className="font-semibold">{t(option.label)}</div>
                  {option.desc && (
                    <div className="mt-0.5 text-[10px] text-foreground/60 leading-tight">{t(option.desc)}</div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {/* Findings — split panel */}
      <section className="rounded-xl border border-border p-4">
        <h3 className="mb-3 text-sm font-semibold">{ui.findings}</h3>
        <div className="flex flex-col gap-4 md:flex-row">
          <LesionSidebar />
          <div className="hidden w-px bg-border md:block" />
          <LesionDetailPanel />
        </div>
      </section>

      {/* Other Findings */}
      <section className="rounded-xl border border-border p-4">
        <h3 className="mb-2 text-sm font-semibold">{ui.otherFindings}</h3>
        <textarea
          aria-label={ui.otherFindings}
          value={state.otherFindings}
          onChange={(e) =>
            dispatch({ type: "SET_OTHER_FINDINGS", value: e.target.value })
          }
          rows={2}
          placeholder={ui.otherPlaceholder}
          className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none resize-none"
        />
      </section>

      {/* Report Preview */}
      <BiRadsReportPreview />
      <ResultBar
        slug="birads"
        state={state}
        itemLabel={state.lesions.length > 1 ? activeLesion.label : undefined}
        category={category?.label}
        level={category && !conflict ? t(category.level) : undefined}
        advice={category ? t(conflict ? CATEGORY_CONFLICT : category.management) : undefined}
        getReport={() => generateBiRadsReportText(state)}
      />
    </div>
  );
}

export default function BreastReportGenerator({ locale }: { locale: "en" | "ko" }) {
  return (
    <BiRadsReportProvider>
      <ReportContent locale={locale} />
    </BiRadsReportProvider>
  );
}
