import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "../../dictionaries";
import ThyroidReportGenerator from "./ThyroidReportGenerator";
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
    title: "TIRADS Calculator: ACR TI-RADS, K-TIRADS, EU-TIRADS",
    description:
      "Enter thyroid ultrasound findings to get the ACR TI-RADS, K-TIRADS or EU-TIRADS category, FNA size criteria and a report to copy. Free, no sign-in.",
    keywords: [
      "TIRADS", "TI-RADS", "K-TIRADS", "EU-TIRADS",
      "thyroid nodule", "FNA", "radiology calculator",
      "thyroid ultrasound report", "structured reporting",
      "biopsy criteria", "PACS",
    ],
    alternates: buildAlternates(lang, "/rads/tirads"),
    ...(lang === "ko" ? RADS_KO_META.tirads : {}),
  };
}

const PAGE_TEXT = {
  en: {
    compareLink: "Compare K-TIRADS, ACR and EU-TIRADS for one nodule",
    subtitle:
      "Structured reporting with TIRADS scoring · Multi-nodule · PACS-ready output",
    jsonLdName:
      "TI-RADS Calculator & Report Generator",
    jsonLdDescription:
      "Free thyroid ultrasound structured report generator with TIRADS scoring (ACR TI-RADS, K-TIRADS, EU-TIRADS).",
    disclaimerLabel: "Disclaimer",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    criteriaAcr: {
      heading: "ACR TI-RADS (2017) — point-based categories",
      caption:
        "Malignancy risk and size-based management by ACR TI-RADS category, mirroring this calculator's own scoring engine. Thresholds reflect the FNA / follow-up size cut-offs the calculator applies.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Size-based management" },
      categories: [
        { category: "ACR TR1 (Benign)", risk: "≤2%", management: "No FNA; no follow-up needed." },
        { category: "ACR TR2 (Not Suspicious)", risk: "≤2%", management: "No FNA; no follow-up needed." },
        { category: "ACR TR3 (Mildly Suspicious)", risk: "~5%", management: "FNA if ≥ 2.5 cm; follow-up if ≥ 1.5 cm." },
        { category: "ACR TR4 (Moderately Suspicious)", risk: "5–20%", management: "FNA if ≥ 1.5 cm; follow-up if ≥ 1.0 cm." },
        { category: "ACR TR5 (Highly Suspicious)", risk: "≥20%", management: "FNA if ≥ 1.0 cm; follow-up if ≥ 0.5 cm." },
      ],
      rulesHeading: "Key decision rules (ACR TI-RADS)",
      rules: [
        "Points are summed across five feature categories: composition, echogenicity, shape, margin, and echogenic foci.",
        "Composition (0–2), echogenicity (0–3), shape (wider-than-tall 0, taller-than-wide 3), and margin (0–3) each contribute one value. Echogenic foci are different: every finding that applies is selected and its points are added (macrocalcifications 1, peripheral calcifications 2, punctate echogenic foci 3).",
        "A spongiform nodule scores 0 points in total; no points are added from the other categories.",
        "Total points map to a category: 0 = TR1, 2 = TR2, 3 = TR3, 4–6 = TR4, and ≥ 7 = TR5.",
        "FNA versus follow-up is then decided by nodule size within the category, using the size thresholds in the table above.",
        "Higher categories carry both higher malignancy risk and lower size thresholds for biopsy.",
        "With several nodules, FNA is recommended for no more than two and follow-up for no more than four, those with the highest point totals.",
      ],
    },
    criteriaK: {
      heading: "2021 K-TIRADS — pattern-based categories",
      caption:
        "Malignancy risk and management by 2021 K-TIRADS category (Ha et al., Korean J Radiol 2021), mirroring this calculator's own scoring engine. The calculator scores nodules from K-TIRADS 2; category 1 (no nodule) is listed for completeness.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Size-based management" },
      categories: [
        { category: "K-TIRADS 1 (No nodule)", risk: "No nodule (not assessed)", management: "Not applicable." },
        { category: "K-TIRADS 2 (Benign)", risk: "<3%", management: "Biopsy not routinely indicated; US follow-up at 2–5 years depending on size." },
        { category: "K-TIRADS 3 (Low Suspicion)", risk: "3–10%", management: "FNA if > 2.0 cm; US at 1, 3, and 5 years." },
        { category: "K-TIRADS 4 (Intermediate Suspicion)", risk: "10–40%", management: "FNA if > 1.0–1.5 cm; US at 1, 3, and 5 years." },
        { category: "K-TIRADS 5 (High Suspicion)", risk: ">60%", management: "FNA if > 1.0 cm; US every 6 months for 1–2 years, then yearly." },
      ],
      rulesHeading: "Key decision rules (2021 K-TIRADS)",
      rules: [
        "Composition and echogenicity first define the base pattern; pure cysts and iso-/hyperechoic spongiform nodules are K-TIRADS 2 (benign).",
        "Three suspicious US features are assessed: punctate echogenic foci, nonparallel orientation (taller-than-wide), and irregular margin.",
        "A solid hypoechoic nodule with any suspicious feature is K-TIRADS 5; a solid hypoechoic nodule without any suspicious feature is K-TIRADS 4. Solid means no obvious cystic component.",
        "A partially cystic (predominantly solid or predominantly cystic) or iso-/hyperechoic nodule is K-TIRADS 4 if any suspicious feature is present, otherwise K-TIRADS 3. This holds for a hypoechoic partially cystic nodule too.",
        "An entirely calcified nodule is classified as K-TIRADS 4.",
        "Extensive punctate echogenic foci in the parenchyma without a discrete nodule, and diffusely infiltrative lesions, also count as K-TIRADS 4.",
        "Within each category, FNA versus follow-up is decided by nodule size using the thresholds in the table above.",
        "The most suspicious nodule is biopsied regardless of size with suspected cervical lymph node metastasis, obvious extension to adjacent structures, confirmed distant metastasis or suspected medullary thyroid cancer.",
        "K-TIRADS 5 nodules > 0.5 cm and ≤ 1.0 cm: biopsy is recommended with high-risk features, may be considered in adults without them, and should be considered in children.",
      ],
    },
    criteriaEu: {
      heading: "EU-TIRADS — feature-based categories",
      caption:
        "Malignancy risk and size-based management by EU-TIRADS category (Russ et al., Eur Thyroid J 2017), mirroring this calculator's own scoring engine.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Size-based management" },
      categories: [
        { category: "EU-TIRADS 1 (Normal)", risk: "No nodule", management: "Not applicable." },
        { category: "EU-TIRADS 2 (Benign)", risk: "~0%", management: "FNA not indicated, except for treatment or relief of compression." },
        { category: "EU-TIRADS 3 (Low Risk)", risk: "2–4%", management: "FNA if > 2.0 cm." },
        { category: "EU-TIRADS 4 (Intermediate Risk)", risk: "6–17%", management: "FNA if > 1.5 cm." },
        { category: "EU-TIRADS 5 (High Risk)", risk: "26–87%", management: "FNA if > 1.0 cm; if ≤ 1.0 cm, active surveillance or FNA." },
      ],
      rulesHeading: "Key decision rules (EU-TIRADS)",
      rules: [
        "Category is driven by composition, echogenicity, and four high-suspicion features: non-oval shape, irregular margins, microcalcifications, and marked hypoechogenicity.",
        "A pure cyst and an entirely spongiform nodule are EU-TIRADS 2 (benign). EU-TIRADS 1 is a normal gland without a nodule, so the calculator never assigns it.",
        "An isoechoic or hyperechoic nodule with no high-suspicion feature is EU-TIRADS 3 (low risk).",
        "A mildly hypoechoic nodule with no high-suspicion feature is EU-TIRADS 4 (intermediate risk). Any hypoechoic tissue in a heterogeneous nodule counts.",
        "A nodule with at least one high-suspicion feature is EU-TIRADS 5 (high risk), whatever its echogenicity.",
        "With a suspicious lymph node of thyroid origin, FNA of the node and of the most suspicious thyroid nodule(s) is recommended.",
        "Within each category, FNA is decided by nodule size using the thresholds in the table above. The guideline gives no ultrasound follow-up interval for nodules that do not undergo FNA.",
      ],
    },
  },
  ko: {
    compareLink: "결절 하나를 K-TIRADS·ACR·EU로 한 번에 비교하기",
    subtitle:
      "소견을 고르면 카테고리와 권고가 나옵니다 · 여러 결절 · PACS에 붙여 넣을 영문 판독문",
    jsonLdName:
      "TI-RADS 계산기 및 갑상선 초음파 판독문 생성기",
    jsonLdDescription:
      "K-TIRADS, ACR TI-RADS, EU-TIRADS를 지원하는 무료 갑상선 초음파 구조화 판독문 생성기.",
    disclaimerLabel: "면책 조항",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    criteriaAcr: {
      heading: "ACR TI-RADS (2017) — point-based categories",
      caption:
        "ACR TI-RADS 카테고리별 악성 위험도 및 크기 기반 관리로, 본 계산기의 채점 엔진과 동일합니다. 임계값은 계산기가 적용하는 FNA / 추적 크기 기준을 반영합니다.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Size-based management" },
      categories: [
        { category: "ACR TR1 (Benign)", risk: "≤2%", management: "FNA 불필요; 추적 불필요." },
        { category: "ACR TR2 (Not Suspicious)", risk: "≤2%", management: "FNA 불필요; 추적 불필요." },
        { category: "ACR TR3 (Mildly Suspicious)", risk: "~5%", management: "≥ 2.5 cm이면 FNA; ≥ 1.5 cm이면 추적." },
        { category: "ACR TR4 (Moderately Suspicious)", risk: "5–20%", management: "≥ 1.5 cm이면 FNA; ≥ 1.0 cm이면 추적." },
        { category: "ACR TR5 (Highly Suspicious)", risk: "≥20%", management: "≥ 1.0 cm이면 FNA; ≥ 0.5 cm이면 추적." },
      ],
      rulesHeading: "Key decision rules (ACR TI-RADS)",
      rules: [
        "다섯 가지 feature 카테고리(composition, echogenicity, shape, margin, echogenic foci)의 점수를 합산합니다.",
        "Composition(0–2), echogenicity(0–3), shape(wider-than-tall 0, taller-than-wide 3), margin(0–3)은 각각 한 값씩 기여합니다. Echogenic foci는 해당하는 소견을 모두 선택해 점수를 더합니다(macrocalcification 1점, peripheral calcification 2점, punctate echogenic foci 3점).",
        "Spongiform 결절은 총점이 0점이며, 다른 카테고리의 점수를 더하지 않습니다.",
        "총점이 카테고리로 매핑됩니다: 0 = TR1, 2 = TR2, 3 = TR3, 4–6 = TR4, ≥ 7 = TR5.",
        "이후 FNA 대 추적 여부는 카테고리 내에서 결절 크기로 결정하며, 위 표의 크기 임계값을 사용합니다.",
        "카테고리가 높을수록 악성 위험도가 높고 생검을 위한 크기 임계값이 낮아집니다.",
        "결절이 여러 개면 총점이 높은 순서로 FNA는 두 개, 추적은 네 개까지 권고합니다.",
      ],
    },
    criteriaK: {
      heading: "2021 K-TIRADS — pattern-based categories",
      caption:
        "2021 K-TIRADS 카테고리별 악성 위험도 및 관리(Ha et al., Korean J Radiol 2021)로, 본 계산기의 채점 엔진과 동일합니다. 계산기는 K-TIRADS 2부터 채점하며, 카테고리 1(결절 없음)은 완전성을 위해 표기합니다.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Size-based management" },
      categories: [
        { category: "K-TIRADS 1 (No nodule)", risk: "결절 없음(평가 안 함)", management: "해당 없음." },
        { category: "K-TIRADS 2 (Benign)", risk: "<3%", management: "생검은 통상 권장되지 않음; 크기에 따라 2–5년 후 US 추적." },
        { category: "K-TIRADS 3 (Low Suspicion)", risk: "3–10%", management: "> 2.0 cm이면 FNA; 1, 3, 5년에 US." },
        { category: "K-TIRADS 4 (Intermediate Suspicion)", risk: "10–40%", management: "> 1.0–1.5 cm이면 FNA; 1, 3, 5년에 US." },
        { category: "K-TIRADS 5 (High Suspicion)", risk: ">60%", management: "> 1.0 cm이면 FNA; 1–2년간 6개월마다 US 후 매년." },
      ],
      rulesHeading: "Key decision rules (2021 K-TIRADS)",
      rules: [
        "Composition과 echogenicity가 먼저 기본 패턴을 정의하며, pure cyst와 iso-/hyperechoic spongiform 결절은 K-TIRADS 2(benign)입니다.",
        "세 가지 suspicious US feature를 평가합니다: punctate echogenic foci, nonparallel orientation(taller-than-wide), irregular margin.",
        "Solid hypoechoic 결절이 suspicious feature를 하나라도 가지면 K-TIRADS 5이며, suspicious feature가 없으면 K-TIRADS 4입니다. Solid는 뚜렷한 cystic component가 없는 결절을 뜻합니다.",
        "Partially cystic(predominantly solid 또는 predominantly cystic) 또는 iso-/hyperechoic 결절은 suspicious feature가 있으면 K-TIRADS 4, 없으면 K-TIRADS 3입니다. Hypoechoic인 partially cystic 결절도 같습니다.",
        "Entirely calcified nodule은 K-TIRADS 4로 분류합니다.",
        "뚜렷한 결절 없이 parenchyma에 punctate echogenic foci가 광범위하게 있거나 diffusely infiltrative lesion이 있으면 이것도 K-TIRADS 4로 봅니다.",
        "각 카테고리 내에서 FNA 대 추적 여부는 위 표의 임계값을 사용하여 결절 크기로 결정합니다.",
        "Cervical lymph node metastasis 의심, 주변 구조물의 뚜렷한 침범, 확인된 distant metastasis, medullary thyroid cancer 의심 중 하나가 있으면 가장 의심스러운 결절을 크기와 관계없이 생검합니다.",
        "> 0.5 cm, ≤ 1.0 cm인 K-TIRADS 5 결절은 high-risk feature가 있으면 생검을 권고합니다. 없으면 성인에서는 생검을 고려할 수 있고, 소아에서는 고려해야 합니다.",
      ],
    },
    criteriaEu: {
      heading: "EU-TIRADS — feature-based categories",
      caption:
        "EU-TIRADS 카테고리별 악성 위험도 및 크기 기반 관리(Russ et al., Eur Thyroid J 2017)로, 본 계산기의 채점 엔진과 동일합니다.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Size-based management" },
      categories: [
        { category: "EU-TIRADS 1 (Normal)", risk: "결절 없음", management: "해당 없음." },
        { category: "EU-TIRADS 2 (Benign)", risk: "약 0%", management: "치료 목적이나 압박 증상 완화가 아니면 FNA 적응증 아님." },
        { category: "EU-TIRADS 3 (Low Risk)", risk: "2–4%", management: "> 2.0 cm이면 FNA." },
        { category: "EU-TIRADS 4 (Intermediate Risk)", risk: "6–17%", management: "> 1.5 cm이면 FNA." },
        { category: "EU-TIRADS 5 (High Risk)", risk: "26–87%", management: "> 1.0 cm이면 FNA; ≤ 1.0 cm이면 active surveillance 또는 FNA." },
      ],
      rulesHeading: "Key decision rules (EU-TIRADS)",
      rules: [
        "카테고리는 composition, echogenicity와 네 가지 high-suspicion feature(non-oval shape, irregular margin, microcalcification, marked hypoechogenicity)로 결정됩니다.",
        "Pure cyst와 전체가 spongiform인 결절은 EU-TIRADS 2(benign)입니다. EU-TIRADS 1은 결절이 없는 정상 갑상선이므로 계산기가 부여하지 않습니다.",
        "High-suspicion feature가 없는 isoechoic 또는 hyperechoic 결절은 EU-TIRADS 3(low risk)입니다.",
        "High-suspicion feature가 없는 mildly hypoechoic 결절은 EU-TIRADS 4(intermediate risk)입니다. Heterogeneous 결절에 hypoechoic tissue가 조금이라도 있으면 여기에 해당합니다.",
        "High-suspicion feature가 하나라도 있으면 echogenicity와 관계없이 EU-TIRADS 5(high risk)입니다.",
        "Thyroid 기원이 의심되는 lymph node가 있으면 그 lymph node와 가장 의심스러운 갑상선 결절의 FNA를 권고합니다.",
        "각 카테고리 내에서 FNA 여부는 위 표의 임계값을 사용하여 결절 크기로 결정합니다. 가이드라인은 FNA를 하지 않는 결절의 초음파 추적 간격을 정하지 않았습니다.",
      ],
    },
  },
} as const;

