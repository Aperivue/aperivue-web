"use client";

import { useState } from "react";
import { LabeledInput } from "@/components/rads/LabeledField";
import ResultBar from "@/components/rads/ResultBar";
import { useRadsText } from "@/components/rads/useRadsText";
import { riskBg } from "@/lib/rads/tirads";
import {
  EMPTY_COMPARE_INPUT,
  compareNotes,
  compareTirads,
  neededFindings,
  toggleFocus,
  type CompareComposition,
  type CompareEchogenicity,
  type CompareFocus,
  type CompareInput,
  type CompareMargin,
  type CompareNote,
  type CompareShape,
} from "@/lib/rads/tiradsCompare";
import { CheckGroup, Fieldset, RadioGroup } from "../ControlledCalculators";

type Option<T> = { value: T; label: string; desc?: string };

type Text = {
  size: string;
  sizePlaceholder: string;
  composition: string;
  compositions: Option<CompareComposition>[];
  echogenicity: string;
  echogenicities: Option<CompareEchogenicity>[];
  mixedEcho: string;
  shape: string;
  shapes: Option<CompareShape>[];
  margin: string;
  margins: Option<CompareMargin>[];
  foci: string;
  fociHint: string;
  fociOptions: Option<CompareFocus>[];
  results: string;
  pending: string;
  risk: string;
  followUp: string;
  points: (n: number) => string;
  why: string;
  notes: Record<CompareNote, string>;
  reset: string;
};

