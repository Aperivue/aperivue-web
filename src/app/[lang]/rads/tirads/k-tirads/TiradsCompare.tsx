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
    composition: "Composition",
    compositions: [
      { value: "solid", label: "Solid", desc: "뚜렷한 cystic 부분 없음" },
      { value: "almost_solid", label: "Almost completely solid", desc: "Minimal cystic change, < 10%" },
      { value: "predominantly_solid", label: "Predominantly solid", desc: "Cystic 부분 ≤ 50%" },
      { value: "predominantly_cystic", label: "Predominantly cystic", desc: "Cystic 부분 > 50%" },
      { value: "almost_cystic", label: "Almost completely cystic", desc: "Solid 부분이 아주 적음" },
      { value: "cyst", label: "Pure cyst", desc: "Anechoic, solid 부분 없음" },
      { value: "spongiform", label: "Spongiform", desc: "결절 전체가 spongiform" },
    ],
    echogenicity: "Solid 부분의 echogenicity",
    echogenicities: [
      { value: "hyperechoic", label: "Hyperechoic", desc: "Thyroid parenchyma보다 밝음" },
      { value: "isoechoic", label: "Isoechoic", desc: "Thyroid parenchyma와 같음" },
      { value: "mild_hypo", label: "Mildly hypoechoic", desc: "Thyroid parenchyma보다 어둡고 neck muscle보다 밝음" },
      { value: "muscle_level", label: "Neck muscle과 비슷함", desc: "근육보다 밝지도 어둡지도 않음" },
      { value: "marked_hypo", label: "Neck muscle보다 어두움", desc: "Very 또는 markedly hypoechoic" },
    ],
    mixedEcho: "Solid 부분에 hypoechoic tissue가 일부 있음",
    shape: "Shape",
    shapes: [
      { value: "oval", label: "Oval, wider-than-tall" },
      { value: "taller", label: "Taller-than-wide", desc: "Transverse plane에서 AP 직경 > transverse 직경" },
      { value: "other_non_oval", label: "그 밖의 non-oval shape", desc: "Round 또는 irregular이지만 taller-than-wide는 아님" },
    ],
    margin: "Margin",
    margins: [
      { value: "smooth", label: "Smooth" },
      { value: "ill_defined", label: "Ill-defined" },
      { value: "irregular", label: "Irregular", desc: "Spiculated, lobulated 또는 microlobulated" },
    ],
    foci: "Echogenic foci",
    fociHint: "해당하는 것을 모두 고릅니다.",
    fociOptions: [
      { value: "none", label: "없음, 또는 large comet-tail artifact만 있음" },
      { value: "macro", label: "Macrocalcification" },
      { value: "rim", label: "Rim calcification" },
      { value: "punctate", label: "Punctate echogenic foci", desc: "Solid 부분 안의 microcalcification" },
    ],
    results: "세 체계의 결과",
    pending: "소견이 더 필요합니다",
    risk: "악성 위험도",
    followUp: "추적:",
    points: (n) => `${n}점`,
    why: "이 결절에서 세 체계가 다르게 보는 점",
    notes: {
      minimal_cystic:
        "K-TIRADS는 minimal cystic change도 predominantly solid로 보아 partially cystic 결절로 분류합니다. ACR과 EU-TIRADS는 solid로 봅니다.",
      partially_cystic_hypo:
        "K-TIRADS는 cystic 부분이 있는 hypoechoic 결절을 3 또는 4로 분류합니다. EU-TIRADS는 hypoechoic 결절을 모두 4 또는 5로 분류합니다.",
      muscle_level:
        "K-TIRADS는 neck muscle과 비슷한 echogenicity도 markedly hypoechoic으로 봅니다. ACR과 EU-TIRADS는 strap muscle보다 어두워야 합니다.",
      mixed_echo:
        "K-TIRADS는 predominant echogenicity를 씁니다. EU-TIRADS는 hypoechoic tissue가 조금이라도 있으면 4로 올립니다. 여기서 ACR 점수는 선택한 echogenicity로 계산합니다.",
      non_oval:
        "EU-TIRADS는 non-oval shape를 모두 고위험 소견으로 봅니다. K-TIRADS와 ACR은 taller-than-wide만 봅니다.",
      calcification:
        "ACR은 macrocalcification(1점)과 rim calcification(2점)에 점수를 더합니다. K-TIRADS와 EU-TIRADS에서는 둘 다 카테고리를 바꾸지 않습니다.",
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
