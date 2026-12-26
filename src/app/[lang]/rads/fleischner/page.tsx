import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../dictionaries";
import FleischnerReportGenerator from "./FleischnerReportGenerator";
import { buildAlternates, ogUrl, SITE_AUTHOR, buildBreadcrumb } from "@/lib/seo";
import { RADS_BY_SLUG, radsBreadcrumbItems, LAST_REVIEWED, DATE_MODIFIED } from "@/lib/rads/registry";
import { JsonLd } from "@/components/JsonLd";
import RadsPageHeader from "@/components/rads/RadsPageHeader";
import CriteriaSection from "@/components/rads/CriteriaSection";
import RadsPageInfo from "@/components/rads/RadsPageInfo";
import { RADS_KO_META } from "@/lib/rads/pageCopy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: "Fleischner 2017 Calculator & Pulmonary Nodule Report Generator",
    description:
      "Free Fleischner Society 2017 calculator for incidental pulmonary nodules on CT. Solid, ground-glass and part-solid nodules, single or multiple, with the follow-up recommendation and a PACS-ready report.",
    keywords: [
      "Fleischner calculator",
      "Fleischner 2017",
      "Fleischner criteria",
      "incidental pulmonary nodule",
      "pulmonary nodule follow-up",
      "ground-glass nodule",
      "part-solid nodule",
      "chest CT",
      "radiology calculator",
      "structured reporting",
      "PACS",
    ],
    alternates: buildAlternates(lang, "/rads/fleischner"),
    ...(lang === "ko" ? RADS_KO_META.fleischner : {}),
  };
}