const TEXT: Record<"en" | "ko", Text> = {
  en: {
    size: "Maximum diameter (cm)",
    sizePlaceholder: "e.g. 1.2",
    composition: "Composition",
    compositions: [
      { value: "solid", label: "Solid", desc: "No obvious cystic part" },
      { value: "almost_solid", label: "Almost completely solid", desc: "Minimal cystic change, < 10%" },
      { value: "predominantly_solid", label: "Predominantly solid", desc: "Cystic part ≤ 50%" },
      { value: "predominantly_cystic", label: "Predominantly cystic", desc: "Cystic part > 50%" },
      { value: "almost_cystic", label: "Almost completely cystic", desc: "Only a minimal solid part" },
      { value: "cyst", label: "Pure cyst", desc: "Anechoic, no solid part" },
      { value: "spongiform", label: "Spongiform", desc: "The entire nodule" },
    ],
    echogenicity: "Echogenicity of the solid part",
    echogenicities: [
      { value: "hyperechoic", label: "Hyperechoic", desc: "Brighter than thyroid parenchyma" },
      { value: "isoechoic", label: "Isoechoic", desc: "Same as thyroid parenchyma" },
      { value: "mild_hypo", label: "Mildly hypoechoic", desc: "Darker than thyroid, brighter than neck muscles" },
      { value: "muscle_level", label: "Similar to neck muscles", desc: "Neither brighter nor darker than the muscles" },
      { value: "marked_hypo", label: "Darker than neck muscles", desc: "Very or markedly hypoechoic" },
    ],
    mixedEcho: "Some hypoechoic tissue in the solid part",
    shape: "Shape",
    shapes: [
      { value: "oval", label: "Oval, wider-than-tall" },
      { value: "taller", label: "Taller-than-wide", desc: "AP > transverse diameter, transverse plane" },
      { value: "other_non_oval", label: "Other non-oval shape", desc: "Round or irregular, but not taller-than-wide" },
    ],
    margin: "Margin",
    margins: [
      { value: "smooth", label: "Smooth" },
      { value: "ill_defined", label: "Ill-defined" },
      { value: "irregular", label: "Irregular", desc: "Spiculated, lobulated or microlobulated" },
    ],
    foci: "Echogenic foci",
    fociHint: "Select all that apply.",
    fociOptions: [
      { value: "none", label: "None, or large comet-tail artifacts only" },
      { value: "macro", label: "Macrocalcification" },
      { value: "rim", label: "Rim calcification" },
      { value: "punctate", label: "Punctate echogenic foci", desc: "Microcalcifications in the solid part" },
    ],
    results: "Results in the three systems",
    pending: "More findings needed",
    risk: "Malignancy risk",
    followUp: "Follow-up:",
    points: (n) => `${n} points`,
    why: "Where the systems differ for this nodule",
    notes: {
      minimal_cystic:
        "K-TIRADS counts minimal cystic change as predominantly solid, so the nodule is partially cystic. ACR and EU-TIRADS treat it as solid.",
      partially_cystic_hypo:
        "K-TIRADS keeps a hypoechoic nodule with a cystic part in category 3 or 4. EU-TIRADS places every hypoechoic nodule in category 4 or 5.",
      muscle_level:
        "K-TIRADS calls a nodule similar to the neck muscles markedly hypoechoic. ACR and EU-TIRADS require it to be darker than the strap muscles.",
      mixed_echo:
        "K-TIRADS uses the predominant echogenicity. In EU-TIRADS any hypoechoic tissue raises the nodule to category 4. The ACR score here uses the echogenicity you selected.",
      non_oval:
        "EU-TIRADS counts any non-oval shape as a high-risk feature. K-TIRADS and ACR count only taller-than-wide.",
      calcification:
        "ACR adds points for macrocalcification (1) and rim calcification (2). In K-TIRADS and EU-TIRADS neither changes the category.",
    },
    reset: "Clear all",
  },
  ko: {
    size: "최대 직경 (cm)",
    sizePlaceholder: "예: 1.2",
    composition: "구성 (composition)",
    compositions: [
      { value: "solid", label: "고형 (solid)", desc: "뚜렷한 낭성 부분 없음" },
      { value: "almost_solid", label: "거의 완전 고형", desc: "아주 작은 낭성 변화, < 10%" },
      { value: "predominantly_solid", label: "고형 우세 (predominantly solid)", desc: "낭성 부분 ≤ 50%" },
      { value: "predominantly_cystic", label: "낭성 우세 (predominantly cystic)", desc: "낭성 부분 > 50%" },
      { value: "almost_cystic", label: "거의 완전 낭성", desc: "고형 부분이 아주 적음" },
      { value: "cyst", label: "순수 낭종 (pure cyst)", desc: "무에코, 고형 부분 없음" },
      { value: "spongiform", label: "해면상 (spongiform)", desc: "결절 전체가 해면상" },
    ],
    echogenicity: "고형 부분의 에코도 (echogenicity)",
    echogenicities: [
      { value: "hyperechoic", label: "고에코 (hyperechoic)", desc: "갑상선 실질보다 밝음" },
      { value: "isoechoic", label: "등에코 (isoechoic)", desc: "갑상선 실질과 같음" },
      { value: "mild_hypo", label: "경도 저에코 (mildly hypoechoic)", desc: "갑상선 실질보다 어둡고 경부 근육보다 밝음" },
      { value: "muscle_level", label: "경부 근육과 비슷함", desc: "근육보다 밝지도 어둡지도 않음" },
      { value: "marked_hypo", label: "경부 근육보다 어두움", desc: "매우 저에코 / 현저한 저에코" },
    ],
    mixedEcho: "고형 부분에 저에코 조직이 일부 있음",
    shape: "모양 (shape)",
    shapes: [
      { value: "oval", label: "타원형, 폭이 더 긺" },
      { value: "taller", label: "높이가 더 긺 (taller-than-wide)", desc: "횡단면에서 전후 직경 > 횡직경" },
      { value: "other_non_oval", label: "그 밖의 비타원형", desc: "둥글거나 불규칙하지만 높이가 더 길지는 않음" },
    ],
    margin: "경계 (margin)",
    margins: [
      { value: "smooth", label: "매끈함 (smooth)" },
      { value: "ill_defined", label: "불명확 (ill-defined)" },
      { value: "irregular", label: "불규칙 (irregular)", desc: "침상, 소엽상 또는 미세소엽상" },
    ],
    foci: "에코성 초점 (echogenic foci)",
    fociHint: "해당하는 것을 모두 고릅니다.",
    fociOptions: [
      { value: "none", label: "없음, 또는 큰 혜성꼬리 허상만 있음" },
      { value: "macro", label: "거대석회화 (macrocalcification)" },
      { value: "rim", label: "가장자리 석회화 (rim)" },
      { value: "punctate", label: "점상 에코성 초점 (punctate)", desc: "고형 부분 안의 미세석회화" },
    ],
    results: "세 체계의 결과",
    pending: "소견이 더 필요합니다",
    risk: "악성 위험도",
    followUp: "추적:",
    points: (n) => `${n}점`,
    why: "이 결절에서 세 체계가 다르게 보는 점",
    notes: {
      minimal_cystic:
        "K-TIRADS는 아주 작은 낭성 변화도 고형 우세로 보아 부분 낭성 결절로 분류합니다. ACR과 EU-TIRADS는 고형으로 봅니다.",
      partially_cystic_hypo:
        "K-TIRADS는 낭성 부분이 있는 저에코 결절을 3 또는 4로 분류합니다. EU-TIRADS는 저에코 결절을 모두 4 또는 5로 분류합니다.",
      muscle_level:
        "K-TIRADS는 경부 근육과 비슷한 에코도도 현저한 저에코로 봅니다. ACR과 EU-TIRADS는 띠근육보다 어두워야 합니다.",
      mixed_echo:
        "K-TIRADS는 우세한 에코도를 씁니다. EU-TIRADS는 저에코 조직이 조금이라도 있으면 4로 올립니다. 여기서 ACR 점수는 선택한 에코도로 계산합니다.",
      non_oval:
        "EU-TIRADS는 타원형이 아닌 모양을 모두 고위험 소견으로 봅니다. K-TIRADS와 ACR은 높이가 더 긴 경우만 봅니다.",
      calcification:
        "ACR은 거대석회화(1점)와 가장자리 석회화(2점)에 점수를 더합니다. K-TIRADS와 EU-TIRADS에서는 둘 다 카테고리를 바꾸지 않습니다.",
    },
    reset: "모두 지우기",
  },
};

