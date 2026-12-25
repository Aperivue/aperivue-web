"use client";

import { useLungReport, parseMm } from "../report/ReportContext";
import type { LungReportNodule } from "../report/types";
import { LabeledInput, LabeledSelect } from "@/components/rads/LabeledField";
import {
  LUNG_NODULE_LOCATIONS,
  NODULE_TYPES,
  SCAN_TYPES,
  PRIOR_CATEGORIES,
  SUSPICIOUS_FEATURE_OPTIONS,
  lungRadsRiskBg,
  type LungNoduleLocation,
  type NoduleType,
  type PriorCategory,
  type ScanType,
} from "@/lib/rads/lungrads";
import { useRadsText } from "@/components/rads/useRadsText";

export default function NoduleDetailPanel() {
  const t = useRadsText();
  const { state, dispatch, activeNodule, activeScored } = useLungReport();
  const n = activeNodule;

  const update = (payload: Record<string, unknown>) =>
    dispatch({ type: "UPDATE_NODULE", id: n.id, payload });

  const result = activeScored.result;
  const showSolidComponent = n.noduleType === "part_solid";
  const showPriorCategory = n.scanType === "stable" && n.noduleType !== "ground_glass";
  const showPriorSize = ["growing", "slow_growing", "stable"].includes(n.scanType);

  return (
    <div className="flex-1 space-y-3">
      {/* Label + Location */}
      <div className="grid grid-cols-2 gap-3">
        <LabeledInput label={t("Label")} type="text" value={n.label}
          onChange={(e) => update({ label: e.target.value })} />
        <LabeledSelect label={t("Location")} value={n.location}
          onChange={(e) => update({ location: e.target.value as LungNoduleLocation })}>
          {LUNG_NODULE_LOCATIONS.map((loc) => (
            <option key={loc.value} value={loc.value}>{t(loc.label)}</option>
          ))}
        </LabeledSelect>
      </div>

      {/* Nodule Type */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">{t("Nodule Type")}</legend>
        <div className="grid gap-1.5">
          {NODULE_TYPES.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                n.noduleType === opt.value
                  ? "bg-primary/10 text-foreground font-medium"
                  : "hover:bg-muted text-foreground/70"
              }`}
            >
              <input
                type="radio"
                name={`ntype-${n.id}`}
                checked={n.noduleType === opt.value}
                onChange={() => update({ noduleType: opt.value as NoduleType })}
                className="mt-0.5 accent-primary"
              />
              <div>
                <span>{t(opt.label)}</span>
                <p className="text-xs text-foreground/60">{t(opt.desc)}</p>
              </div>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Scan context */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">{t("Scan Context")}</legend>
        <p className="mb-2 text-xs text-foreground/60">
          {t("Is this nodule seen on a baseline scan, a new finding, stable, or growing?")}
        </p>
        <div className="grid gap-1.5">
          {SCAN_TYPES.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                n.scanType === opt.value
                  ? "bg-primary/10 text-foreground font-medium"
                  : "hover:bg-muted text-foreground/70"
              }`}
            >
              <input
                type="radio"
                name={`stype-${n.id}`}
                checked={n.scanType === opt.value}
                onChange={() => update({ scanType: opt.value as ScanType })}
                className="mt-0.5 accent-primary"
              />
              <div>
                <span>{t(opt.label)}</span>
                <p className="text-xs text-foreground/60">{t(opt.desc)}</p>
              </div>
            </label>
          ))}
        </div>
        {showPriorCategory && (
          <div className="mt-3">
            <LabeledSelect
              label={t("Previous Lung-RADS category")}
              value={n.priorCategory}
              onChange={(e) => update({ priorCategory: e.target.value as PriorCategory })}
            >
              {PRIOR_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{t(c.label)}</option>
              ))}
            </LabeledSelect>
            <p className="mt-1 text-xs text-foreground/60">
              {t("A stable or decreased nodule steps down from its previous category.")}
            </p>
          </div>
        )}
      </fieldset>

      {/* Size inputs */}
      <div className="space-y-2">
        <p className="text-xs text-foreground/60">
          {t("Mean of the long and short axes, in whole millimetres. Decimals are rounded.")}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <LabeledInput
            label={t("Total mean diameter (mm)")}
            type="number"
            step="1"
            min="0"
            placeholder={t("e.g. 12")}
            value={n.sizeMm}
            onChange={(e) => update({ sizeMm: e.target.value })}
          />
          {showPriorSize && (
            <LabeledInput
              label={t("Prior size (mm)")}
              type="number"
              step="1"
              min="0"
              placeholder={t("e.g. 8")}
              value={n.priorSizeMm}
              onChange={(e) => update({ priorSizeMm: e.target.value })}
            />
          )}
        </div>
        {showSolidComponent && (
          <LabeledInput
            label={t("Solid component mean diameter (mm)")}
            type="number"
            step="1"
            min="0"
            placeholder={t("e.g. 5")}
            value={n.solidComponentMm}
            onChange={(e) => update({ solidComponentMm: e.target.value })}
          />
        )}
      </div>

      {/* Suspicious features (4X) */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">{t("Additional Suspicious Features (4X)")}</legend>
        <p className="mb-2 text-xs text-foreground/60">
          {t("Any of these features turns a category 3 or 4 nodule into category 4X.")}
        </p>
        <div className="grid gap-1.5">
          {SUSPICIOUS_FEATURE_OPTIONS.map((feat) => (
            <label
              key={feat.key}
              className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                n.suspicious[feat.key]
                  ? "bg-primary/10 text-foreground font-medium"
                  : "hover:bg-muted text-foreground/70"
              }`}
            >
              <input
                type="checkbox"
                checked={n.suspicious[feat.key]}
                onChange={() =>
                  update({ suspicious: { ...n.suspicious, [feat.key]: !n.suspicious[feat.key] } })
                }
                className="mt-0.5 accent-primary"
              />
              <div>
                <span>{t(feat.label)}</span>
                <p className="text-xs text-foreground/60">{t(feat.desc)}</p>
              </div>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Result */}
      {result ? (
        <ResultBanner result={result} />
      ) : (
        <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-foreground/60">
          {t(pendingMessage(n))}
        </div>
      )}
    </div>
  );
}

function pendingMessage(n: LungReportNodule): string {
  if (!n.noduleType) return "Select nodule type to begin.";
  const size = parseMm(n.sizeMm);
  if (size === null) return "Enter nodule size to see results.";
  if (n.noduleType === "part_solid") {
    const solid = parseMm(n.solidComponentMm);
    if (solid === null) return "Enter the solid component size to see results.";
    if (solid > size) return "The solid component cannot be larger than the whole nodule.";
    if (n.scanType === "slow_growing" && solid < 4) {
      return "Lung-RADS v2026 gives no category for a slow-growing part-solid nodule with a solid component under 4 mm.";
    }
  }
  return "Select the previous Lung-RADS category to see results.";
}

// ── Result banner ────────────────────────────────────────────────────────

function ResultBanner({ result }: { result: NonNullable<ReturnType<typeof import("@/lib/rads/lungrads").scoreLungRads>> }) {
  const t = useRadsText();
  const bg = lungRadsRiskBg(result.category);

  return (
    <div className={`rounded-xl border p-4 ${bg}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-lg font-bold">{result.displayCategory}</span>
          <span className="ml-2 text-sm text-foreground/70">{t(result.level)}</span>
          {result.sModifier && (
            <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-900/30 dark:text-red-400">
              {t("S modifier")}
            </span>
          )}
        </div>
      </div>
      <div className="mt-2 border-t border-current/10 pt-2 text-sm">
        <p><span className="font-medium">{t("Recommendation:")}</span> {t(result.recommendation)}</p>
        <p className="text-foreground/70"><span className="font-medium">{t("Follow-up:")}</span> {t(result.followUpInterval)}</p>
      </div>
    </div>
  );
}
