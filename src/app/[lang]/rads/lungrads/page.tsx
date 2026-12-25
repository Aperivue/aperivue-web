import type { Metadata } from "next";
import LungRadsReportGenerator from "./LungRadsReportGenerator";
import { buildAlternates, ogUrl, SITE_AUTHOR, buildBreadcrumb } from "@/lib/seo";
import { RADS_BY_SLUG, radsBreadcrumbItems, LAST_REVIEWED, DATE_MODIFIED } from "@/lib/rads/registry";
import { JsonLd } from "@/components/JsonLd";
import CriteriaSection from "@/components/rads/CriteriaSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: "Lung-RADS Calculator & Report Generator — v2022",
    description:
      "Free lung cancer screening CT structured report generator with Lung-RADS v2022 scoring. Supports solid, part-solid, and ground-glass nodules. Multi-nodule, S modifier, PACS-ready report.",
    keywords: [
      "Lung-RADS", "Lung-RADS v2022", "lung cancer screening",
      "LDCT", "pulmonary nodule", "structured reporting",
      "low-dose CT", "lung nodule calculator",
    ],
    alternates: buildAlternates(lang, "/rads/lungrads"),
  };
}

const PAGE_TEXT = {
  en: {
    criteria: {
      heading: "Lung-RADS v2022 — assessment categories",
      caption:
        "Malignancy likelihood and management by ACR Lung-RADS v2022 category. Management strings mirror this calculator's output.",
      columnLabels: { category: "Category", risk: "Malignancy likelihood", management: "Typical management" },
      categories: [
        { category: "Lung-RADS 0", risk: "n/a (incomplete)", management: "Additional imaging or comparison needed (prior CT for comparison or complete lung imaging)." },
        { category: "Lung-RADS 1", risk: "<1%", management: "Continue annual screening with LDCT (LDCT in 12 months)." },
        { category: "Lung-RADS 2", risk: "<1%", management: "Continue annual screening with LDCT (LDCT in 12 months)." },
        { category: "Lung-RADS 3", risk: "1–2%", management: "LDCT in 6 months." },
        { category: "Lung-RADS 4A", risk: "5–15%", management: "LDCT in 3 months; PET/CT may be considered if there is a solid nodule or solid component ≥8 mm." },
        { category: "Lung-RADS 4B", risk: ">15%", management: "Diagnostic chest CT with or without contrast, tissue sampling, and/or referral for further clinical evaluation; PET/CT may be considered if there is a solid nodule or solid component ≥8 mm." },
        { category: "Lung-RADS 4X", risk: ">15%", management: "Same management as category 4B." },
      ],
      rulesHeading: "Key decision rules (v2022)",
      rules: [
        "Nodule type (solid, part-solid, or ground-glass [GGN]) is the first branch point; a part-solid nodule needs both the total mean diameter and the mean diameter of the solid component.",
        "Solid nodules at baseline: <6 mm is category 2, 6 to <8 mm is category 3, 8 to <15 mm is category 4A, and ≥15 mm is category 4B.",
        "New solid nodules: <4 mm is category 2, 4 to <6 mm is category 3, 6 to <8 mm is category 4A, and ≥8 mm is category 4B. Growing solid nodules: <8 mm is category 4A and ≥8 mm is category 4B.",
        "Part-solid nodules at baseline: <6 mm in total is category 2. At ≥6 mm in total, a solid component <6 mm is category 3, 6 to <8 mm is category 4A, and ≥8 mm is category 4B.",
        "New part-solid nodules <6 mm in total are category 3. Otherwise a new or growing solid component <4 mm is category 4A and ≥4 mm is category 4B.",
        "Ground-glass nodules: <30 mm is category 2 at baseline, new, or growing. ≥30 mm is category 3 at baseline or new, and category 2 if stable or slowly growing. v2022 has no rule for a nodule ≥30 mm that meets the growth definition; this calculator returns category 4A for it.",
        "Growth means an increase in mean diameter of more than 1.5 mm within 12 months.",
        "Stable or decreased solid and part-solid nodules step down from the previous category: category 3 at 6-month CT becomes category 2, category 4A at 3-month CT becomes category 3, and category 4B becomes category 2 only when proven benign after workup.",
        "Category 4X is a category 3 or 4 nodule with additional findings that raise the suspicion of lung cancer (e.g. spiculation, lymphadenopathy, frank metastatic disease, or a GGN that doubles in size in 1 year).",
        "The S modifier may be added to categories 0–4 for a clinically significant or potentially significant finding unrelated to lung cancer. It does not change the category.",
        "Category 0 is assigned when prior CT is unavailable for comparison or the lungs are not fully imaged; category 1 also covers a completely calcified nodule or a fat-density (hamartoma) nodule.",
        "Not covered by this calculator: juxtapleural nodules, airway nodules, atypical pulmonary cysts, findings suggesting infection or inflammation, and slow-growing solid or part-solid nodules.",
      ],
    },
  },
  ko: {
    criteria: {
      heading: "Lung-RADS v2022 — 평가 카테고리",
      caption:
        "ACR Lung-RADS v2022 카테고리별 악성 가능성 및 관리. 관리 문구는 본 계산기의 출력과 일치합니다.",
      columnLabels: { category: "카테고리", risk: "악성 가능성", management: "일반적 관리" },
      categories: [
        { category: "Lung-RADS 0", risk: "해당 없음 (불완전)", management: "추가 영상 또는 비교가 필요합니다(비교용 prior CT 또는 완전한 폐 영상)." },
        { category: "Lung-RADS 1", risk: "<1%", management: "LDCT로 연간 선별검사를 지속합니다(12개월 후 LDCT)." },
        { category: "Lung-RADS 2", risk: "<1%", management: "LDCT로 연간 선별검사를 지속합니다(12개월 후 LDCT)." },
        { category: "Lung-RADS 3", risk: "1–2%", management: "6개월 후 LDCT." },
        { category: "Lung-RADS 4A", risk: "5–15%", management: "3개월 후 LDCT; ≥8 mm solid 결절 또는 solid component가 있으면 PET/CT를 고려할 수 있습니다." },
        { category: "Lung-RADS 4B", risk: ">15%", management: "조영 또는 비조영 진단 흉부 CT, 조직 검사 및/또는 추가 임상 평가 의뢰; ≥8 mm solid 결절 또는 solid component가 있으면 PET/CT를 고려할 수 있습니다." },
        { category: "Lung-RADS 4X", risk: ">15%", management: "카테고리 4B와 같은 관리." },
      ],
      rulesHeading: "핵심 결정 규칙 (v2022)",
      rules: [
        "병변 유형(solid, part-solid, ground-glass [GGN])이 1차 분기점이며, part-solid 결절은 전체 평균 직경과 solid component 평균 직경이 모두 필요합니다.",
        "Baseline solid 결절: <6 mm는 카테고리 2, 6–<8 mm는 카테고리 3, 8–<15 mm는 카테고리 4A, ≥15 mm는 카테고리 4B입니다.",
        "New solid 결절: <4 mm는 카테고리 2, 4–<6 mm는 카테고리 3, 6–<8 mm는 카테고리 4A, ≥8 mm는 카테고리 4B입니다. Growing solid 결절: <8 mm는 카테고리 4A, ≥8 mm는 카테고리 4B입니다.",
        "Baseline part-solid 결절: 전체 <6 mm는 카테고리 2입니다. 전체 ≥6 mm이면 solid component <6 mm는 카테고리 3, 6–<8 mm는 카테고리 4A, ≥8 mm는 카테고리 4B입니다.",
        "New part-solid 결절은 전체 <6 mm이면 카테고리 3입니다. 그 외에는 new 또는 growing solid component <4 mm는 카테고리 4A, ≥4 mm는 카테고리 4B입니다.",
        "Ground-glass 결절: <30 mm는 baseline, new, growing 모두 카테고리 2입니다. ≥30 mm는 baseline 또는 new이면 카테고리 3, stable 또는 slowly growing이면 카테고리 2입니다. 성장 정의를 충족하는 ≥30 mm 결절은 v2022에 규칙이 없으며, 본 계산기는 카테고리 4A를 표시합니다.",
        "성장(growth)은 12개월 이내에 평균 직경이 1.5 mm를 초과해 증가한 경우입니다.",
        "Stable이거나 감소한 solid 및 part-solid 결절은 이전 카테고리에서 단계적으로 내려갑니다: 카테고리 3은 6개월 CT에서 카테고리 2로, 카테고리 4A는 3개월 CT에서 카테고리 3으로, 카테고리 4B는 정밀 검사에서 양성으로 확인된 경우에만 카테고리 2로 바뀝니다.",
        "카테고리 4X는 폐암 의심을 높이는 추가 소견(예: spiculation, lymphadenopathy, 명백한 전이, 1년 안에 크기가 두 배가 된 GGN)이 있는 카테고리 3 또는 4 결절입니다.",
        "S modifier는 폐암과 무관하지만 임상적으로 유의하거나 유의할 수 있는 소견이 있을 때 카테고리 0–4에 붙일 수 있으며, 카테고리를 바꾸지 않습니다.",
        "카테고리 0은 비교용 prior CT가 없거나 폐가 완전히 영상화되지 않은 경우에 부여되며, 카테고리 1은 완전히 석회화된 결절이나 지방 밀도(hamartoma) 결절도 포함합니다.",
        "본 계산기가 다루지 않는 항목: juxtapleural 결절, 기도 결절, atypical pulmonary cyst, 감염·염증 의심 소견, slow growing solid 및 part-solid 결절.",
      ],
    },
  },
} as const;

