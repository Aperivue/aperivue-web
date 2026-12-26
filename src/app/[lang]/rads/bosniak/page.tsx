import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../dictionaries";
import RenalCystReportGenerator from "./RenalCystReportGenerator";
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
    title: "Bosniak Classification 2019 Calculator for Cystic Renal Masses",
    description:
      "Free Bosniak classification version 2019 calculator for cystic renal masses on CT and MRI. Class I, II, IIF, III or IV from wall, septa and nodules, with follow-up and a PACS-ready report.",
    keywords: [
      "Bosniak calculator",
      "Bosniak classification 2019",
      "Bosniak IIF",
      "cystic renal mass",
      "renal cyst classification",
      "Bosniak MRI",
      "Bosniak follow-up",
      "radiology calculator",
      "structured reporting",
      "PACS",
    ],
    alternates: buildAlternates(lang, "/rads/bosniak"),
    ...(lang === "ko" ? RADS_KO_META.bosniak : {}),
  };
}

const REFERENCE =
  "Silverman SG, Pedrosa I, Ellis JH, et al. Bosniak Classification of Cystic Renal Masses, Version 2019: An Update Proposal and Needs Assessment. Radiology. 2019;292(2):475-488. Schieda N, Davenport MS, Krishna S, et al. Bosniak Classification of Cystic Renal Masses, Version 2019: A Pictorial Guide to Clinical Use. RadioGraphics. 2021;41(3):814-828.";