const PAGE_TEXT = {
  en: {
    title: "Fleischner 2017 Calculator & Pulmonary Nodule Report Generator",
    subtitle: "Incidental pulmonary nodules on CT · Solid and subsolid · Single or multiple · PACS-ready output",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    reference:
      "MacMahon H, et al. Guidelines for Management of Incidental Pulmonary Nodules Detected on CT Images: From the Fleischner Society 2017. Radiology. 2017;284(1):228-243.",
    mwpName: "Fleischner 2017 Calculator & Report Generator",
    mwpDescription: "Free calculator and report generator for incidental pulmonary nodules on CT, based on the Fleischner Society 2017 guideline.",
    solid: {
      heading: "Fleischner 2017: solid nodules",
      caption: "Follow-up by number, size and risk of lung cancer, as used in the calculator.",
      columnLabels: { category: "Nodule", risk: "Low risk", management: "High risk" },
      categories: [
        { category: "Single, <6 mm", risk: "No routine follow-up", management: "Optional CT at 12 months" },
        { category: "Single, 6–8 mm", risk: "CT at 6–12 months, then consider CT at 18–24 months", management: "CT at 6–12 months, then CT at 18–24 months" },
        { category: "Single, >8 mm", risk: "Consider CT at 3 months, PET/CT, or tissue sampling", management: "Consider CT at 3 months, PET/CT, or tissue sampling" },
        { category: "Multiple, all <6 mm", risk: "No routine follow-up", management: "Optional CT at 12 months" },
        { category: "Multiple, any ≥6 mm", risk: "CT at 3–6 months, then consider CT at 18–24 months", management: "CT at 3–6 months, then CT at 18–24 months" },
      ],
      rulesHeading: "When and how the guideline is used",
      rules: [
        "It is for incidental nodules in patients aged 35 or older. It is not for lung cancer screening, patients with a known primary cancer, or immunosuppressed patients.",
        "Size is the mean of the long and short axes, rounded to the nearest millimeter.",
        "The solid component of a part-solid nodule is measured by its long axis (Bankier et al., Radiology 2017, Figures 16 and 17).",
        "With several nodules, the most suspicious one guides management. It may not be the largest.",
        "When the most suspicious solid nodule is >8 mm, the guideline text also applies the options for a solitary nodule: CT at 3 months, PET/CT, or tissue sampling.",
        "Low risk is an estimated cancer risk under 5%. High risk combines the intermediate (5–65%) and high (>65%) groups.",
        "A nodule with benign calcification or fat, or a typical perifissural or juxtapleural lymph node, needs no follow-up.",
      ],
    },
    subsolid: {
      heading: "Fleischner 2017: subsolid nodules",
      caption: "Follow-up by nodule type and size. The risk group is not used.",
      columnLabels: { category: "Nodule", risk: "<6 mm", management: "≥6 mm" },
      categories: [
        { category: "Pure ground-glass", risk: "No routine follow-up", management: "CT at 6–12 months to confirm persistence, then CT every 2 years until 5 years" },
        { category: "Part-solid", risk: "No routine follow-up", management: "CT at 3–6 months to confirm persistence. If unchanged and the solid component remains <6 mm, annual CT for 5 years" },
        { category: "Multiple", risk: "CT at 3–6 months. If stable, consider CT at 2 and 4 years", management: "CT at 3–6 months. Base further management on the most suspicious nodule" },
      ],
      rulesHeading: "Notes on subsolid nodules",
      rules: [
        "For selected suspicious ground-glass nodules <6 mm, consider CT at 2 and 4 years.",
        "If a ground-glass nodule develops a solid component or grows, consider resection.",
        "A persistent part-solid nodule with a solid component ≥6 mm is highly suspicious.",
        "For a part-solid nodule with a solid component ≥6 mm, the guideline text recommends PET/CT, biopsy, or resection if the margin is lobulated, there is a cystic component, the solid component grows, or it is >8 mm.",
      ],
    },
    faq: [
      {
        q: "When should I use Fleischner instead of Lung-RADS?",
        a: "Use Fleischner 2017 for a nodule found incidentally on CT in a patient aged 35 or older. Use Lung-RADS for a nodule found at lung cancer screening. Fleischner does not apply to patients with a known primary cancer or immunosuppression.",
      },
      {
        q: "How is nodule size measured?",
        a: "Enter the long and short axes. The calculator averages them and rounds the mean to the nearest millimeter, so 8 x 6 mm is 7 mm. For the solid component of a part-solid nodule it uses the long axis, so 9 x 4 mm is 9 mm.",
      },
      {
        q: "Does a nodule smaller than 6 mm need follow-up?",
        a: "Usually not. For a solid nodule <6 mm in a high-risk patient, CT at 12 months is optional. Multiple subsolid nodules <6 mm are the exception: CT at 3–6 months is recommended.",
      },
      {
        q: "Is this a medical device?",
        a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment.",
      },
    ],
  },
  ko: {
    title: "Fleischner 2017 Calculator",
    subtitle: "CT에서 우연히 발견된 폐결절 · Solid와 subsolid · 단일 또는 여러 결절 · PACS에 붙여 넣을 영문 판독문",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    reference:
      "MacMahon H, et al. Guidelines for Management of Incidental Pulmonary Nodules Detected on CT Images: From the Fleischner Society 2017. Radiology. 2017;284(1):228-243.",
    mwpName: "Fleischner 2017 계산기 및 리포트 생성기",
    mwpDescription: "Fleischner Society 2017 가이드라인에 따라 CT에서 우연히 발견된 폐결절의 추적 권고와 판독문을 만드는 무료 계산기.",
    solid: {
      heading: "Fleischner 2017: solid nodules",
      caption: "결절 수, 크기, 폐암 위험도에 따른 추적 권고입니다. 계산기와 같은 기준입니다.",
      columnLabels: { category: "Nodule", risk: "Low risk", management: "High risk" },
      categories: [
        { category: "단일, <6 mm", risk: "정기 추적 불필요", management: "12개월 후 CT (선택)" },
        { category: "단일, 6–8 mm", risk: "6–12개월 후 CT, 이후 18–24개월에 CT 고려", management: "6–12개월 후 CT, 이후 18–24개월에 CT" },
        { category: "단일, >8 mm", risk: "3개월 후 CT, PET/CT 또는 tissue sampling 고려", management: "3개월 후 CT, PET/CT 또는 tissue sampling 고려" },
        { category: "여러 개, 모두 <6 mm", risk: "정기 추적 불필요", management: "12개월 후 CT (선택)" },
        { category: "여러 개, 하나 이상 ≥6 mm", risk: "3–6개월 후 CT, 이후 18–24개월에 CT 고려", management: "3–6개월 후 CT, 이후 18–24개월에 CT" },
      ],
      rulesHeading: "When and how the guideline is used",
      rules: [
        "35세 이상에서 우연히 발견된 결절에 씁니다. 폐암 검진, primary cancer가 있는 환자, 면역저하 환자에는 적용하지 않습니다.",
        "크기는 장경과 단경의 평균을 가장 가까운 mm로 반올림한 값입니다.",
        "Part-solid nodule의 solid component는 장경으로 잽니다 (Bankier et al., Radiology 2017, Figure 16, 17).",
        "결절이 여러 개면 가장 의심스러운 결절을 기준으로 판단합니다. 가장 큰 결절이 아닐 수도 있습니다.",
        "가장 의심스러운 solid nodule이 >8 mm이면, 가이드라인 본문에 따라 단일 결절의 선택지인 3개월 후 CT, PET/CT, tissue sampling도 고려합니다.",
        "Low risk는 추정 폐암 위험도 5% 미만입니다. High risk는 intermediate(5–65%)와 high(>65%)를 합친 것입니다.",
        "Benign calcification이나 fat이 있는 결절, 전형적인 perifissural 또는 juxtapleural lymph node는 추적하지 않아도 됩니다.",
      ],
    },
    subsolid: {
      heading: "Fleischner 2017: subsolid nodules",
      caption: "결절 유형과 크기에 따른 추적 권고입니다. 위험도는 쓰지 않습니다.",
      columnLabels: { category: "Nodule", risk: "<6 mm", management: "≥6 mm" },
      categories: [
        { category: "Pure ground-glass", risk: "정기 추적 불필요", management: "6–12개월 후 CT로 지속 여부 확인, 이후 5년까지 2년마다 CT" },
        { category: "Part-solid", risk: "정기 추적 불필요", management: "3–6개월 후 CT로 지속 여부 확인. 변화가 없고 solid component가 계속 <6 mm이면 5년간 매년 CT" },
        { category: "여러 개", risk: "3–6개월 후 CT. 변화가 없으면 2년과 4년에 CT 고려", management: "3–6개월 후 CT. 이후 관리는 가장 의심스러운 결절 기준" },
      ],
      rulesHeading: "Notes on subsolid nodules",
      rules: [
        "<6 mm ground-glass nodule 중 의심스러운 일부는 2년과 4년에 CT를 고려합니다.",
        "Ground-glass nodule에 solid component가 생기거나 크기가 커지면 resection을 고려합니다.",
        "지속되는 part-solid nodule의 solid component가 ≥6 mm이면 highly suspicious로 봅니다.",
        "Part-solid nodule의 solid component가 ≥6 mm이고, lobulated margin 또는 cystic component가 있거나 solid component가 커지거나 >8 mm이면 가이드라인 본문에서 PET/CT, biopsy 또는 resection을 권고합니다.",
      ],
    },
    faq: [
      {
        q: "Lung-RADS와 언제 구분해서 쓰나요?",
        a: "35세 이상 환자의 CT에서 우연히 발견된 결절에는 Fleischner 2017을, 폐암 검진에서 발견된 결절에는 Lung-RADS를 씁니다. Primary cancer가 있거나 면역저하 상태인 환자에는 Fleischner를 적용하지 않습니다.",
      },
      {
        q: "결절 크기는 어떻게 재나요?",
        a: "장경과 단경을 입력하면 평균을 내고 가장 가까운 mm로 반올림합니다. 예를 들어 8 x 6 mm는 7 mm입니다. Part-solid nodule의 solid component는 장경을 쓰므로 9 x 4 mm는 9 mm입니다.",
      },
      {
        q: "6 mm보다 작은 결절도 추적해야 하나요?",
        a: "대부분 필요하지 않습니다. High risk 환자의 <6 mm solid nodule은 12개월 후 CT를 선택할 수 있습니다. 예외는 여러 개의 <6 mm subsolid nodule로, 3–6개월 후 CT를 권고합니다.",
      },
      {
        q: "의료기기인가요?",
        a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
      },
    ],
  },
} as const;

