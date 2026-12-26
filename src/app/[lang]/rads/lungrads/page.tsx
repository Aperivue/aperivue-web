import type { Metadata } from "next";
import LungRadsReportGenerator from "./LungRadsReportGenerator";
import { buildAlternates, ogUrl, SITE_AUTHOR, buildBreadcrumb } from "@/lib/seo";
import { RADS_BY_SLUG, radsBreadcrumbItems, LAST_REVIEWED, DATE_MODIFIED } from "@/lib/rads/registry";
import { JsonLd } from "@/components/JsonLd";
import RadsPageHeader from "@/components/rads/RadsPageHeader";
import CriteriaSection from "@/components/rads/CriteriaSection";
import RadsPageInfo from "@/components/rads/RadsPageInfo";
import { RADS_KO_META, RADS_KO_FAQ, buildFaqJsonLd } from "@/lib/rads/pageCopy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: "Lung-RADS Calculator & Report Generator — v2026",
    description:
      "Free lung cancer screening CT structured report generator with Lung-RADS v2026 scoring. Supports solid, part-solid, and ground-glass nodules. Multi-nodule, S modifier, PACS-ready report.",
    keywords: [
      "Lung-RADS", "Lung-RADS v2026", "lung cancer screening",
      "LDCT", "pulmonary nodule", "structured reporting",
      "low-dose CT", "lung nodule calculator",
    ],
    alternates: buildAlternates(lang, "/rads/lungrads"),
    ...(lang === "ko" ? RADS_KO_META.lungrads : {}),
  };
}

