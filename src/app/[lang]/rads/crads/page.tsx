import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../dictionaries";
import ColonReportGenerator from "./ColonReportGenerator";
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
    title: "C-RADS v2023 Calculator & CT Colonography Report Generator",
    description:
      "Free C-RADS v2023 calculator for CT colonography. Colonic categories C0 to C4 with C2a and C2b, extracolonic categories E1/E2 to E4, management and a PACS-ready report.",
    keywords: [
      "C-RADS calculator",
      "C-RADS 2023",
      "C-RADS C2b",
      "CT colonography",
      "virtual colonoscopy",
      "colon polyp size",
      "extracolonic findings",
      "radiology calculator",
      "structured reporting",
      "PACS",
    ],
    alternates: buildAlternates(lang, "/rads/crads"),
    ...(lang === "ko" ? RADS_KO_META.crads : {}),
  };
}

const REFERENCE =
  "Yee J, et al. CT Colonography Reporting and Data System (C-RADS): Version 2023 Update. Radiology. 2024;310(1):e232007. American College of Radiology. C-RADS v2023 Assessment Categories. January 2024.";

const PAGE_TEXT = {
  en: {
    title: "C-RADS v2023 Calculator & CT Colonography Report Generator",
    subtitle: "CT colonography · Colonic and extracolonic categories · Management · PACS-ready output",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    mwpName: "C-RADS v2023 Calculator & Report Generator",
    mwpDescription: "Free calculator and report generator for CT colonography, based on C-RADS v2023.",
    colonic: {
      heading: "C-RADS v2023: colonic categories",
      caption: "One category for the whole study, as used in the calculator.",
      columnLabels: { category: "Category", risk: "Findings", management: "Management" },
      categories: [
        { category: "C0", risk: "Inadequate study, or awaiting priors", management: "Repeat CTC or another screening test. Amend the report when prior studies arrive" },
        { category: "C1", risk: "No polyp ≥6 mm, or benign findings", management: "Routine screening every 5–10 years" },
        { category: "C2a", risk: "1–2 polyps of 6–9 mm", management: "Repeat CTC in 3 years or colonoscopy referral" },
        { category: "C2b", risk: "Mass-like diverticular area", management: "Likely benign: repeat examination in 5 years. Uncertain: CTC within 3 years" },
        { category: "C3", risk: "Polyp ≥10 mm, or ≥3 polyps of 6–9 mm", management: "Colonoscopy referral" },
        { category: "C4", risk: "Mass, likely malignant", management: "Colonoscopy and surgical and/or oncologic consultation" },
      ],
      rulesHeading: "How the calculator applies the table",
      rules: [
        "A subepithelial lesion ≥10 mm, or growth of a polyp that was C2a, is also C3.",
        "A polypoid mass ≥30 mm and a mass-like diverticular area of high concern are C4 (Yee et al., 2024).",
        "Lipoma, inverted diverticulum, diverticula and asymptomatic pneumatosis cystoides coli do not raise the category.",
        "Polyp size is the largest single dimension of the head, without the stalk. Sizes are not rounded.",
        "C-RADS does not say what to do when a C3 or C4 finding is seen on an inadequate study. The calculator keeps C3 or C4 and adds a note.",
        "C-RADS does not assign a category to a flat lesion ≥30 mm. The calculator uses C3, or C4 when it looks malignant.",
      ],
    },
    extracolonic: {
      heading: "C-RADS v2023: extracolonic categories",
      caption: "The reader chooses the category of the most important finding.",
      columnLabels: { category: "Category", risk: "Meaning", management: "Examples" },
      categories: [
        { category: "E1/E2", risk: "No workup needed", management: "No finding, simple cysts, uncomplicated stones, known and stable findings" },
        { category: "E3", risk: "Likely unimportant, workup may be warranted", management: "Bosniak III renal cyst, porcelain gallbladder, indeterminate solitary bone lesion" },
        { category: "E4", risk: "Likely important, workup needed", management: "Suspected malignancy, bulky lymphadenopathy, abdominal aortic aneurysm >3 cm, obstructing stone" },
      ],
      rulesHeading: "Notes on extracolonic findings",
      rules: [
        "E1 and E2 were merged in v2023 because neither needs follow-up.",
        "E0, for an examination that is inadequate for extracolonic findings, is optional and no longer in the table.",
      ],
    },
    faq: [
      {
        q: "What changed in C-RADS v2023?",
        a: "C2 was split into C2a, for one or two polyps of 6–9 mm, and C2b, for a likely benign mass-like diverticular area. C3 now also covers subepithelial lesions ≥10 mm and C2a polyps that have grown. E1 and E2 were merged.",
      },
      {
        q: "When is a diverticular stricture C2b and when is it C4?",
        a: "It is C2b when it is likely benign, with preserved haustral folds and smooth mucosa. When the concern for malignancy is high, it is C4.",
      },
      {
        q: "Do polyps of 5 mm or less need to be reported?",
        a: "C-RADS does not require it. Without a polyp ≥6 mm or another finding, the study is C1.",
      },
      {
        q: "Is this a medical device?",
        a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment.",
      },
    ],
  },
  ko: {
    title: "C-RADS v2023 Calculator",
    subtitle: "CT colonography · Colonic과 extracolonic category · 관리 권고 · PACS에 붙여 넣을 영문 판독문",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    mwpName: "C-RADS v2023 계산기 및 리포트 생성기",
    mwpDescription: "C-RADS v2023에 따라 CT colonography의 카테고리와 판독문을 만드는 무료 계산기.",
    colonic: {
      heading: "C-RADS v2023: colonic categories",
      caption: "검사 전체에 카테고리 하나를 줍니다. 계산기와 같은 기준입니다.",
      columnLabels: { category: "Category", risk: "Findings", management: "Management" },
      categories: [
        { category: "C0", risk: "Inadequate study 또는 이전 검사 대기", management: "CTC를 다시 하거나 다른 선별검사를 고려. 이전 검사를 받으면 판독문 수정" },
        { category: "C1", risk: "≥6 mm polyp 없음 또는 benign finding", management: "5–10년마다 정기 검진" },
        { category: "C2a", risk: "6–9 mm polyp 1–2개", management: "3년 후 CTC 또는 colonoscopy 의뢰" },
        { category: "C2b", risk: "Mass-like diverticular area", management: "Likely benign: 5년 후 재검. 불확실: 3년 이내 CTC" },
        { category: "C3", risk: "≥10 mm polyp 또는 6–9 mm polyp ≥3개", management: "Colonoscopy 의뢰" },
        { category: "C4", risk: "Malignancy가 의심되는 mass", management: "Colonoscopy와 외과 및/또는 종양내과 협진" },
      ],
      rulesHeading: "How the calculator applies the table",
      rules: [
        "≥10 mm subepithelial lesion과 이전에 C2a였던 polyp이 커진 경우도 C3입니다.",
        "≥30 mm polypoid mass와 malignancy가 강하게 의심되는 mass-like diverticular area는 C4입니다 (Yee et al., 2024).",
        "Lipoma, inverted diverticulum, diverticula, 증상 없는 pneumatosis cystoides coli는 카테고리를 올리지 않습니다.",
        "Polyp 크기는 stalk을 뺀 head의 가장 긴 지름입니다. 반올림하지 않습니다.",
        "Inadequate study에서 C3나 C4 소견이 보일 때의 규칙은 C-RADS에 없습니다. 계산기는 C3나 C4를 그대로 주고 참고 문구를 붙입니다.",
        "≥30 mm flat lesion의 카테고리는 C-RADS에 정해져 있지 않습니다. 계산기는 C3로 하고, malignant-appearing이면 C4로 합니다.",
      ],
    },
    extracolonic: {
      heading: "C-RADS v2023: extracolonic categories",
      caption: "가장 중요한 소견의 카테고리를 판독자가 고릅니다.",
      columnLabels: { category: "Category", risk: "Meaning", management: "Examples" },
      categories: [
        { category: "E1/E2", risk: "추가 검사 불필요", management: "소견 없음, simple cyst, 합병증 없는 결석, 이미 알고 있고 변화가 없는 소견" },
        { category: "E3", risk: "중요하지 않을 가능성이 높음, 추가 검사 고려", management: "Bosniak III renal cyst, porcelain gallbladder, indeterminate solitary bone lesion" },
        { category: "E4", risk: "중요할 가능성이 높음, 추가 검사 필요", management: "Malignancy 의심, bulky lymphadenopathy, abdominal aortic aneurysm >3 cm, obstruction을 일으킨 결석" },
      ],
      rulesHeading: "Notes on extracolonic findings",
      rules: [
        "E1과 E2는 둘 다 추적이 필요 없어 v2023에서 하나로 합쳐졌습니다.",
        "E0는 extracolonic 소견을 평가하기 어려운 검사에 씁니다. 선택 사항이며 v2023 표에서는 빠졌습니다.",
      ],
    },
    faq: [
      {
        q: "C-RADS v2023에서 무엇이 바뀌었나요?",
        a: "C2가 둘로 나뉘었습니다. 6–9 mm polyp 1–2개는 C2a, benign일 가능성이 높은 mass-like diverticular area는 C2b입니다. ≥10 mm subepithelial lesion과 커진 C2a polyp이 C3에 추가되었고, E1과 E2는 하나로 합쳐졌습니다.",
      },
      {
        q: "Diverticular stricture는 언제 C2b이고 언제 C4인가요?",
        a: "Haustral fold가 유지되고 mucosa가 매끈해 benign일 가능성이 높으면 C2b입니다. Malignancy가 강하게 의심되면 C4입니다.",
      },
      {
        q: "5 mm 이하 polyp도 판독문에 적어야 하나요?",
        a: "C-RADS는 요구하지 않습니다. ≥6 mm polyp이나 다른 소견이 없으면 C1입니다.",
      },
      {
        q: "의료기기인가요?",
        a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
      },
    ],
  },
} as const;

export default async function CradsPage({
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
    url: ogUrl(lang, "/rads/crads"),
    inLanguage: locale,
    about: { "@type": "MedicalTest", name: "C-RADS v2023 CT colonography assessment" },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: RADS_BY_SLUG["crads"].datePublished,
    dateModified: DATE_MODIFIED,
    citation: RADS_BY_SLUG["crads"].citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "crads"));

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
        <RadsPageHeader slug="crads" lang={locale} title={t.title} subtitle={t.subtitle} />

        <ColonReportGenerator />

        <div className="max-w-4xl">
          <CriteriaSection content={t.colonic} />
          <CriteriaSection content={t.extracolonic} />

          <RadsPageInfo lang={lang} slug="crads" faq={faqJsonLd} />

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