export default async function LungRadsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: "en" | "ko" = lang === "ko" ? "ko" : "en";
  const t = PAGE_TEXT[locale];

  // English-only calculator body → inLanguage: "en"; only the url carries the locale.
  const medicalWebPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: "Lung-RADS Calculator & Report Generator (v2022)",
    description:
      "Free lung cancer screening CT structured report generator with Lung-RADS v2022 scoring for solid, part-solid, and ground-glass nodules.",
    url: ogUrl(lang, "/rads/lungrads"),
    inLanguage: "en",
    about: {
      "@type": "MedicalTest",
      name: "Low-dose CT lung cancer screening (Lung-RADS v2022)",
    },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: RADS_BY_SLUG["lungrads"].datePublished,
    dateModified: DATE_MODIFIED,
    citation: RADS_BY_SLUG["lungrads"].citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "lungrads"));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "en",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is Lung-RADS?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Lung-RADS (Lung CT Screening Reporting and Data System) is the ACR standard for classifying nodules on low-dose CT lung cancer screening and assigning management recommendations.",
        },
      },
      {
        "@type": "Question",
        name: "Which version does this calculator use?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Lung-RADS v2022, with support for solid, part-solid, and ground-glass nodules, multi-nodule scoring, and the S modifier.",
        },
      },
      {
        "@type": "Question",
        name: "Is this a medical device?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment.",
        },
      },
    ],
  };

  return (
    <main className="flex-1 px-4 py-10 md:px-6 md:py-16">
      <JsonLd data={medicalWebPageJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-accent-text">
            Aperivue RADS
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Lung Cancer Screening CT Report Generator
          </h1>
          <p className="mt-3 text-sm text-foreground/60">
            Structured reporting with Lung-RADS v2022 &middot; Multi-nodule
            &middot; S modifier &middot; PACS-ready output
          </p>
        </div>
        <LungRadsReportGenerator />
        <CriteriaSection content={t.criteria} />
        <footer className="mt-10 space-y-2 rounded-xl border border-border bg-muted p-4 text-xs text-foreground/50 leading-relaxed">
          <p>
            <strong>Disclaimer:</strong> This tool is for educational and
            research purposes only. It is not a medical device and has not
            been cleared or approved by the FDA, KFDA/MFDS, or any
            regulatory authority. It is not intended for clinical diagnosis
            or treatment decisions. It does not replace professional
            medical judgment. Always correlate with clinical findings and
            institutional protocols.
          </p>
          <p>
            <strong>Reference:</strong> ACR Lung-RADS v2022 — American College
            of Radiology. Lung CT Screening Reporting &amp; Data System
            (Lung-RADS).
          </p>
        </footer>
      </div>
    </main>
  );
}