const PAGE_TEXT = {
  en: {
    subtitle:
      "Structured reporting with Lung-RADS v2026 · Multi-nodule · S modifier · PACS-ready output",
    jsonLdName:
      "Lung-RADS Calculator & Report Generator (v2026)",
    jsonLdDescription:
      "Free lung cancer screening CT structured report generator with Lung-RADS v2026 scoring for solid, part-solid, and ground-glass nodules.",
    disclaimerLabel: "Disclaimer",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    criteria: {
      heading: "Lung-RADS v2026 — assessment categories",
      caption:
        "Descriptor and management by ACR Lung-RADS v2026 category. Management follows the ACR table.",
      columnLabels: { category: "Category", risk: "Descriptor", management: "Management" },
      categories: [
        { category: "Lung-RADS 0", risk: "Inconclusive", management: "Comparison to prior chest CT, or additional screening CT imaging. LDCT in 1–3 months for suspected infection or inflammation." },
        { category: "Lung-RADS 1", risk: "Negative", management: "12-month screening CT." },
        { category: "Lung-RADS 2", risk: "Likely Benign or Indolent Behavior", management: "12-month screening CT." },
        { category: "Lung-RADS 3", risk: "Low Suspicion for Malignancy", management: "6-month LDCT." },
        { category: "Lung-RADS 4A", risk: "Moderate Suspicion for Malignancy", management: "3-month LDCT and/or referral for further clinical evaluation." },
        { category: "Lung-RADS 4B", risk: "High Suspicion for Malignancy", management: "PET/CT if there is a solid nodule or solid component ≥8 mm, tissue sampling, and/or referral for further clinical evaluation. Growing ground-glass nodule ≥30 mm: referral for further clinical evaluation." },
        { category: "Lung-RADS 4X", risk: "Very High Suspicion for Malignancy", management: "Follows category 4B management." },
      ],
      rulesHeading: "Key decision rules (v2026)",
      rules: [
        "Size is the mean of the long and short axes in whole millimeters. A part-solid nodule needs both the total mean diameter and the mean diameter of the solid component.",
        "Growth means an increase in mean diameter of ≥2 mm within 12 months. Slow growth means growth over multiple screening exams that never reaches this threshold.",
        "Solid nodules at baseline: <6 mm is category 2, 6 to <8 mm is category 3, 8 to <15 mm is category 4A, and ≥15 mm is category 4B.",
        "New solid nodules: <4 mm is category 2, 4 to <6 mm is category 3, 6 to <8 mm is category 4A, and ≥8 mm is category 4B. A solid nodule that is new at the 1–3 month follow-up of a category 0 exam is category 2 at any size.",
        "Growing solid nodules: <8 mm is category 4A and ≥8 mm is category 4B. Slow-growing solid nodules: <8 mm is category 2 and ≥8 mm is category 4B.",
        "Part-solid nodules at baseline: <6 mm in total is category 2. At ≥6 mm in total, a solid component <6 mm is category 3, 6 to <8 mm is category 4A, and ≥8 mm is category 4B.",
        "New part-solid nodules <6 mm in total are category 3. Otherwise a new or growing solid component <4 mm is category 4A and ≥4 mm is category 4B. A nodule that grew without growth of its solid component has no category in the table, unless it passed a size threshold. A slow-growing solid component ≥4 mm is category 4B.",
        "Ground-glass nodules: <6 mm is category 1 at baseline or new. 6 to <30 mm is category 2. ≥30 mm is category 3 at baseline or new, category 2 if stable or slow-growing, and category 4B if growing.",
        "Stable or decreased solid and part-solid nodules step down from the previous category: 4B to 4A at 3-month CT without diagnostic evaluation, 4A to 3 at 3-month CT, and 3 to 2 at 6-month CT. A nodule proven benign after workup is category 1.",
        "A solid or part-solid nodule that grows by less than 2 mm but passes a size threshold into a higher category is classified by its current size, for example a solid nodule that goes from 7 to 8 mm is category 4A.",
        "Category 4X is a category 3 or 4 nodule with additional findings that raise the suspicion of lung cancer (e.g. spiculation, lymphadenopathy, overt metastatic disease, or a GGN that doubles in size within 1 year).",
        "The S modifier may be added to categories 0–4 for a clinically significant or potentially significant finding unrelated to lung cancer. It does not change the category.",
        "Not covered by this calculator: juxtapleural nodules, airway nodules, atypical pulmonary cysts, and suspected chronic nodular disease.",
      ],
    },
  },
  ko: {
    subtitle:
      "Lung-RADS v2026 기준 · 여러 nodule · S modifier · PACS에 붙여 넣을 영문 판독문",
    jsonLdName:
      "Lung-RADS 계산기 및 폐암 검진 CT 판독문 생성기 (v2026)",
    jsonLdDescription:
      "고형, 부분 고형, 간유리 결절에 Lung-RADS v2026 기준을 적용하는 무료 폐암 검진 CT 구조화 판독문 생성기.",
    disclaimerLabel: "면책 조항",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    criteria: {
      heading: "Lung-RADS v2026 — assessment categories",
      caption:
        "ACR Lung-RADS v2026 카테고리별 명칭과 관리입니다. 관리 내용은 ACR 원표를 따릅니다.",
      columnLabels: { category: "Category", risk: "Descriptor", management: "Management" },
      categories: [
        { category: "Lung-RADS 0", risk: "Inconclusive", management: "비교할 prior CT 확인 또는 추가 검진 CT 영상. 감염·염증이 의심되면 1–3개월 후 LDCT." },
        { category: "Lung-RADS 1", risk: "Negative", management: "12개월 후 검진 CT." },
        { category: "Lung-RADS 2", risk: "Likely Benign or Indolent Behavior", management: "12개월 후 검진 CT." },
        { category: "Lung-RADS 3", risk: "Low Suspicion for Malignancy", management: "6개월 후 LDCT." },
        { category: "Lung-RADS 4A", risk: "Moderate Suspicion for Malignancy", management: "3개월 후 LDCT 및/또는 추가 임상 평가 의뢰." },
        { category: "Lung-RADS 4B", risk: "High Suspicion for Malignancy", management: "≥8 mm solid 결절 또는 solid component가 있으면 PET/CT, 조직 검사 및/또는 추가 임상 평가 의뢰. ≥30 mm growing ground-glass 결절은 추가 임상 평가 의뢰." },
        { category: "Lung-RADS 4X", risk: "Very High Suspicion for Malignancy", management: "카테고리 4B 관리를 따름." },
      ],
      rulesHeading: "Key decision rules (v2026)",
      rules: [
        "크기는 장축과 단축의 평균 직경이며 정수 mm로 표시합니다. Part-solid 결절은 전체 평균 직경과 solid component 평균 직경이 모두 필요합니다.",
        "Growth는 12개월 이내에 평균 직경이 ≥2 mm 증가한 경우입니다. Slow growth는 여러 검진에 걸쳐 자라지만 이 기준에 이르지 않는 경우입니다.",
        "Baseline solid 결절: <6 mm는 카테고리 2, 6–<8 mm는 카테고리 3, 8–<15 mm는 카테고리 4A, ≥15 mm는 카테고리 4B입니다.",
        "New solid 결절: <4 mm는 카테고리 2, 4–<6 mm는 카테고리 3, 6–<8 mm는 카테고리 4A, ≥8 mm는 카테고리 4B입니다. 카테고리 0 검사 후 1–3개월 추적에서 새로 보인 solid 결절은 크기와 관계없이 카테고리 2입니다.",
        "Growing solid 결절: <8 mm는 카테고리 4A, ≥8 mm는 카테고리 4B입니다. Slow-growing solid 결절: <8 mm는 카테고리 2, ≥8 mm는 카테고리 4B입니다.",
        "Baseline part-solid 결절: 전체 <6 mm는 카테고리 2입니다. 전체 ≥6 mm이면 solid component <6 mm는 카테고리 3, 6–<8 mm는 카테고리 4A, ≥8 mm는 카테고리 4B입니다.",
        "New part-solid 결절은 전체 <6 mm이면 카테고리 3입니다. 그 외에는 new 또는 growing solid component <4 mm는 카테고리 4A, ≥4 mm는 카테고리 4B입니다. Solid component는 커지지 않고 전체 크기만 커진 결절은 크기 기준을 넘은 경우가 아니면 표에 카테고리가 없습니다. Slow-growing solid component ≥4 mm는 카테고리 4B입니다.",
        "Ground-glass 결절: <6 mm는 baseline 또는 new에서 카테고리 1입니다. 6–<30 mm는 카테고리 2입니다. ≥30 mm는 baseline 또는 new이면 카테고리 3, stable 또는 slow-growing이면 카테고리 2, growing이면 카테고리 4B입니다.",
        "Stable이거나 감소한 solid 및 part-solid 결절은 이전 카테고리에서 단계적으로 내려갑니다: 진단적 평가를 하지 않은 4B는 3개월 CT에서 4A, 4A는 3개월 CT에서 3, 3은 6개월 CT에서 2입니다. 정밀 검사에서 benign으로 확인된 결절은 카테고리 1입니다.",
        "Solid 또는 part-solid 결절이 2 mm 미만으로 커졌더라도 크기 기준을 넘어 더 높은 카테고리에 들어가면 현재 크기로 분류합니다. 예를 들어 7 mm에서 8 mm가 된 solid 결절은 카테고리 4A입니다.",
        "카테고리 4X는 폐암 의심을 높이는 추가 소견(예: spiculation, lymphadenopathy, 명백한 metastasis, 1년 안에 크기가 두 배가 된 GGN)이 있는 카테고리 3 또는 4 결절입니다.",
        "S modifier는 폐암과 무관하지만 임상적으로 유의하거나 유의할 수 있는 소견이 있을 때 카테고리 0–4에 붙일 수 있으며, 카테고리를 바꾸지 않습니다.",
        "본 계산기가 다루지 않는 항목: juxtapleural nodule, airway nodule, atypical pulmonary cyst, 만성 결절성 질환 의심 소견.",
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

  const medicalWebPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: t.jsonLdName,
    description: t.jsonLdDescription,
    url: ogUrl(lang, "/rads/lungrads"),
    inLanguage: locale,
    about: {
      "@type": "MedicalTest",
      name: "Low-dose CT lung cancer screening (Lung-RADS v2026)",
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
          text: "Lung-RADS v2026, with support for solid, part-solid, and ground-glass nodules, multi-nodule scoring, and the S modifier.",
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
    <main className="flex-1 px-4 py-5 md:px-6 md:py-6">
      <JsonLd data={medicalWebPageJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <div className="mx-auto max-w-6xl">
        <RadsPageHeader
          slug="lungrads"
          lang={locale}
          title={
            locale === "ko"
              ? "Lung-RADS Calculator"
              : "Lung-RADS Calculator & Lung Screening CT Report Generator"
          }
          subtitle={t.subtitle}
        />
        <LungRadsReportGenerator />

        <div className="max-w-4xl">
          <CriteriaSection content={t.criteria} />
          <RadsPageInfo lang={lang} slug="lungrads" faq={locale === "ko" ? buildFaqJsonLd(RADS_KO_FAQ.lungrads, "ko") : faqJsonLd} />

          <footer className="mt-10 space-y-2 border-t border-border pt-5 text-xs leading-relaxed text-foreground/70">
            <p>
              <strong>{t.disclaimerLabel}:</strong> {t.disclaimer}
            </p>
            <p>
              <strong>Reference:</strong> ACR Lung-RADS v2026 — American College
              of Radiology. Lung CT Screening Reporting &amp; Data System
              (Lung-RADS).
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