export default async function FleischnerPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const locale = lang as "en" | "ko";
  const t = PAGE_TEXT[locale];

  const medicalWebPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: t.mwpName,
    description: t.mwpDescription,
    url: ogUrl(lang, "/rads/fleischner"),
    inLanguage: locale,
    about: { "@type": "MedicalTest", name: "Fleischner Society 2017 incidental pulmonary nodule assessment" },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: RADS_BY_SLUG["fleischner"].datePublished,
    dateModified: DATE_MODIFIED,
    citation: RADS_BY_SLUG["fleischner"].citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "fleischner"));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: t.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main className="flex-1 px-4 py-5 md:px-6 md:py-6">
      <JsonLd data={medicalWebPageJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <div className="mx-auto max-w-6xl">
        <RadsPageHeader
          slug="fleischner"
          lang={locale}
          title={t.title}
          subtitle={t.subtitle}
        />

        <FleischnerReportGenerator />

        <div className="max-w-4xl">
          <CriteriaSection content={t.solid} />
          <CriteriaSection content={t.subsolid} />

          <RadsPageInfo lang={lang} slug="fleischner" faq={faqJsonLd} />

          <footer className="mt-10 space-y-2 border-t border-border pt-5 text-xs leading-relaxed text-foreground/70">
            <p>
              <strong>Disclaimer:</strong> {t.disclaimer}
            </p>
            <p>
              <strong>Reference:</strong> {t.reference}
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
