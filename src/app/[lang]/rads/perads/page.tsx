import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../dictionaries";
import PulmonaryEmbolismReportGenerator from "./PulmonaryEmbolismReportGenerator";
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
    title: "PE-RADS v2026 Calculator for Pulmonary Embolism CT",
    description:
      "Free PE-RADS v2026 calculator for acute pulmonary embolism on CT and MR angiography. Grade 0 to 4 or N from the most proximal clot, with L, E, RV+ and T+ modifiers and a PACS-ready report.",
    keywords: [
      "PE-RADS calculator",
      "PE-RADS 2026",
      "pulmonary embolism CT",
      "CT pulmonary angiography report",
      "RV/LV ratio",
      "right heart thrombus",
      "subsegmental pulmonary embolism",
      "radiology calculator",
      "structured reporting",
      "PACS",
    ],
    alternates: buildAlternates(lang, "/rads/perads"),
    ...(lang === "ko" ? RADS_KO_META.perads : {}),
  };
}

const REFERENCE =
  "American College of Radiology. PE-RADS v2026 Assessment Categories; PE-RADS v2026 Lexicon. July 2026. Koweek LM, Agarwal P, Brosnahan SB, et al. Pulmonary Embolism Reporting and Data System (PE-RADS) v2026 for the Diagnosis of Acute Pulmonary Embolism on CT and MR Angiography. Radiology. 2026;320(1):e252721.";

