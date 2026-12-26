"use client";

import { useLiradsReport } from "../report/ReportContext";
import { LabeledInput, LabeledSelect } from "@/components/rads/LabeledField";
import {
  LIRADS_SEGMENTS,
  DIAGNOSTIC_QUALITY_OPTIONS,
  APHE_OPTIONS,
  WASHOUT_OPTIONS,
  LRM_FEATURE_OPTIONS,
  ANCILLARY_MALIGNANCY_OPTIONS,
  ANCILLARY_BENIGN_OPTIONS,
  isEvaluable,
  liradsRiskBg,
  type LiradsResult,
  type Aphe,
  type WashoutPhase,
  type LiradsSegment,
  type LiradsBenignity,
  type DiagnosticQuality,
  type LrmFeatures,
  type LiradsFeatureNeeds,
} from "@/lib/rads/lirads";
import { useRadsText } from "@/components/rads/useRadsText";

export default function ObservationDetailPanel() {
  const t = useRadsText();
  const { state, dispatch, activeObservation, activeScored } = useLiradsReport();
  const o = activeObservation;

  const update = (payload: Record<string, unknown>) =>
    dispatch({ type: "UPDATE_OBSERVATION", id: o.id, payload });

  const result = activeScored.result;
  const usable = (feat: { needs?: LiradsFeatureNeeds }) => isEvaluable(feat, state.modality, state.contrastAgent);
  const isOverride = o.tumorInVein || o.benignity !== "" || o.aphe === "rim" || anyLrm(o.lrm);

  return (
    <div className="flex-1 space-y-3">
      {/* Label + segment + size */}
      <div className="grid grid-cols-3 gap-3">
        <LabeledInput label={t("Label")} type="text" value={o.label}
          onChange={(e) => update({ label: e.target.value })} />
        <LabeledSelect label={t("Segment")} value={o.segment}
          onChange={(e) => update({ segment: e.target.value as LiradsSegment })}>
          {LIRADS_SEGMENTS.map((s) => (
            <option key={s.value} value={s.value}>{t(s.label)}</option>
          ))}
        </LabeledSelect>
        <LabeledInput label={t("Size (mm)")} type="number" step="1" min="0" placeholder={t("e.g. 18")}
          value={o.sizeMm}
          onChange={(e) => update({ sizeMm: e.target.value })} />
      </div>

      {/* Diagnostic quality (LR-NC gate, per observation) */}
      <LabeledSelect
        label={t("Diagnostic quality (LR-NC gate)")}
        value={o.diagnosticQuality}
        onChange={(e) => update({ diagnosticQuality: e.target.value as DiagnosticQuality })}
      >
        {DIAGNOSTIC_QUALITY_OPTIONS.map((q) => (
          <option key={q.value} value={q.value}>{t(q.label)}</option>
        ))}
      </LabeledSelect>

      {/* Major features */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">{t("Major Features")}</legend>

        <p className="mb-1 block text-xs font-medium text-foreground/60">
          {t("Arterial phase hyperenhancement (APHE)")}
        </p>
        <div className="mb-3 grid gap-1.5">
          {APHE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                o.aphe === opt.value ? "bg-primary/10 text-foreground font-medium" : "hover:bg-muted text-foreground/70"
              }`}
            >
              <input type="radio" name={`aphe-${o.id}`} checked={o.aphe === opt.value}
                onChange={() => update({ aphe: opt.value as Aphe })}
                className="mt-0.5 accent-primary" />
              <div>
                <span>{t(opt.label)}</span>
                <p className="text-xs text-foreground/60">{t(opt.desc)}</p>
              </div>
            </label>
          ))}
        </div>

        <LabeledSelect label={t("Nonperipheral washout")} wrapperClassName="mb-3" value={o.washout}
          onChange={(e) => update({ washout: e.target.value as WashoutPhase })}>
          <option value="">{t("Select washout...")}</option>
          {WASHOUT_OPTIONS.map((w) => (
            <option key={w.value} value={w.value}>{t(w.label)}</option>
          ))}
        </LabeledSelect>
        {state.contrastAgent === "hba" && o.washout === "delayed" && (
          <p className="-mt-2 mb-3 text-xs text-foreground/60">
            {t("With a hepatobiliary agent, hypointensity in the transitional phase is not washout. Record it under Ancillary Features.")}
          </p>
        )}

        <div className="grid gap-1.5">
          <CheckRow label="Enhancing capsule" checked={o.enhancingCapsule}
            onChange={() => update({ enhancingCapsule: !o.enhancingCapsule })} />
          <CheckRow label="Threshold growth (≥50% in ≤6 months)" checked={o.thresholdGrowth}
            onChange={() => update({ thresholdGrowth: !o.thresholdGrowth })} />
        </div>
      </fieldset>

      {/* Override categories */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">{t("Tumor in Vein / Benignity")}</legend>
        <div className="grid gap-1.5">
          <CheckRow label="Definite tumor in vein (LR-TIV)" checked={o.tumorInVein}
            onChange={() => update({ tumorInVein: !o.tumorInVein })} />
        </div>
        <LabeledSelect label={t("Benign diagnosis")} wrapperClassName="mt-3" value={o.benignity}
          onChange={(e) => update({ benignity: e.target.value as LiradsBenignity })}>
          <option value="">{t("Not a definite/probable benign entity")}</option>
          <option value="definite">{t("Definitely benign (LR-1)")}</option>
          <option value="probable">{t("Probably benign (LR-2)")}</option>
        </LabeledSelect>
        {o.benignity !== "" && (
          <p className="mt-1 text-xs text-foreground/60">
            {t("A benign diagnosis is assigned before LR-M and the diagnostic table, so it overrides APHE, washout, and LR-M features.")}
          </p>
        )}
      </fieldset>

      {/* LR-M features */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">{t("LR-M Features (probably/definitely malignant, not HCC-specific)")}</legend>
        <p className="mb-2 text-xs text-foreground/60">
          {t("Rim APHE is selected above. Any targetoid feature assigns LR-M. Nontargetoid features assign LR-M only when LR-5 criteria are not met.")}
        </p>
        <div className="grid gap-1.5">
          {LRM_FEATURE_OPTIONS.filter(usable).map((feat) => (
            <CheckRow key={feat.key} label={feat.label} desc={feat.desc}
              checked={o.lrm[feat.key]}
              onChange={() => update({ lrm: { ...o.lrm, [feat.key]: !o.lrm[feat.key] } })} />
          ))}
        </div>
      </fieldset>

      {/* Ancillary features */}
      <fieldset className="rounded-xl border border-border bg-surface p-4">
        <legend className="px-2 text-sm font-semibold">{t("Ancillary Features")}</legend>
        <p className="mb-2 text-xs text-foreground/60">
          {t("Favoring malignancy can upgrade by one category (never to LR-5); favoring benignity downgrades by one, LR-5 included. Both present → no adjustment.")}
        </p>
        {(state.modality === "ct" || state.contrastAgent === "eca") && (
          <p className="mb-2 text-xs text-foreground/60">
            {t("Features that cannot be evaluated with the selected modality and contrast agent are not listed.")}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-medium text-foreground/60">{t("Favoring malignancy")}</p>
            <div className="grid gap-1.5">
              {ANCILLARY_MALIGNANCY_OPTIONS.filter(usable).map((feat) => (
                <CheckRow key={feat.key} label={feat.label}
                  checked={o.ancillaryMalignancy[feat.key]}
                  onChange={() => update({ ancillaryMalignancy: { ...o.ancillaryMalignancy, [feat.key]: !o.ancillaryMalignancy[feat.key] } })} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-foreground/60">{t("Favoring benignity")}</p>
            <div className="grid gap-1.5">
              {ANCILLARY_BENIGN_OPTIONS.filter(usable).map((feat) => (
                <CheckRow key={feat.key} label={feat.label}
                  checked={o.ancillaryBenign[feat.key]}
                  onChange={() => update({ ancillaryBenign: { ...o.ancillaryBenign, [feat.key]: !o.ancillaryBenign[feat.key] } })} />
              ))}
            </div>
          </div>
        </div>
      </fieldset>

      {/* Result */}
      {result ? (
        <ResultBanner result={result} />
      ) : (
        <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-foreground/60">
          {isOverride
            ? t("Complete APHE, size, and washout to categorize.")
            : t("Select APHE and washout, and enter observation size, to see the LI-RADS category.")}
        </div>
      )}
    </div>
  );
}

function anyLrm(lrm: LrmFeatures): boolean {
  return Object.values(lrm).some(Boolean);
}

function CheckRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: () => void;
}) {
  const t = useRadsText();
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
        checked ? "bg-primary/10 text-foreground font-medium" : "hover:bg-muted text-foreground/70"
      }`}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="mt-0.5 accent-primary" />
      <div>
        <span>{t(label)}</span>
        {desc && <p className="text-xs text-foreground/60">{t(desc)}</p>}
      </div>
    </label>
  );
}

function ResultBanner({ result }: { result: LiradsResult }) {
  const t = useRadsText();
  const bg = liradsRiskBg(result.category);
  return (
    <div className={`rounded-xl border p-4 ${bg}`}>
      <span className="text-lg font-bold">{result.category}</span>
      <div className="mt-2 border-t border-current/10 pt-2 text-sm">
        <p><span className="font-medium">{t("Rationale:")}</span> {t(result.rationale)}</p>
        <p className="mt-1 text-foreground/70"><span className="font-medium">{t("Management:")}</span> {t(result.management)}</p>
      </div>
    </div>
  );
}
