import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../dictionaries";
import BladderReportGenerator from "./BladderReportGenerator";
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
    title: "VI-RADS Calculator & Report Generator: Bladder MRI",
    description:
      "Free VI-RADS calculator for bladder MRI. T2W, DWI and DCE categories give the risk of muscle invasion, for one or several tumors, with a PACS-ready report.",
    keywords: [
      "VI-RADS",
      "VI-RADS calculator",
      "bladder MRI",
      "bladder cancer",
      "muscle-invasive bladder cancer",
      "multiparametric MRI",
      "radiology calculator",
      "structured reporting",
      "PACS",
    ],
    alternates: buildAlternates(lang, "/rads/virads"),
    ...(lang === "ko" ? RADS_KO_META.virads : {}),
  };
}

const PAGE_TEXT = {
  en: {
    title: "VI-RADS Calculator & Bladder MRI Report Generator",
    subtitle: "VI-RADS 2018 · Risk of muscle invasion · Several tumors · PACS-ready output",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. Always correlate with clinical findings, pathology and institutional protocols.",
    reference:
      "Panebianco V, et al. Multiparametric Magnetic Resonance Imaging for Bladder Cancer: Development of VI-RADS (Vesical Imaging-Reporting And Data System). Eur Urol. 2018;74(3):294-306.",
    mwpName: "VI-RADS Calculator & Report Generator",
    mwpDescription: "Free VI-RADS 2018 calculator and structured report generator for bladder MRI.",
    score: {
      heading: "VI-RADS 2018: score",
      caption: "How the categories of the three sequences combine, as used in the calculator. DWI and DCE are interchangeable.",
      columnLabels: { category: "Score", risk: "Muscle invasion", management: "T2W, DWI and DCE categories" },
      categories: [
        { category: "VI-RADS 1", risk: "Highly unlikely", management: "All three 1" },
        { category: "VI-RADS 2", risk: "Unlikely", management: "All three 2; or T2W 3 with DWI and DCE 2" },
        { category: "VI-RADS 3", risk: "Equivocal", management: "All three 3; or T2W 3 with one of DWI and DCE 3 and the other 2" },
        { category: "VI-RADS 4", risk: "Likely", management: "T2W 4 with DWI or DCE 4 and the other 3 or 4; or T2W 3 or 5 with DWI or DCE 4 and the other 2 to 4" },
        { category: "VI-RADS 5", risk: "Very likely, and beyond the bladder", management: "T2W 4 or 5 with DWI or DCE 5 and the other 4 or 5" },
      ],
      rulesHeading: "When and how the score is used",
      rules: [
        "It is for untreated tumors and for tumors after diagnostic TURBT only. It is not for response after BCG, chemotherapy or radiation.",
        "It needs all three sequences. The 2018 paper has no rule for an exam without DCE, so the calculator gives no score for it.",
        "Combinations that the paper does not define, or on which its text and Figure 4 disagree, get no score. The calculator says so instead of guessing.",
        "DWI is the dominant sequence for muscle invasion, followed by DCE. T2W guides categories 1 to 3.",
        "MRI is best done before TURBT or at least 2 weeks after TURBT, biopsy or intravesical treatment.",
        "A bladder diverticulum has no muscularis propria, so the score may not reflect the depth of invasion.",
      ],
    },
    sequences: {
      heading: "VI-RADS 2018: category of each sequence",
      caption: "The muscularis propria is a low-signal line on T2W, has intermediate signal on DWI, and does not enhance early on DCE.",
      columnLabels: { category: "Category", risk: "T2W", management: "DWI and DCE" },
      categories: [
        { category: "1", risk: "Line intact, tumor <1 cm", management: "Muscle intact, findings as in T2W 1" },
        { category: "2", risk: "Line intact, tumor >1 cm", management: "Muscle intact. DWI: low-signal stalk or thickened inner layer. DCE: early enhancement of the inner layer" },
        { category: "3", risk: "No clear disruption", management: "No category 2 findings, and no clear disruption of the muscle" },
        { category: "4", risk: "Line interrupted by tumor", management: "Tumor extends focally into the muscle" },
        { category: "5", risk: "Tumor in extravesical fat", management: "Tumor extends through the whole wall into extravesical fat" },
      ],
      rulesHeading: "Notes on the categories",
      rules: [
        "T2W 2 is an exophytic tumor with a stalk, or a sessile tumor with a high-signal thickened inner layer.",
        "T2W 3 is an exophytic tumor without a stalk, or a sessile tumor without a high-signal thickened inner layer.",
        "The paper gives <1 cm for category 1 and >1 cm for category 2. The calculator accepts exactly 10 mm for both.",
        "Report the location, size and growth pattern of each tumor, and start with the one that looks most advanced.",
      ],
    },
    faq: [
      {
        q: "What is VI-RADS?",
        a: "VI-RADS (Vesical Imaging-Reporting and Data System) scores bladder tumors on MRI from 1 to 5 by how likely they are to invade the muscle. It combines categories from T2-weighted, diffusion-weighted and dynamic contrast-enhanced imaging.",
      },
      {
        q: "Can I use VI-RADS without contrast?",
        a: "The 2018 paper defines the score with all three sequences. Biparametric MRI without contrast is being studied, but there is no agreed rule yet, so this calculator gives no score without DCE.",
      },
      {
        q: "Why does the calculator give no score for some combinations?",
        a: "The paper does not define every combination of the three categories. For the others the calculator says that there is no defined score, so that you can check the categories.",
      },
      {
        q: "Is this a medical device?",
        a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment.",
      },
    ],
  },
  ko: {
    title: "VI-RADS Calculator",
    subtitle: "VI-RADS 2018 기준 · Muscle invasion 가능성 · 여러 종양 · PACS에 붙여 넣을 영문 판독문",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견, 병리 결과 및 기관 프로토콜과 함께 판단하십시오.",
    reference:
      "Panebianco V, et al. Multiparametric Magnetic Resonance Imaging for Bladder Cancer: Development of VI-RADS (Vesical Imaging-Reporting And Data System). Eur Urol. 2018;74(3):294-306.",
    mwpName: "VI-RADS 계산기 및 리포트 생성기",
    mwpDescription: "VI-RADS 2018 기준 방광 MRI 무료 계산기 및 구조화 리포트 생성기.",
    score: {
      heading: "VI-RADS 2018: score",
      caption: "세 sequence의 카테고리를 합쳐 점수를 정하는 방법입니다. 계산기와 같은 기준이며, DWI와 DCE는 서로 바뀌어도 같습니다.",
      columnLabels: { category: "Score", risk: "Muscle invasion", management: "T2W, DWI and DCE categories" },
      categories: [
        { category: "VI-RADS 1", risk: "Highly unlikely", management: "셋 다 1" },
        { category: "VI-RADS 2", risk: "Unlikely", management: "셋 다 2, 또는 T2W 3이고 DWI와 DCE가 모두 2" },
        { category: "VI-RADS 3", risk: "Equivocal", management: "셋 다 3, 또는 T2W 3이고 DWI와 DCE 중 하나가 3, 나머지가 2" },
        { category: "VI-RADS 4", risk: "Likely", management: "T2W 4이고 DWI나 DCE가 4, 나머지가 3 또는 4. 또는 T2W 3이나 5이고 DWI나 DCE가 4, 나머지가 2~4" },
        { category: "VI-RADS 5", risk: "Very likely, and beyond the bladder", management: "T2W 4나 5이고 DWI나 DCE가 5, 나머지가 4 또는 5" },
      ],
      rulesHeading: "When and how the score is used",
      rules: [
        "치료 전 종양과 diagnostic TURBT만 받은 종양에 씁니다. BCG, chemotherapy, radiation 후 반응 평가에는 쓰지 않습니다.",
        "세 sequence가 모두 필요합니다. 2018년 원문에는 DCE가 없는 검사의 규칙이 없어 계산기도 점수를 내지 않습니다.",
        "원문에 정의가 없거나 본문과 Figure 4가 어긋나는 조합에는 점수를 내지 않고 그 사실을 알려 줍니다.",
        "Muscle invasion 판단에는 DWI가 가장 중요하고 그다음이 DCE입니다. T2W는 카테고리 1~3을 정할 때 먼저 봅니다.",
        "MRI는 TURBT 전에 찍거나, TURBT, biopsy, intravesical treatment 후 2주 이상 지나서 찍는 것이 좋습니다.",
        "Bladder diverticulum에는 muscularis propria가 없어 점수가 침범 깊이를 반영하지 못할 수 있습니다.",
      ],
    },
    sequences: {
      heading: "VI-RADS 2018: category of each sequence",
      caption: "Muscularis propria는 T2W에서 low-signal line, DWI에서 intermediate signal로 보이고, DCE에서 early enhancement가 없습니다.",
      columnLabels: { category: "Category", risk: "T2W", management: "DWI and DCE" },
      categories: [
        { category: "1", risk: "Line 유지, 종양 <1 cm", management: "Muscle 유지, T2W 1에 해당하는 소견" },
        { category: "2", risk: "Line 유지, 종양 >1 cm", management: "Muscle 유지. DWI: low-signal stalk 또는 thickened inner layer. DCE: inner layer의 early enhancement" },
        { category: "3", risk: "뚜렷한 disruption 없음", management: "카테고리 2 소견이 없고 muscle의 뚜렷한 disruption도 없음" },
        { category: "4", risk: "종양이 line을 끊음", management: "종양이 muscle로 focal extension" },
        { category: "5", risk: "Extravesical fat 침범", management: "종양이 bladder wall 전체를 지나 extravesical fat까지 extension" },
      ],
      rulesHeading: "Notes on the categories",
      rules: [
        "T2W 2는 stalk가 있는 exophytic tumor, 또는 high-signal thickened inner layer가 있는 sessile tumor입니다.",
        "T2W 3은 stalk가 없는 exophytic tumor, 또는 high-signal thickened inner layer가 없는 sessile tumor입니다.",
        "원문은 카테고리 1을 <1 cm, 카테고리 2를 >1 cm로 정했습니다. 정확히 10 mm이면 계산기는 둘 다 받습니다.",
        "종양마다 위치, 크기, growth pattern을 적고, 가장 진행되어 보이는 종양부터 씁니다.",
      ],
    },
    faq: [
      {
        q: "VI-RADS란 무엇인가요?",
        a: "VI-RADS(Vesical Imaging-Reporting and Data System)는 MRI에서 방광 종양의 muscle invasion 가능성을 1점부터 5점까지 평가하는 체계입니다. T2W, DWI, DCE의 카테고리를 합쳐 점수를 정합니다.",
      },
      {
        q: "조영제 없이 찍은 MRI에도 쓸 수 있나요?",
        a: "2018년 원문은 세 sequence가 모두 있을 때의 점수만 정했습니다. 조영제를 쓰지 않는 biparametric MRI는 연구 중이고 합의된 규칙이 아직 없어, 이 계산기는 DCE가 없으면 점수를 내지 않습니다.",
      },
      {
        q: "점수가 나오지 않는 조합은 왜 있나요?",
        a: "원문이 세 카테고리의 모든 조합을 정의하지는 않았습니다. 정의되지 않은 조합에는 점수가 없다고 알려 주므로 카테고리를 다시 확인할 수 있습니다.",
      },
      {
        q: "의료기기인가요?",
        a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
      },
    ],
  },
} as const;

export default async function ViradsPage({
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
    url: ogUrl(lang, "/rads/virads"),
    inLanguage: locale,
    about: { "@type": "MedicalTest", name: "Bladder MRI VI-RADS assessment" },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: RADS_BY_SLUG["virads"].datePublished,
    dateModified: DATE_MODIFIED,
    citation: RADS_BY_SLUG["virads"].citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "virads"));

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
          slug="virads"
          lang={locale}
          title={t.title}
          subtitle={t.subtitle}
        />

        <BladderReportGenerator />

        <div className="max-w-4xl">
          <CriteriaSection content={t.score} />
          <CriteriaSection content={t.sequences} />

          <RadsPageInfo lang={lang} slug="virads" faq={faqJsonLd} />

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