const INITIAL = { input: EMPTY_COMPARE_INPUT, size: "" };

export default function TiradsCompare({ lang }: { lang: "en" | "ko" }) {
  const t = TEXT[lang];
  const tr = useRadsText();
  const [state, setState] = useState(INITIAL);
  const { input, size } = state;
  const set = (patch: Partial<CompareInput>) =>
    setState((s) => ({ ...s, input: { ...s.input, ...patch } }));

  const parsed = parseFloat(size);
  const sizeCm = parsed > 0 ? parsed : null;
  const result = compareTirads(input, sizeCm);
  const needs = neededFindings(input);
  const notes = compareNotes(input);

  const cards = [
    { name: "K-TIRADS", year: "2021", result: result.ktirads, detail: result.ktirads && tr(result.ktirads.pattern) },
    { name: "ACR TI-RADS", year: "2017", result: result.acr, detail: result.acr && t.points(result.acr.totalPoints) },
    { name: "EU-TIRADS", year: "2017", result: result.eutirads, detail: null },
  ];
  const complete = result.ktirads && result.acr && result.eutirads;

  // Like the other calculators, the text for the report is English on both pages.
  const reportText = () =>
    [
      `Thyroid nodule${sizeCm ? `, ${sizeCm} cm` : ""}`,
      ...cards.map(({ name, year, result: r }) =>
        r
          ? `${name} (${year}): ${r.category.replace(`${name} `, "")}, ${r.level}. ${[r.fna, r.followUp].filter(Boolean).join(". ")}`
          : `${name} (${year}): incomplete findings`,
      ),
    ].join("\n");

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <LabeledInput
          label={t.size}
          type="number"
          step="0.1"
          min="0"
          placeholder={t.sizePlaceholder}
          value={size}
          onChange={(e) => setState((s) => ({ ...s, size: e.target.value }))}
        />
        <button
          type="button"
          onClick={() => setState(INITIAL)}
          className="min-h-11 rounded-lg border border-border px-4 text-sm text-foreground/70 hover:bg-muted"
        >
          {t.reset}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Fieldset legend={t.composition}>
          <RadioGroup
            name="cmp-composition"
            options={t.compositions}
            value={input.composition}
            onChange={(composition) => set({ composition })}
          />
        </Fieldset>

        {needs.echo && (
          <Fieldset legend={t.echogenicity}>
            <RadioGroup
              name="cmp-echogenicity"
              options={t.echogenicities}
              value={input.echogenicity}
              onChange={(echogenicity) => set({ echogenicity })}
            />
            {needs.mixedEcho && (
              <div className="mt-2 border-t border-border pt-2">
                <CheckGroup
                  options={[{ key: "mixed", label: t.mixedEcho }]}
                  values={{ mixed: input.someHypoechoicTissue }}
                  onChange={(_, someHypoechoicTissue) => set({ someHypoechoicTissue })}
                />
              </div>
            )}
          </Fieldset>
        )}

        {needs.features && (
          <>
            <Fieldset legend={t.shape}>
              <RadioGroup name="cmp-shape" options={t.shapes} value={input.shape} onChange={(shape) => set({ shape })} />
            </Fieldset>
            <Fieldset legend={t.margin}>
              <RadioGroup name="cmp-margin" options={t.margins} value={input.margin} onChange={(margin) => set({ margin })} />
            </Fieldset>
            <Fieldset legend={t.foci} desc={t.fociHint}>
              <CheckGroup
                options={t.fociOptions.map(({ value, ...rest }) => ({ key: value, ...rest }))}
                values={Object.fromEntries(input.foci.map((f) => [f, true]))}
                onChange={(key) => set({ foci: toggleFocus(input.foci, key as CompareFocus) })}
              />
            </Fieldset>
          </>
        )}
      </div>

      <section aria-label={t.results}>
        <h2 className="mb-3 text-lg font-semibold tracking-tight">{t.results}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map(({ name, year, result: r, detail }) => (
            <div
              key={name}
              className={`rounded-xl border p-4 ${r ? riskBg(r.category) : "border-dashed border-border"}`}
            >
              <h3 className="text-sm font-semibold">
                {name} <span className="font-normal text-foreground/70">{year}</span>
              </h3>
              {r ? (
                <>
                  <p className="mt-2 text-2xl font-bold tracking-tight">{r.category.replace(`${name} `, "")}</p>
                  <p className="text-sm text-foreground/80">{tr(r.level)}</p>
                  {detail && <p className="mt-1 text-xs text-foreground/70">{detail}</p>}
                  <dl className="mt-3 space-y-1 border-t border-current/10 pt-3 text-sm">
                    <div>
                      <dt className="inline font-medium">{t.risk}</dt>{" "}
                      <dd className="inline">{r.risk}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium">FNA:</dt> <dd className="inline">{tr(r.fna)}</dd>
                    </div>
                    {r.followUp && (
                      <div>
                        <dt className="inline font-medium">{t.followUp}</dt>{" "}
                        <dd className="inline">{tr(r.followUp)}</dd>
                      </div>
                    )}
                  </dl>
                </>
              ) : (
                <p className="mt-2 text-sm text-foreground/70">{t.pending}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {notes.length > 0 && (
        <section className="rounded-xl border border-border p-4">
          <h2 className="text-sm font-semibold">{t.why}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/80">
            {notes.map((n) => (
              <li key={n}>{t.notes[n]}</li>
            ))}
          </ul>
        </section>
      )}

      <ResultBar
        slug="ktirads-compare"
        state={state}
        category={complete ? result.ktirads!.category : undefined}
        level={complete ? `ACR ${result.acr!.category} · ${result.eutirads!.category}` : undefined}
        getReport={reportText}
      />
    </div>
  );
}