const PAGE_TEXT = {
  en: {
    title: "PE-RADS v2026 Calculator",
    subtitle: "Acute pulmonary embolism · CT and MR angiography · Grade 0 to 4 and N · PACS-ready output",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    mwpName: "PE-RADS v2026 Calculator & Report Generator",
    mwpDescription: "Free calculator and report generator for acute pulmonary embolism on CT and MR angiography, based on PE-RADS v2026.",
    grades: {
      heading: "PE-RADS v2026: grades",
      caption: "One grade per patient, set by the most proximal acute PE.",
      columnLabels: { category: "Grade", risk: "Findings", management: "Management considerations" },
      categories: [
        { category: "0", risk: "No acute PE", management: "Consider an alternative diagnosis" },
        { category: "1", risk: "Subsegmental", management: "Anticoagulation and bleeding risk, symptoms and VTE risk factors. Consider lower extremity venous imaging if isolated" },
        { category: "2", risk: "Segmental", management: "Anticoagulation and bleeding risk, symptoms and VTE risk factors" },
        { category: "3", risk: "Lobar or interlobar, past the upper lobe artery takeoff", management: "Anticoagulation and bleeding risk, PE risk stratification" },
        { category: "4", risk: "Central: main, right or left pulmonary artery", management: "Anticoagulation and bleeding risk, PE risk stratification" },
        { category: "N", risk: "Nondiagnostic: PE not excluded in the main or lobar arteries", management: "Consider alternative imaging, or repeat CT or MR angiography" },
      ],
      rulesHeading: "How the calculator applies the table",
      rules: [
        "L and N are used only when no acute PE is identified. A segmental PE on a limited study is grade 2, and the report states the image quality.",
        "Without acute PE, an exception is written 0/E, as in the worked example of the article. The note to the ACR table says that E stands in place of the location.",
        "PE-RADS applies to studies done to look for PE. Septic emboli are not graded.",
        "PE-RADS does not say how to grade a subacute clot (2–12 weeks). The reader decides whether to enter it as acute PE or as an exception.",
        "The considerations apply to a population. Individual patient factors decide the treatment.",
      ],
    },
    modifiers: {
      heading: "PE-RADS v2026: modifiers",
      caption: "Written after the grade in this order: exception, RV, thrombus. Example: 3/E/RV+/T+.",
      columnLabels: { category: "Modifier", risk: "Meaning", management: "Management considerations" },
      categories: [
        { category: "L", risk: "No PE identified, segmental or subsegmental arteries not fully assessable. Always 0L", management: "Next steps from the clinical assessment" },
        { category: "E", risk: "Filling defect that is not acute PE, such as chronic thromboembolism, sarcoma or tumor embolus", management: "State the location and the presumed type" },
        { category: "RV+", risk: "RV/LV ratio ≥1.0", management: "Grade 1: consider a workup for the cause. Grade 2: consider cardiovascular assessment. Grades 3 and 4: also assess for reperfusion therapy and consult a PE specialist" },
        { category: "T+", risk: "Definite thrombus in the right atrium or right ventricle", management: "PE specialist consultation and cardiovascular assessment. Cardiac, surgical or interventional consultation if it crosses a patent foramen ovale" },
      ],
      rulesHeading: "Notes on the modifiers",
      rules: [
        "The article adds RV+ to grades 1 to 4, and the note to the ACR table also shows it with N and 0L. The calculator does not add RV+ to grade 0 and states the RV enlargement in the report.",
        "The table has no advice for RV+ with N or 0L.",
        "RV and LV diameters are compared as typed, without rounding. Axial, four-chamber and volumetric measurements are all accepted.",
        "Leaving out T+ does not mean that right heart thrombus is excluded.",
        "Septal bowing, contrast reflux, pulmonary artery enlargement and infarcts are not modifiers. They can be described in the report.",
      ],
    },
    faq: [
      {
        q: "What is PE-RADS?",
        a: "A reporting system for acute pulmonary embolism on CT and MR angiography, released by the American College of Radiology in July 2026. The grade is the location of the most proximal clot, and modifiers describe image quality, other filling defects, the right ventricle and right heart thrombus.",
      },
      {
        q: "Which RV/LV ratio counts as RV enlargement?",
        a: "1.0 or more. Published studies use thresholds from 0.9 to 1.0, and PE-RADS chose 1.0 to favor specificity.",
      },
      {
        q: "What is the difference between PE-RADS 0L and N?",
        a: "In 0L the central arteries can be assessed and show no PE, but the segmental or subsegmental arteries cannot be fully assessed. N means that PE cannot be excluded in the main or lobar arteries.",
      },
      {
        q: "Is this a medical device?",
        a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment.",
      },
    ],
  },
  ko: {
    title: "PE-RADS v2026 Calculator",
    subtitle: "Acute pulmonary embolism · CT와 MR angiography · Grade 0–4와 N · PACS에 붙여 넣을 영문 판독문",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    mwpName: "PE-RADS v2026 계산기 및 리포트 생성기",
    mwpDescription: "PE-RADS v2026에 따라 급성 폐색전증 CT·MR angiography의 카테고리와 판독문을 만드는 무료 계산기.",
    grades: {
      heading: "PE-RADS v2026: grades",
      caption: "환자마다 grade 하나를 주며, 가장 근위부의 acute PE로 정합니다.",
      columnLabels: { category: "Grade", risk: "Findings", management: "Management considerations" },
      categories: [
        { category: "0", risk: "No acute PE", management: "다른 진단 고려" },
        { category: "1", risk: "Subsegmental", management: "Anticoagulation과 bleeding risk, 증상과 VTE risk factor 평가. Isolated이면 lower extremity venous imaging 고려" },
        { category: "2", risk: "Segmental", management: "Anticoagulation과 bleeding risk, 증상과 VTE risk factor 평가" },
        { category: "3", risk: "Lobar 또는 interlobar, upper lobe artery takeoff 이후", management: "Anticoagulation과 bleeding risk, PE risk stratification" },
        { category: "4", risk: "Central: main, right 또는 left pulmonary artery", management: "Anticoagulation과 bleeding risk, PE risk stratification" },
        { category: "N", risk: "Nondiagnostic: main 또는 lobar artery에서 PE를 배제할 수 없음", management: "다른 영상 검사 또는 CT·MR angiography 재검 고려" },
      ],
      rulesHeading: "How the calculator applies the table",
      rules: [
        "L과 N은 acute PE가 보이지 않을 때만 씁니다. Limited study에서 segmental PE가 보이면 grade 2이고, 영상의 질은 판독문에 적습니다.",
        "Acute PE 없이 exception만 있으면 논문의 예시대로 0/E로 적습니다. ACR 표의 주석에는 E를 위치 대신 쓴다고 되어 있습니다.",
        "PE-RADS는 PE를 보기 위해 시행한 검사에 적용합니다. Septic emboli는 분류하지 않습니다.",
        "Subacute clot (2–12 weeks)을 어떻게 분류하는지는 PE-RADS에 나오지 않습니다. Acute PE로 입력할지 exception으로 입력할지는 판독자가 정합니다.",
        "Management considerations는 환자 집단을 기준으로 한 내용입니다. 치료는 환자별 상황에 따라 정합니다.",
      ],
    },
    modifiers: {
      heading: "PE-RADS v2026: modifiers",
      caption: "Grade 뒤에 exception, RV, thrombus 순서로 적습니다. 예: 3/E/RV+/T+",
      columnLabels: { category: "Modifier", risk: "Meaning", management: "Management considerations" },
      categories: [
        { category: "L", risk: "PE는 보이지 않지만 segmental 또는 subsegmental artery를 충분히 평가할 수 없음. 항상 0L로 표기", management: "임상 평가에 따라 다음 단계 결정" },
        { category: "E", risk: "Acute PE가 아닌 filling defect. 예: chronic thromboembolism, sarcoma, tumor embolus", management: "위치와 추정되는 원인을 기술" },
        { category: "RV+", risk: "RV/LV ratio ≥1.0", management: "Grade 1: 원인 검사 고려. Grade 2: 심혈관 평가 고려. Grade 3과 4: reperfusion therapy 평가와 PE specialist 협진 추가" },
        { category: "T+", risk: "Right atrium 또는 right ventricle의 definite thrombus", management: "PE specialist 협진과 심혈관 평가. Patent foramen ovale를 지나면 cardiac intervention 또는 외과·인터벤션 협진" },
      ],
      rulesHeading: "Notes on the modifiers",
      rules: [
        "논문은 RV+를 grade 1–4에 붙이고, ACR 표의 주석에는 N과 0L에 붙인 표기도 있습니다. 계산기는 grade 0에 RV+를 붙이지 않고 RV enlargement를 판독문에 적습니다.",
        "N 또는 0L에 RV+가 붙을 때의 권고는 표에 없습니다.",
        "RV와 LV 지름은 반올림하지 않고 입력한 값으로 비교합니다. Axial, four-chamber, volumetric 측정을 모두 쓸 수 있습니다.",
        "T+가 없다고 해서 right heart thrombus가 배제된 것은 아닙니다.",
        "Septal bowing, contrast reflux, pulmonary artery enlargement, infarct는 modifier가 아닙니다. 판독문에는 적을 수 있습니다.",
      ],
    },
    faq: [
      {
        q: "PE-RADS는 무엇인가요?",
        a: "CT와 MR angiography에서 급성 폐색전증을 판독하는 보고 체계로, American College of Radiology가 2026년 7월에 발표했습니다. 가장 근위부 clot의 위치로 grade를 정하고, 영상의 질, 다른 filling defect, right ventricle, right heart thrombus를 modifier로 표시합니다.",
      },
      {
        q: "RV/LV ratio가 얼마부터 RV enlargement인가요?",
        a: "1.0 이상입니다. 연구마다 0.9에서 1.0 사이의 기준을 쓰는데, PE-RADS는 specificity를 높이기 위해 1.0을 택했습니다.",
      },
      {
        q: "PE-RADS 0L과 N은 어떻게 다른가요?",
        a: "0L은 central artery에는 PE가 없지만 segmental 또는 subsegmental artery를 충분히 평가할 수 없는 경우입니다. N은 main 또는 lobar artery에서 PE를 배제할 수 없는 경우입니다.",
      },
      {
        q: "의료기기인가요?",
        a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
      },
    ],
  },
} as const;

export default async function PeradsPage({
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
    url: ogUrl(lang, "/rads/perads"),
    inLanguage: locale,
    about: { "@type": "MedicalTest", name: "PE-RADS v2026" },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: RADS_BY_SLUG["perads"].datePublished,
    dateModified: DATE_MODIFIED,
    citation: RADS_BY_SLUG["perads"].citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "perads"));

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
        <RadsPageHeader slug="perads" lang={locale} title={t.title} subtitle={t.subtitle} />

        <PulmonaryEmbolismReportGenerator />

        <div className="max-w-4xl">
          <CriteriaSection content={t.grades} />
          <CriteriaSection content={t.modifiers} />

          <RadsPageInfo lang={lang} slug="perads" faq={faqJsonLd} />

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
