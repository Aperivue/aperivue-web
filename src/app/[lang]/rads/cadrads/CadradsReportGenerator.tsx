"use client";

import { useId, useState, type ReactNode } from "react";
import { LabeledInput, LabeledTextarea } from "@/components/rads/LabeledField";
import ResultBar from "@/components/rads/ResultBar";
import {
  CTP_RESULTS,
  HRP_FEATURES,
  ISCHEMIA_MISMATCHES,
  ISCHEMIA_TESTS,
  PLAQUE_VISUALS,
  PRESENTATIONS,
  STENOSES,
  isHighRiskPlaque,
  ischemiaFromCtffr,
  scoreCadrads,
  type YesNo,
} from "@/lib/rads/cadrads";
import { EMPTY_CADRADS_REPORT, toCadradsInput, type CadradsReportState } from "./report/types";
import { generateCadradsReportText } from "./report/reportTextGenerator";
import { CADRADS_KO } from "./koText";

const TEXT = {
  en: {
    intro: "Choose the findings to get the CAD-RADS 2.0 code and a report in English. The assessment is per patient.",
    presentation: "Clinical presentation",
    presentationHint: "Selects the management table. The code does not depend on it.",
    stenosis: "Most severe stenosis",
    stenosisHint: "Grade vessels wider than 1.5 mm, stents and grafts included. Leave out native segments proximal to a patent graft.",
    readable: "Is every segment > 1.5 mm readable?",
    readableYes: "Yes, all readable",
    readableNo: "No, at least one is not",
    leftMain: "Left main stenosis ≥ 50%?",
    threeVessel: "Stenosis ≥ 70% in all three vessels?",
    yes: "Yes",
    no: "No",
    over90: "Stenosis > 90%",
    location: "Location",
    locationPlaceholder: "e.g. proximal LAD",
    plaque: "Plaque burden",
    plaqueHint: "Count calcified and non-calcified plaque, in native vessels and grafts. With more than one method, the most severe P is used.",
    cac: "Calcium score (optional)",
    cacHint: "Needs a visual estimate or SIS beside it, because it misses non-calcified plaque.",
    sis: "SIS, 0–16 (optional)",
    hrp: "High-risk plaque features",
    hrpHint: "HRP is added when one plaque shows two or more.",
    hrpOne: "One feature: HRP is not added.",
    ischemia: "CT ischemia test",
    ctffr: "Lesion-specific CT-FFR",
    ctffrHint: "Value 1–2 cm distal to the stenosis. I+ applies to a vessel large enough for PCI.",
    ctp: "Stress CTP result",
    mismatch: "Abnormal result and stenosis",
    other: "Other modifiers",
    stent: "S: coronary stent",
    graft: "G: bypass graft",
    exception: "E: non-atherosclerotic abnormality",
    exceptionHint: "Dissection, anomalous origin, aneurysm, vasculitis, fistula, extrinsic compression and similar",
    comparison: "Comparison",
    otherFindings: "Other cardiac and extracardiac findings",
    result: "Result",
    investigation: "Further testing",
    treatment: "Management",
    notes: "Notes",
    choosePresentation: "Choose stable or acute chest pain to see the management considerations.",
    pending: "Some findings are still missing.",
    preview: "Report",
    reset: "Clear all",
  },
  ko: {
    intro: "소견을 고르면 CAD-RADS 2.0 code와 영문 판독문이 나옵니다. 환자 단위로 평가합니다.",
    presentation: "임상 상황",
    presentationHint: "어느 관리 표를 쓸지 정합니다. Code에는 영향을 주지 않습니다.",
    stenosis: "가장 심한 stenosis",
    stenosisHint: "직경 1.5 mm를 넘는 혈관을 평가하며 stent와 graft도 포함합니다. 개통된 graft보다 proximal인 native segment는 제외합니다.",
    readable: "> 1.5 mm segment를 모두 판독할 수 있습니까?",
    readableYes: "모두 판독 가능",
    readableNo: "판독할 수 없는 segment 있음",
    leftMain: "Left main stenosis ≥ 50%",
    threeVessel: "세 vessel 모두 stenosis ≥ 70%",
    yes: "예",
    no: "아니요",
    over90: "Stenosis > 90%",
    location: "위치",
    locationPlaceholder: "예: proximal LAD",
    plaque: "Plaque burden",
    plaqueHint: "Native vessel과 graft의 calcified, non-calcified plaque를 모두 평가합니다. 여러 방법을 쓰면 가장 심한 P를 사용합니다.",
    cac: "Calcium score (선택)",
    cacHint: "Non-calcified plaque를 반영하지 못하므로 visual estimate나 SIS를 함께 입력해야 합니다.",
    sis: "SIS, 0–16 (선택)",
    hrp: "High-risk plaque feature",
    hrpHint: "한 plaque에 두 가지 이상 있으면 HRP를 붙입니다.",
    hrpOne: "한 가지만 있어 HRP를 붙이지 않습니다.",
    ischemia: "CT ischemia 검사",
    ctffr: "Lesion-specific CT-FFR",
    ctffrHint: "Stenosis에서 1–2 cm distal의 값입니다. I+는 PCI가 가능한 크기의 vessel에 적용합니다.",
    ctp: "Stress CTP 결과",
    mismatch: "비정상 결과와 stenosis의 일치 여부",
    other: "그 밖의 modifier",
    stent: "S: coronary stent",
    graft: "G: bypass graft",
    exception: "E: atherosclerosis가 아닌 이상",
    exceptionHint: "Dissection, anomalous origin, aneurysm, vasculitis, fistula, extrinsic compression 등",
    comparison: "비교 검사",
    otherFindings: "그 밖의 심장 및 심장 외 소견",
    result: "결과",
    investigation: "추가 검사",
    treatment: "관리",
    notes: "참고",
    choosePresentation: "Stable 또는 acute chest pain을 고르면 관리 권고가 나옵니다.",
    pending: "아직 입력하지 않은 소견이 있습니다.",
    preview: "판독문",
    reset: "모두 지우기",
  },
} as const;

