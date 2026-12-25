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

export default function NoduleDetailPanel() {
  const { state, dispatch, activeNodule, activeScored } = useLungReport();
  const n = activeNodule;

  const update = (payload: Record<string, unknown>) =>
    dispatch({ type: "UPDATE_NODULE", id: n.id, payload });

  const result = activeScored.result;
  const showSolidComponent = n.noduleType === "part_solid";
  const showPriorCategory = n.scanType === "stable" && n.noduleType !== "ground_glass";
  const showPriorSize = n.scanType === "growing" || n.scanType === "stable";

  return (
    <div className="flex-1 space-y-3">
      {/* Label + Location */}
      <div className="grid grid-cols-2 gap-3">
        <LabeledInput label="Label" type="text" value={n.label}
          onChange={(e) => update({ label: e.target.value })} />
        <LabeledSelect label="Location" value={n.location}
          onChange={(e) => update({ location: e.target.value as LungNoduleLocation })}>
          {LUNG_NODULE_LOCATIONS.map((loc) => (
            <option key={loc.value} value={loc.value}>{loc.label}</option>
          ))}
        </LabeledSelect>
      </div>

      {/* Nodule Type */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">Nodule Type</legend>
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
                <span>{opt.label}</span>
                <p className="text-xs text-foreground/60">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Scan context */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">Scan Context</legend>
        <p className="mb-2 text-xs text-foreground/60">
          Is this nodule seen on a baseline scan, a new finding, stable, or growing?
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
                <span>{opt.label}</span>
                <p className="text-xs text-foreground/60">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>
        {showPriorCategory && (
          <div className="mt-3">
            <LabeledSelect
              label="Previous Lung-RADS category"
              value={n.priorCategory}
              onChange={(e) => update({ priorCategory: e.target.value as PriorCategory })}
            >
              {PRIOR_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </LabeledSelect>
            <p className="mt-1 text-xs text-foreground/60">
              v2022 steps a stable nodule down from its previous category. It has no rule for a
              stable 4B nodule that is not proven benign.
            </p>
          </div>
        )}
        {n.noduleType !== "ground_glass" && (
          <p className="mt-2 text-xs text-foreground/60">
            Slow growth over several exams that never exceeds 1.5 mm in 12 months is not scored
            here; v2022 allows category 4B for such solid and part-solid nodules.
          </p>
        )}
      </fieldset>

      {/* Size inputs */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-3">
          <LabeledInput
            label="Total mean diameter (mm)"
            type="number"
            step="0.1"
            min="0"
            placeholder="e.g. 12"
            value={n.sizeMm}
            onChange={(e) => update({ sizeMm: e.target.value })}
          />
          {showPriorSize && (
            <LabeledInput
              label="Prior size (mm)"
              type="number"
              step="0.1"
              min="0"
              placeholder="e.g. 8"
              value={n.priorSizeMm}
              onChange={(e) => update({ priorSizeMm: e.target.value })}
            />
          )}
        </div>
        {showSolidComponent && (
          <LabeledInput
            label="Solid component mean diameter (mm)"
            type="number"
            step="0.1"
            min="0"
            placeholder="e.g. 5"
            value={n.solidComponentMm}
            onChange={(e) => update({ solidComponentMm: e.target.value })}
          />
        )}
      </div>

      {/* Suspicious features (4X) */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">Additional Suspicious Features (4X)</legend>
        <p className="mb-2 text-xs text-foreground/60">
          Any of these features turns a category 3 or 4 nodule into category 4X.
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
                <span>{feat.label}</span>
                <p className="text-xs text-foreground/60">{feat.desc}</p>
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
          {pendingMessage(n)}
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
  }
  return "Select the previous Lung-RADS category to see results.";
}

// ── Result banner ────────────────────────────────────────────────────────

function ResultBanner({ result }: { result: NonNullable<ReturnType<typeof import("@/lib/rads/lungrads").scoreLungRads>> }) {
  const bg = lungRadsRiskBg(result.category);

  return (
    <div className={`rounded-xl border p-4 ${bg}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-lg font-bold">{result.displayCategory}</span>
          <span className="ml-2 text-sm text-foreground/70">{result.level}</span>
          {result.sModifier && (
            <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-900/30 dark:text-red-400">
              S modifier
            </span>
          )}
        </div>
      </div>
      <div className="mt-2 border-t border-current/10 pt-2 text-sm">
        <p><span className="font-medium">Recommendation:</span> {result.recommendation}</p>
        <p className="text-foreground/70"><span className="font-medium">Follow-up:</span> {result.followUpInterval}</p>
      </div>
    </div>
  );
}