export default async function TiradsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: "en" | "ko" = hasLocale(lang) ? (lang as "en" | "ko") : "en";
  const t = PAGE_TEXT[locale];

  const medicalWebPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: t.jsonLdName,
    description: t.jsonLdDescription,
    url: ogUrl(lang, "/rads/tirads"),
    inLanguage: locale,
    about: {
      "@type": "MedicalTest",
      name: "Thyroid ultrasound TI-RADS risk stratification",
    },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: RADS_BY_SLUG["tirads"].datePublished,
    dateModified: DATE_MODIFIED,
    citation: RADS_BY_SLUG["tirads"].citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "tirads"));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "en",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is TI-RADS?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "TI-RADS (Thyroid Imaging Reporting and Data System) is a standardized scheme for risk-stratifying thyroid nodules on ultrasound and deciding whether fine-needle aspiration (FNA) is warranted.",
        },
      },
      {
        "@type": "Question",
        name: "Which TI-RADS systems does this calculator support?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "ACR TI-RADS (2017), 2021 K-TIRADS, and EU-TIRADS, with multi-nodule support and size-based FNA criteria.",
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
          slug="tirads"
          lang={locale}
          title={
            locale === "ko"
              ? "TI-RADS Calculator"
              : "TI-RADS Calculator & Thyroid US Report Generator"
          }
          subtitle={t.subtitle}
        />

        <ThyroidReportGenerator lang={locale} />

        <p className="mt-5 text-sm">
          <Link href={`/${lang}/rads/tirads/k-tirads`} className="font-medium text-primary hover:underline">
            {t.compareLink} &rarr;
          </Link>
        </p>

        <div className="max-w-4xl">
          {/* Same order as the guideline each language opens on: K-TIRADS in Korean, ACR in English. */}
          {(locale === "ko"
            ? [t.criteriaK, t.criteriaAcr, t.criteriaEu]
            : [t.criteriaAcr, t.criteriaK, t.criteriaEu]
          ).map((content) => (
            <CriteriaSection key={content.heading} content={content} />
          ))}

          <RadsPageInfo lang={lang} slug="tirads" faq={locale === "ko" ? buildFaqJsonLd(RADS_KO_FAQ.tirads, "ko") : faqJsonLd} />

          <footer className="mt-10 space-y-2 border-t border-border pt-5 text-xs leading-relaxed text-foreground/70">
            <p>
              <strong>{t.disclaimerLabel}:</strong> {t.disclaimer}
            </p>
            <p>
              <strong>References:</strong> ACR TI-RADS — Tessler et al., JACR
              2017. K-TIRADS — Ha et al., Korean J Radiol 2021;22(12):2094-2123.
              EU-TIRADS — Russ et al., Eur Thyroid J 2017.
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