type Option<T extends string> = { value: T; label: string; desc?: string };

function Choice<T extends string>({
  legend,
  hint,
  options,
  value,
  onChange,
  tr,
}: {
  legend: string;
  hint?: string;
  options: readonly Option<T>[];
  value: string;
  onChange: (value: T) => void;
  tr: (text: string) => string;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      {hint && <p className="mt-1 break-keep text-xs leading-relaxed text-foreground/70">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-11 cursor-pointer flex-col justify-center rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
            <span className="font-medium">{tr(o.label)}</span>
            {o.desc && <span className="text-xs text-foreground/70">{tr(o.desc)}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Check({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted has-checked:border-primary has-checked:bg-primary/10">
      <input type="checkbox" className="accent-primary" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="font-medium">{label}</span>
        {desc && <span className="block text-xs text-foreground/70">{desc}</span>}
      </span>
    </label>
  );
}

const Card = ({ children }: { children: ReactNode }) => (
  <section className="space-y-5 rounded-xl border border-border p-4">{children}</section>
);

export default function CadradsReportGenerator({ locale }: { locale: "en" | "ko" }) {
  const t = TEXT[locale];
  const tr = (text: string) => (locale === "ko" ? (CADRADS_KO[text] ?? text) : text);
  const [state, setState] = useState<CadradsReportState>(EMPTY_CADRADS_REPORT);
  const set = (patch: Partial<CadradsReportState>) => setState((s) => ({ ...s, ...patch }));

  const input = toCadradsInput(state);
  const result = scoreCadrads(input);
  const report = generateCadradsReportText(state);
  const yesNo: Option<Exclude<YesNo, "">>[] = [
    { value: "no", label: t.no },
    { value: "yes", label: t.yes },
  ];
  const obstructive = state.stenosis === "50-69" || state.stenosis === "70-99";
  const features = Object.values(state.hrp).filter(Boolean).length;
  const abnormalIschemia =
    (state.ischemiaTest === "ctffr" && input.ctffr !== null && input.ctffr > 0 && ischemiaFromCtffr(input.ctffr) !== "I-") ||
    (state.ischemiaTest === "ctp" && state.ctp !== "" && state.ctp !== "none" && state.ctp !== "fixed");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <p className="break-keep text-sm text-foreground/70">{t.intro}</p>
        <button
          type="button"
          onClick={() => setState(EMPTY_CADRADS_REPORT)}
          className="min-h-11 shrink-0 rounded-lg border border-border px-4 text-sm text-foreground/80 hover:bg-muted"
        >
          {t.reset}
        </button>
      </div>

      <Card>
        <Choice tr={tr} legend={t.presentation} hint={t.presentationHint} options={PRESENTATIONS} value={state.presentation} onChange={(presentation) => set({ presentation })} />
      </Card>

      <Card>
        <Choice tr={tr} legend={t.stenosis} hint={t.stenosisHint} options={STENOSES} value={state.stenosis} onChange={(stenosis) => set({ stenosis })} />
        {state.stenosis !== "unreadable" && (
          <Choice
            tr={tr}
            legend={t.readable}
            options={[
              { value: "no", label: t.readableYes },
              { value: "yes", label: t.readableNo },
            ]}
            value={state.nonDiagnosticSegment}
            onChange={(nonDiagnosticSegment) => set({ nonDiagnosticSegment })}
          />
        )}
        {obstructive && <Choice tr={tr} legend={t.leftMain} options={yesNo} value={state.leftMain} onChange={(leftMain) => set({ leftMain })} />}
        {state.stenosis === "70-99" && state.leftMain === "no" && (
          <Choice tr={tr} legend={t.threeVessel} options={yesNo} value={state.threeVessel} onChange={(threeVessel) => set({ threeVessel })} />
        )}
        {state.stenosis === "70-99" && <Check label={t.over90} checked={state.over90} onChange={(over90) => set({ over90 })} />}
        {state.stenosis !== "" && state.stenosis !== "0" && state.stenosis !== "unreadable" && (
          <LabeledInput label={t.location} placeholder={t.locationPlaceholder} value={state.location} onChange={(e) => set({ location: e.target.value })} />
        )}
      </Card>

      <Card>
        <Choice tr={tr} legend={t.plaque} hint={t.plaqueHint} options={PLAQUE_VISUALS} value={state.plaqueVisual} onChange={(plaqueVisual) => set({ plaqueVisual })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <LabeledInput label={t.cac} type="number" min={0} inputMode="decimal" value={state.cac} onChange={(e) => set({ cac: e.target.value })} />
            <p className="mt-1 break-keep text-xs text-foreground/70">{t.cacHint}</p>
          </div>
          <LabeledInput label={t.sis} type="number" min={0} max={16} step={1} inputMode="numeric" value={state.sis} onChange={(e) => set({ sis: e.target.value })} />
        </div>
      </Card>

      <Card>
        <fieldset>
          <legend className="text-sm font-semibold">{t.hrp}</legend>
          <p className="mt-1 break-keep text-xs text-foreground/70">{features === 1 && !isHighRiskPlaque(state.hrp) ? t.hrpOne : t.hrpHint}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {HRP_FEATURES.map((f) => (
              <Check key={f.key} label={tr(f.label)} desc={tr(f.desc)} checked={state.hrp[f.key]} onChange={(on) => set({ hrp: { ...state.hrp, [f.key]: on } })} />
            ))}
          </div>
        </fieldset>
      </Card>

      <Card>
        <Choice tr={tr} legend={t.ischemia} options={ISCHEMIA_TESTS} value={state.ischemiaTest} onChange={(ischemiaTest) => set({ ischemiaTest })} />
        {state.ischemiaTest === "ctffr" && (
          <div>
            <LabeledInput label={t.ctffr} type="number" min={0} max={1} step={0.01} inputMode="decimal" value={state.ctffr} onChange={(e) => set({ ctffr: e.target.value })} />
            <p className="mt-1 break-keep text-xs text-foreground/70">{t.ctffrHint}</p>
          </div>
        )}
        {state.ischemiaTest === "ctp" && <Choice tr={tr} legend={t.ctp} options={CTP_RESULTS} value={state.ctp} onChange={(ctp) => set({ ctp })} />}
        {abnormalIschemia && (
          <Choice tr={tr} legend={t.mismatch} options={ISCHEMIA_MISMATCHES} value={state.ischemiaMismatch} onChange={(ischemiaMismatch) => set({ ischemiaMismatch })} />
        )}
      </Card>

      <Card>
        <fieldset>
          <legend className="text-sm font-semibold">{t.other}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Check label={t.stent} checked={state.stent} onChange={(stent) => set({ stent })} />
            <Check label={t.graft} checked={state.graft} onChange={(graft) => set({ graft })} />
            <Check label={t.exception} desc={t.exceptionHint} checked={state.exception} onChange={(exception) => set({ exception })} />
          </div>
        </fieldset>
        <LabeledInput label={t.comparison} value={state.comparison} onChange={(e) => set({ comparison: e.target.value })} />
        <LabeledTextarea label={t.otherFindings} rows={2} value={state.otherFindings} onChange={(e) => set({ otherFindings: e.target.value })} />
      </Card>

      <section className="rounded-xl border border-border p-4">
        <h2 className="text-sm font-semibold">{t.result}</h2>
        {!result ? (
          <p className="mt-2 text-sm text-foreground/70">{t.pending}</p>
        ) : (
          <div className="mt-2 space-y-3 break-keep text-sm text-foreground/80">
            <p className="text-xl font-bold tracking-tight text-foreground">{result.code}</p>
            {result.management ? (
              <>
                <p>{tr(result.management.interpretation)}</p>
                <Lines title={t.investigation} lines={result.management.investigation.map(tr)} />
                <Lines title={t.treatment} lines={result.management.treatment.map(tr)} />
              </>
            ) : (
              <p>{t.choosePresentation}</p>
            )}
            <Lines title={t.notes} lines={result.notes.map(tr)} />
          </div>
        )}
        <h3 className="mt-5 text-sm font-semibold">{t.preview}</h3>
        <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-muted p-4 font-mono text-xs leading-relaxed text-foreground/80">
          {report}
        </pre>
      </section>

      <ResultBar
        slug="cadrads"
        state={state}
        category={result?.code}
        advice={result?.management ? tr(result.management.investigation[0]) : undefined}
        getReport={() => report}
      />
    </div>
  );
}

function Lines({ title, lines }: { title: string; lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <div>
      <h3 className="font-semibold text-foreground">{title}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}