const PAGE_TEXT = {
  en: {
    title: "Bosniak Classification 2019 Calculator",
    subtitle: "Cystic renal masses · CT and MRI · Class I to IV · PACS-ready output",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    mwpName: "Bosniak Classification 2019 Calculator & Report Generator",
    mwpDescription: "Free calculator and report generator for cystic renal masses on CT and MRI, based on the Bosniak classification, version 2019.",
    protocol: {
      heading: "Bosniak classification, version 2019: renal mass protocol CT or MRI",
      caption: "The highest class of any finding applies.",
      columnLabels: { category: "Class", risk: "Findings", management: "Management" },
      categories: [
        { category: "I", risk: "Simple fluid, wall ≤2 mm, no septa or calcification", management: "No follow-up" },
        { category: "II", risk: "1–3 thin septa, any calcification, or homogeneous >20 HU without enhancement", management: "No follow-up" },
        { category: "IIF", risk: "Enhancing wall or septum of 3 mm, or ≥4 thin enhancing septa", management: "Imaging at 6 and 12 months, then yearly for a total of 5 years" },
        { category: "III", risk: "Enhancing wall or septum ≥4 mm, or irregular (≤3 mm, obtuse margins)", management: "Consider urology consultation" },
        { category: "IV", risk: "Enhancing nodule: ≥4 mm with obtuse margins, or any size with acute margins", management: "Consider urology consultation" },
      ],
      rulesHeading: "How the calculator applies the table",
      rules: [
        "A cystic mass has less than about 25% enhancing tissue. Solid or necrotic masses, infectious, inflammatory and vascular causes, and patients with a hereditary renal cancer syndrome get no class.",
        "Enhancement is clearly visible, or is measured as ≥20 HU on CT or ≥15% signal increase on MRI.",
        "On MRI, nonenhancing septa of any number are class II. Heterogeneous T1 hyperintensity on unenhanced fat-saturated images is class IIF, unless another finding is class III or IV.",
        "A heterogeneous nonenhancing mass on CT gets no class, because MRI is recommended first. Four or more septa with some that do not enhance, or a nonenhancing wall or septum ≥3 mm, count as heterogeneous.",
        "Some combinations on MRI, such as a nonenhancing wall ≥3 mm, are not in the table. The calculator gives no class and says so.",
        "Abundant calcification on CT, and a homogeneous hyperattenuating mass larger than 3 cm, stay in class II with a note to consider MRI.",
        "Size and growth do not change the class.",
      ],
    },
    incomplete: {
      heading: "Bosniak classification, version 2019: other CT and MRI exams",
      caption: "Homogeneous masses with a thin smooth wall, no septa and no calcification.",
      columnLabels: { category: "Exam", risk: "Class II", management: "Notes" },
      categories: [
        { category: "Noncontrast CT", risk: "−9 to 20 HU, or ≥70 HU", management: "Consider MRI when a mass of ≥70 HU is larger than 3 cm" },
        { category: "Portal venous CT", risk: "21 to 30 HU", management: "−9 to 20 HU is class I" },
        { category: "Any CT", risk: "Low attenuation, too small to characterize", management: "No follow-up" },
        { category: "Noncontrast MRI", risk: "Markedly T2 hyperintense (similar to CSF), or markedly T1 hyperintense (about ×2.5 parenchyma)", management: "No follow-up" },
      ],
      rulesHeading: "Notes on these exams",
      rules: [
        "Any other appearance gets no class. The calculator suggests a renal mass protocol exam.",
        "The role of US beyond the diagnosis of a simple cyst is uncertain in version 2019, so the calculator does not take US findings.",
      ],
    },
    faq: [
      {
        q: "What changed in the Bosniak classification, version 2019?",
        a: "MRI criteria were added, and terms such as thin (≤2 mm), minimally thickened (3 mm), thick (≥4 mm), few (1–3) and many (≥4) were defined. Calcification of any type and homogeneous nonenhancing masses >3 cm moved to class II.",
      },
      {
        q: "How is irregular thickening told apart from a nodule?",
        a: "By the margins and the height of the enhancing protrusion. Obtuse margins and ≤3 mm is irregular thickening, class III. Obtuse margins and ≥4 mm, or acute margins at any size, is a nodule, class IV.",
      },
      {
        q: "How is a Bosniak IIF mass followed?",
        a: "Generally with imaging at 6 and 12 months, then yearly for a total of 5 years. Morphologic change matters, not growth alone.",
      },
      {
        q: "Is this a medical device?",
        a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment.",
      },
    ],
  },
  ko: {
    title: "Bosniak Classification 2019 Calculator",
    subtitle: "신장 cystic mass · CT와 MRI · Class I–IV · PACS에 붙여 넣을 영문 판독문",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    mwpName: "Bosniak 2019 계산기 및 리포트 생성기",
    mwpDescription: "Bosniak classification version 2019에 따라 신장 cystic mass의 class와 판독문을 만드는 무료 계산기.",
    protocol: {
      heading: "Bosniak classification, version 2019: renal mass protocol CT or MRI",
      caption: "여러 소견이 있으면 가장 높은 class를 줍니다.",
      columnLabels: { category: "Class", risk: "Findings", management: "Management" },
      categories: [
        { category: "I", risk: "Simple fluid, wall ≤2 mm, septa와 calcification 없음", management: "추적 불필요" },
        { category: "II", risk: "Thin septa 1–3개, 모든 형태의 calcification, 또는 enhancement 없는 homogeneous >20 HU", management: "추적 불필요" },
        { category: "IIF", risk: "3 mm enhancing wall 또는 septum, 또는 thin enhancing septa ≥4개", management: "6개월과 12개월, 이후 매년, 총 5년간 영상 추적" },
        { category: "III", risk: "≥4 mm enhancing wall 또는 septum, 또는 irregular (≤3 mm, obtuse margin)", management: "비뇨의학과 협진 고려" },
        { category: "IV", risk: "Enhancing nodule: obtuse margin이면 ≥4 mm, acute margin이면 크기 무관", management: "비뇨의학과 협진 고려" },
      ],
      rulesHeading: "How the calculator applies the table",
      rules: [
        "Cystic mass는 enhancing tissue가 약 25% 미만인 mass입니다. Solid 또는 necrotic mass, 감염·염증·혈관 원인, hereditary renal cancer syndrome 환자에게는 class를 주지 않습니다.",
        "Enhancement는 눈으로 분명히 보이거나, CT에서 ≥20 HU 또는 MRI에서 signal이 ≥15% 증가한 경우입니다.",
        "MRI에서 nonenhancing septa는 개수와 관계없이 class II입니다. Unenhanced fat-saturated T1에서 heterogeneous hyperintensity가 보이면 class IIF이며, 다른 소견이 class III나 IV이면 그 class를 따릅니다.",
        "CT에서 heterogeneous nonenhancing mass는 MRI가 먼저 권고되므로 class를 주지 않습니다. Enhancement가 없는 septa를 포함해 septa가 ≥4개이거나, nonenhancing wall 또는 septum이 ≥3 mm이면 heterogeneous로 봅니다.",
        "MRI의 ≥3 mm nonenhancing wall처럼 표에 없는 조합도 있습니다. 이때는 class를 주지 않고 그 이유를 표시합니다.",
        "CT에서 calcification이 매우 많거나 homogeneous hyperattenuating mass가 3 cm보다 크면 class II로 두고 MRI를 고려하라는 문구를 붙입니다.",
        "크기와 성장 속도는 class를 바꾸지 않습니다.",
      ],
    },
    incomplete: {
      heading: "Bosniak classification, version 2019: other CT and MRI exams",
      caption: "Wall이 얇고 매끈하며 septa와 calcification이 없는 homogeneous mass에만 적용합니다.",
      columnLabels: { category: "Exam", risk: "Class II", management: "Notes" },
      categories: [
        { category: "Noncontrast CT", risk: "−9 to 20 HU 또는 ≥70 HU", management: "≥70 HU mass가 3 cm보다 크면 MRI 고려" },
        { category: "Portal venous CT", risk: "21 to 30 HU", management: "−9 to 20 HU는 class I" },
        { category: "Any CT", risk: "Low attenuation, too small to characterize", management: "추적 불필요" },
        { category: "Noncontrast MRI", risk: "Markedly T2 hyperintense (CSF와 비슷) 또는 markedly T1 hyperintense (parenchyma의 약 2.5배)", management: "추적 불필요" },
      ],
      rulesHeading: "Notes on these exams",
      rules: [
        "그 밖의 소견에는 class를 주지 않고 renal mass protocol 검사를 제안합니다.",
        "Version 2019에서 US의 역할은 simple cyst 진단 외에는 확립되지 않아, 이 계산기는 US 소견을 받지 않습니다.",
      ],
    },
    faq: [
      {
        q: "Bosniak version 2019에서 무엇이 바뀌었나요?",
        a: "MRI 기준이 추가되었고 thin (≤2 mm), minimally thickened (3 mm), thick (≥4 mm), few (1–3개), many (≥4개)의 정의가 생겼습니다. 모든 형태의 calcification과 >3 cm homogeneous nonenhancing mass는 class II가 되었습니다.",
      },
      {
        q: "Irregular thickening과 nodule은 어떻게 구분하나요?",
        a: "Enhancing protrusion의 margin과 높이로 구분합니다. Obtuse margin이고 ≤3 mm이면 irregular thickening으로 class III입니다. Obtuse margin이고 ≥4 mm이거나, 크기와 관계없이 acute margin이면 nodule로 class IV입니다.",
      },
      {
        q: "Bosniak IIF는 어떻게 추적하나요?",
        a: "보통 6개월과 12개월, 이후 매년 영상 검사를 해서 총 5년간 추적합니다. 크기만 커지는 것보다 morphologic change가 중요합니다.",
      },
      {
        q: "의료기기인가요?",
        a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
      },
    ],
  },
} as const;

export default async function BosniakPage({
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
    url: ogUrl(lang, "/rads/bosniak"),
    inLanguage: locale,
    about: { "@type": "MedicalTest", name: "Bosniak classification of cystic renal masses, version 2019" },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: RADS_BY_SLUG["bosniak"].datePublished,
    dateModified: DATE_MODIFIED,
    citation: RADS_BY_SLUG["bosniak"].citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "bosniak"));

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
        <RadsPageHeader slug="bosniak" lang={locale} title={t.title} subtitle={t.subtitle} />

        <RenalCystReportGenerator />

        <div className="max-w-4xl">
          <CriteriaSection content={t.protocol} />
          <CriteriaSection content={t.incomplete} />

          <RadsPageInfo lang={lang} slug="bosniak" faq={faqJsonLd} />

          <footer className="mt-10 space-y-2 border-t border-border pt-5 text-xs leading-relaxed text-foreground/70">
            <p>
              <strong>Disclaimer:</strong> {t.disclaimer}
            </p>
            <p>
              <strong>Reference:</strong> {REFERENCE}
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
