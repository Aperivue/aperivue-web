import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../dictionaries";
import AdnexalReportGenerator from "./AdnexalReportGenerator";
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
    title: "O-RADS Calculator & Report Generator — Adnexal US v2022 & MRI 2022",
    description:
      "Free ovarian-adnexal structured report generator with O-RADS US v2022 and O-RADS MRI 2022 risk stratification. Lexicon-based scoring, color score, time-intensity curve, multi-lesion, PACS-ready report.",
    keywords: [
      "O-RADS",
      "O-RADS calculator",
      "O-RADS US v2022",
      "O-RADS MRI",
      "ovarian-adnexal",
      "adnexal mass",
      "ovarian cyst risk",
      "color score",
      "time-intensity curve",
      "pelvic ultrasound",
      "pelvic MRI",
      "radiology calculator",
      "structured reporting",
      "PACS",
    ],
    alternates: buildAlternates(lang, "/rads/orads"),
    ...(lang === "ko" ? RADS_KO_META.orads : {}),
  };
}

const PAGE_TEXT = {
  en: {
    badge: "Aperivue RADS",
    title: "O-RADS Calculator & Ovarian-Adnexal Report Generator",
    subtitle: "Structured reporting with O-RADS US v2022 & MRI 2022 · Multi-lesion · PACS-ready output",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It is not intended for clinical diagnosis or treatment decisions. It does not replace professional medical judgment. O-RADS is a risk-stratification category; management is individualized and may be modified by clinical risk factors, symptoms, and professional judgement. Always correlate with clinical findings and institutional protocols.",
    reference:
      "Strachowski LM, et al. O-RADS US v2022: An Update from the ACR O-RADS US Committee. Radiology. 2023;308(3):e230685. Sadowski EA, Thomassin-Naggara I, et al. O-RADS MRI Risk Stratification System. Radiology. 2022;303(1):35-47.",
    mwpName: "O-RADS Calculator & Report Generator",
    mwpDescription:
      "Free ovarian-adnexal structured report generator with O-RADS US v2022 and O-RADS MRI 2022 risk stratification.",
    criteriaUs: {
      heading: "O-RADS US v2022 — assessment categories",
      caption:
        "Malignancy risk by ACR O-RADS US v2022 category. The 0–5 scale is shared with O-RADS MRI but the risk basis differs.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Typical management" },
      categories: [
        { category: "O-RADS US 0", risk: "Incomplete", management: "Repeat or complete the ultrasound evaluation." },
        { category: "O-RADS US 1", risk: "Normal (≈0%)", management: "Physiologic premenopausal finding; no follow-up." },
        { category: "O-RADS US 2", risk: "Almost certainly benign (<1%)", management: "Often none; some lesions warrant follow-up by type and size." },
        { category: "O-RADS US 3", risk: "Low (1 to <10%)", management: "Ultrasound specialist, follow-up, or MRI per context." },
        { category: "O-RADS US 4", risk: "Intermediate (10 to <50%)", management: "Consider MRI and gynecologic (oncology) specialist referral." },
        { category: "O-RADS US 5", risk: "High (≥50%)", management: "Gynecologic oncology referral." },
      ],
      rulesHeading: "Key decision rules (US v2022)",
      rules: [
        "Lesion type (physiologic, cystic [uni-, bi-, multilocular], or solid) and the presence of any solid component protruding ≥3 mm are the primary branch points.",
        "A simple cyst ≤3 cm in a premenopausal patient is a follicle (O-RADS 1). A larger or postmenopausal simple cyst <10 cm is O-RADS 2.",
        "Color score (1–4) grades vascularity and modifies the category for multilocular cysts and lesions with solid tissue.",
        "A unilocular cyst with a solid component and ≥4 papillary projections is O-RADS 5; fewer projections (or a non-papillary solid component) is O-RADS 4.",
        "A smooth solid lesion is O-RADS 3 with color score 1. With color score 2–3 it is O-RADS 3 if it shadows and O-RADS 4 if it does not. Color score 4 or an irregular outer contour is O-RADS 5.",
        "Ascites and/or peritoneal nodules not otherwise explained are O-RADS 5.",
      ],
    },
    criteriaMri: {
      heading: "O-RADS MRI 2022 — risk scores",
      caption:
        "Estimated positive predictive value (PPV) by ACR O-RADS MRI 2022 score — a different risk framework from O-RADS US despite the shared 0–5 scale.",
      columnLabels: { category: "Score", risk: "Approx. PPV for malignancy", management: "Typical management" },
      categories: [
        { category: "O-RADS MRI 0", risk: "Incomplete", management: "Repeat or complete the MRI evaluation." },
        { category: "O-RADS MRI 1", risk: "Normal ovaries", management: "No adnexal lesion, or a premenopausal follicle, corpus luteum, or hemorrhagic cyst ≤3 cm; no follow-up." },
        { category: "O-RADS MRI 2", risk: "Almost certainly benign (PPV <0.5%)", management: "Usually none." },
        { category: "O-RADS MRI 3", risk: "Low risk (PPV ~5%)", management: "Management individualized by clinical context." },
        { category: "O-RADS MRI 4", risk: "Intermediate risk (PPV ~50%)", management: "Gynecologic oncology consultation." },
        { category: "O-RADS MRI 5", risk: "High risk (PPV ~90%)", management: "Gynecologic oncology referral." },
      ],
      rulesHeading: "Key decision rules (MRI 2022)",
      rules: [
        "The presence and dynamic enhancement of solid tissue drive the score.",
        "Lesions without enhancing solid tissue (simple or benign-type fluid, fat, or fibrous tissue) fall in O-RADS MRI 1–3.",
        "Without enhancing solid tissue, a dilated fallopian tube with simple fluid and thin, smooth wall or folds is O-RADS MRI 2; non-simple fluid with thin wall or folds, or simple fluid with thick, smooth wall or folds, is O-RADS MRI 3. A para-ovarian cyst with a thin, smooth wall is O-RADS MRI 2 with any fluid.",
        "Solid tissue that is homogeneously dark on T2 and on high-b-value DWI (fibrous) is O-RADS MRI 2 (benign).",
        "Enhancing solid tissue is scored by its dynamic contrast-enhanced time-intensity curve: a low-risk curve is O-RADS MRI 3, an intermediate-risk curve is O-RADS MRI 4, and a high-risk curve is O-RADS MRI 5. Without DCE, enhancement at 30–40 s at or below the myometrium is O-RADS MRI 4, and above it is O-RADS MRI 5.",
        "Peritoneal, mesenteric, or omental nodularity or irregular thickening is O-RADS MRI 5.",
      ],
    },
    faq: [
      {
        q: "What is O-RADS?",
        a: "O-RADS (Ovarian-Adnexal Reporting and Data System) is the ACR standard for stratifying the malignancy risk of ovarian and adnexal lesions, assigning a category from 0 (incomplete) and 1 (normal) through 5 (high risk, ≥50%). Separate systems exist for ultrasound (US v2022) and MRI (2022).",
      },
      {
        q: "How do the US and MRI systems differ?",
        a: "O-RADS US v2022 scores lesions from their sonographic lexicon descriptors (lesion type, size, inner wall, solid component, papillary projections, and color score). O-RADS MRI 2022 centers on the presence of enhancing solid tissue and its dynamic contrast-enhanced time-intensity curve, with a dedicated benign category for homogeneously dark-T2/dark-DWI (fibrous) tissue.",
      },
      {
        q: "Is this a medical device?",
        a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment.",
      },
    ],
  },
  ko: {
    badge: "Aperivue RADS",
    title: "O-RADS Calculator",
    subtitle: "O-RADS US v2022, MRI 2022 기준 · 여러 병변 · PACS에 붙여 넣을 영문 판독문",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 임상적 진단이나 치료 결정에 사용될 수 없으며, 전문적인 의학적 판단을 대체하지 않습니다. O-RADS는 위험도 분류이며, 관리는 임상 위험 인자, 증상, 전문적 판단에 따라 개별화됩니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    reference:
      "Strachowski LM, et al. O-RADS US v2022: An Update from the ACR O-RADS US Committee. Radiology. 2023;308(3):e230685. Sadowski EA, Thomassin-Naggara I, et al. O-RADS MRI Risk Stratification System. Radiology. 2022;303(1):35-47.",
    mwpName: "O-RADS 계산기 및 리포트 생성기",
    mwpDescription:
      "O-RADS US v2022 및 MRI 2022 기반 난소-부속기 구조화 리포트 생성기.",
    criteriaUs: {
      heading: "O-RADS US v2022 — assessment categories",
      caption:
        "ACR O-RADS US v2022 카테고리별 악성 위험도. 0–5 척도는 O-RADS MRI와 공유하지만 위험도 근거 체계는 다릅니다.",
      columnLabels: { category: "Category", risk: "Malignancy risk", management: "Typical management" },
      categories: [
        { category: "O-RADS US 0", risk: "Incomplete", management: "초음파 평가를 재시행하거나 완료합니다." },
        { category: "O-RADS US 1", risk: "Normal (약 0%)", management: "폐경 전 physiologic finding; 추적 불필요." },
        { category: "O-RADS US 2", risk: "Almost certainly benign (<1%)", management: "대개 불필요; 유형·크기에 따라 일부는 추적." },
        { category: "O-RADS US 3", risk: "Low risk (1–<10%)", management: "초음파 전문의, 추적, 또는 MRI를 상황에 따라 고려." },
        { category: "O-RADS US 4", risk: "Intermediate risk (10–<50%)", management: "MRI 및 부인과(종양) 전문의 의뢰 고려." },
        { category: "O-RADS US 5", risk: "High risk (≥50%)", management: "부인과 종양 전문의 의뢰." },
      ],
      rulesHeading: "Key decision rules (US v2022)",
      rules: [
        "Lesion type(physiologic, cystic[unilocular·bilocular·multilocular], solid)과 ≥3 mm 돌출하는 solid component의 유무가 1차 분기점입니다.",
        "폐경 전 ≤3 cm simple cyst는 follicle(O-RADS 1)입니다. 그보다 크거나 폐경 후인 <10 cm simple cyst는 O-RADS 2입니다.",
        "Color score(1–4)는 vascularity를 등급화하며 multilocular cyst와 solid tissue가 있는 병변의 카테고리를 조정합니다.",
        "Solid component와 ≥4개의 papillary projection이 있는 unilocular cyst는 O-RADS 5이며, 그보다 적거나 papillary projection이 아닌 solid component이면 O-RADS 4입니다.",
        "Smooth solid lesion은 color score 1이면 O-RADS 3입니다. Color score 2–3이면 acoustic shadowing이 있을 때 O-RADS 3, 없을 때 O-RADS 4입니다. Color score 4이거나 outer contour가 irregular하면 O-RADS 5입니다.",
        "다른 원인으로 설명되지 않는 ascites 및/또는 peritoneal nodule은 O-RADS 5입니다.",
      ],
    },
    criteriaMri: {
      heading: "O-RADS MRI 2022 — risk scores",
      caption:
        "ACR O-RADS MRI 2022 점수별 추정 PPV — 0–5 척도는 같지만 O-RADS US와 다른 위험도 체계입니다.",
      columnLabels: { category: "Score", risk: "Approx. PPV for malignancy", management: "Typical management" },
      categories: [
        { category: "O-RADS MRI 0", risk: "Incomplete", management: "MRI 평가를 재시행하거나 완료합니다." },
        { category: "O-RADS MRI 1", risk: "Normal ovaries", management: "Adnexal lesion 없음, 또는 폐경 전 ≤3 cm follicle·corpus luteum·hemorrhagic cyst; 추적 불필요." },
        { category: "O-RADS MRI 2", risk: "Almost certainly benign (PPV <0.5%)", management: "대개 불필요." },
        { category: "O-RADS MRI 3", risk: "Low risk (PPV 약 5%)", management: "임상 상황에 따라 개별화." },
        { category: "O-RADS MRI 4", risk: "Intermediate risk (PPV 약 50%)", management: "부인과 종양 전문의 자문." },
        { category: "O-RADS MRI 5", risk: "High risk (PPV 약 90%)", management: "부인과 종양 전문의 의뢰." },
      ],
      rulesHeading: "Key decision rules (MRI 2022)",
      rules: [
        "Solid tissue의 유무와 dynamic enhancement가 점수를 결정합니다.",
        "Enhancing solid tissue가 없는 병변(simple 또는 benign-type fluid, fat, fibrous tissue)은 O-RADS MRI 1–3에 해당합니다.",
        "Enhancing solid tissue가 없는 dilated fallopian tube는 simple fluid이고 wall이나 folds가 thin, smooth이면 O-RADS MRI 2, non-simple fluid에 thin wall / folds이거나 simple fluid에 thick, smooth wall / folds이면 O-RADS MRI 3입니다. Para-ovarian cyst는 wall이 thin, smooth하면 fluid 종류와 상관없이 O-RADS MRI 2입니다.",
        "T2와 high b-value DWI에서 모두 homogeneously dark인 solid tissue(fibrous)는 O-RADS MRI 2(benign)입니다.",
        "Enhancing solid tissue는 DCE time-intensity curve로 점수를 매깁니다: low-risk curve는 O-RADS MRI 3, intermediate-risk curve는 O-RADS MRI 4, high-risk curve는 O-RADS MRI 5입니다. DCE가 없으면 30–40초에서 myometrium 이하로 enhance되면 O-RADS MRI 4, myometrium보다 강하면 O-RADS MRI 5입니다.",
        "Peritoneum, mesentery, omentum의 nodularity 또는 irregular thickening은 O-RADS MRI 5입니다.",
      ],
    },
    faq: [
      {
        q: "O-RADS란 무엇인가요?",
        a: "O-RADS(난소-부속기 영상 보고 데이터 시스템)는 ovarian·adnexal lesion의 악성 위험도를 분류하는 ACR 표준으로, 0(incomplete)·1(normal)부터 5(high risk, ≥50%)까지 카테고리를 부여합니다. 초음파(US v2022)와 MRI(2022)에 대해 별도의 시스템이 있습니다.",
      },
      {
        q: "US와 MRI 시스템은 어떻게 다른가요?",
        a: "O-RADS US v2022는 초음파 lexicon descriptor(lesion type, 크기, inner wall, solid component, papillary projection, color score)로 점수를 매깁니다. O-RADS MRI 2022는 enhancing solid tissue의 유무와 DCE time-intensity curve(TIC)를 중심으로 하며, T2/DWI에서 homogeneously dark인 fibrous tissue에 대한 별도 benign 카테고리를 둡니다.",
      },
      {
        q: "의료기기인가요?",
        a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
      },
    ],
  },
} as const;

export default async function OradsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const locale = lang as "en" | "ko";
  const t = PAGE_TEXT[locale];

  const radsMeta = RADS_BY_SLUG["orads"];
  const medicalWebPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: t.mwpName,
    description: t.mwpDescription,
    url: ogUrl(lang, "/rads/orads"),
    inLanguage: locale,
    about: { "@type": "MedicalTest", name: "Ovarian-Adnexal O-RADS assessment" },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    datePublished: radsMeta.datePublished,
    dateModified: DATE_MODIFIED,
    citation: radsMeta.citation,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, radsBreadcrumbItems(lang, "orads"));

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
          slug="orads"
          lang={locale}
          title={t.title}
          subtitle={t.subtitle}
        />

        <AdnexalReportGenerator />

        <div className="max-w-4xl">
          <CriteriaSection content={t.criteriaUs} />
          <CriteriaSection content={t.criteriaMri} />

          <RadsPageInfo lang={lang} slug="orads" faq={faqJsonLd} />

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
