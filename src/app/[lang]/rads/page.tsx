import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, hasLocale } from "../dictionaries";
import { notFound } from "next/navigation";
import { buildAlternates, ogUrl, SITE_AUTHOR, buildBreadcrumb } from "@/lib/seo";
import { DATE_MODIFIED, LAST_REVIEWED, RADS_BY_REGION, RADS_BY_SLUG } from "@/lib/rads/registry";
import { JsonLd } from "@/components/JsonLd";
import { radsListing } from "@/lib/rads/listing";
import { LIRADS_EXTENSIONS } from "@/lib/rads/liradsPages";
import OrganIcon from "@/components/rads/OrganIcon";
import CategoryScale from "@/components/rads/CategoryScale";
import RecentRads from "@/components/rads/RecentRads";
import RadsPageInfo from "@/components/rads/RadsPageInfo";
import { RADS_KO_META } from "@/lib/rads/pageCopy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: "Aperivue RADS — Radiology Scoring & Structured Reporting",
    description:
      "Free structured radiology report generators for TI-RADS, Lung-RADS, BI-RADS, LI-RADS, PI-RADS, O-RADS, VI-RADS, CAD-RADS, C-RADS, PE-RADS, Bosniak 2019, and Fleischner 2017. Evidence-based scoring calculators with PACS-ready output.",
    alternates: buildAlternates(lang, "/rads"),
    ...(lang === "ko" ? RADS_KO_META.index : {}),
  };
}

const modulesEn = [
  {
    slug: "tirads",
    name: "TI-RADS",
    description:
      "Thyroid ultrasound structured reporting with ACR TI-RADS, K-TIRADS, and EU-TIRADS scoring. Multi-nodule support and FNA criteria.",
  },
  {
    slug: "birads",
    name: "BI-RADS",
    description:
      "Breast imaging structured reporting with BI-RADS assessment categories for mammography, ultrasound, and MRI. Multi-finding support and PACS-ready report.",
  },
  {
    slug: "lungrads",
    name: "Lung-RADS",
    description:
      "Lung cancer screening CT report generator with Lung-RADS v2026. Solid, part-solid, and ground-glass nodule classification.",
  },
  {
    slug: "fleischner",
    name: "Fleischner",
    description:
      "Follow-up of incidental pulmonary nodules on CT with the Fleischner Society 2017 guideline. Solid, ground-glass, and part-solid nodules, single or multiple.",
  },
  {
    slug: "perads",
    name: "PE-RADS",
    description:
      "Acute pulmonary embolism on CT and MR angiography with PE-RADS v2026. Grade by the most proximal clot, with modifiers for RV enlargement, right heart thrombus and other filling defects.",
  },
  {
    slug: "cadrads",
    name: "CAD-RADS",
    description:
      "Coronary CT angiography reporting with CAD-RADS 2.0. Stenosis category, plaque burden P1–P4 and modifiers in one code, with management for stable and acute chest pain.",
  },
  {
    slug: "lirads",
    name: "LI-RADS",
    description:
      "Liver imaging reporting and data system for CT and MRI. LI-RADS v2018 diagnostic algorithm with LR-M, LR-TIV, and ancillary features.",
  },
  {
    slug: "crads",
    name: "C-RADS",
    description:
      "CT colonography reporting with C-RADS v2023. Colonic categories by polyp size and number, the C2b category for diverticular strictures, and extracolonic categories.",
  },
  {
    slug: "bosniak",
    name: "Bosniak",
    description:
      "Cystic renal masses on CT and MRI with the Bosniak classification, version 2019. Class I to IV from the wall, septa, protrusions, and attenuation or signal.",
  },
  {
    slug: "virads",
    name: "VI-RADS",
    description:
      "Bladder MRI reporting with VI-RADS 2018. T2W, DWI and DCE categories combine into the risk of muscle invasion.",
  },
  {
    slug: "pirads",
    name: "PI-RADS",
    description:
      "Prostate multiparametric MRI reporting with PI-RADS v2.1. Zone-aware scoring (PZ DWI-dominant, TZ T2W-dominant) with DCE resolution.",
  },
  {
    slug: "orads",
    name: "O-RADS",
    description:
      "Ovarian-adnexal reporting with O-RADS US v2022 and MRI 2022. Lexicon-based risk stratification with color score, time-intensity curve, and multi-lesion support.",
  },
];

const modulesKo = [
  {
    slug: "tirads",
    name: "TI-RADS",
    description:
      "갑상선 초음파 structured report. K-TIRADS, ACR TI-RADS, EU-TIRADS로 여러 결절을 평가하고 FNA 기준을 보여 줍니다.",
  },
  {
    slug: "birads",
    name: "BI-RADS",
    description:
      "Mammography, 유방 초음파, 유방 MRI structured report. 여러 소견을 입력해 BI-RADS assessment category를 정하고 PACS에 붙여 넣습니다.",
  },
  {
    slug: "lungrads",
    name: "Lung-RADS",
    description:
      "폐암 검진 CT structured report. Lung-RADS v2026으로 solid, part-solid, ground-glass nodule을 분류합니다.",
  },
  {
    slug: "fleischner",
    name: "Fleischner",
    description:
      "CT에서 우연히 발견된 폐결절의 structured report. Fleischner Society 2017에 따라 solid, ground-glass, part-solid nodule의 추적 간격을 보여 줍니다.",
  },
  {
    slug: "perads",
    name: "PE-RADS",
    description:
      "Acute pulmonary embolism의 CT·MR angiography structured report. PE-RADS v2026에 따라 most proximal clot으로 grade를 정하고 RV+, T+, exception을 붙입니다.",
  },
  {
    slug: "cadrads",
    name: "CAD-RADS",
    description:
      "Coronary CT angiography structured report. CAD-RADS 2.0에 따라 stenosis, plaque burden P1–P4, modifier를 한 code로 정리하고 stable 및 acute chest pain의 권고를 보여 줍니다.",
  },
  {
    slug: "lirads",
    name: "LI-RADS",
    description:
      "간 CT·MRI structured report. LI-RADS v2018 diagnostic algorithm에 LR-M, LR-TIV, ancillary feature를 포함합니다.",
  },
  {
    slug: "crads",
    name: "C-RADS",
    description:
      "CT colonography structured report. C-RADS v2023에 따라 polyp 크기와 개수, mass-like diverticular area, extracolonic 소견을 분류합니다.",
  },
  {
    slug: "bosniak",
    name: "Bosniak",
    description:
      "신장 cystic mass의 CT·MRI structured report. Bosniak v2019에 따라 wall, septa, protrusion, attenuation이나 signal로 class I–IV를 정합니다.",
  },
  {
    slug: "virads",
    name: "VI-RADS",
    description:
      "방광 MRI structured report. VI-RADS 2018에 따라 T2W, DWI, DCE 카테고리를 합쳐 muscle invasion 가능성을 평가합니다.",
  },
  {
    slug: "pirads",
    name: "PI-RADS",
    description:
      "전립선 multiparametric MRI structured report. PI-RADS v2.1에 따라 zone별로 점수를 매기고(PZ는 DWI, TZ는 T2W가 dominant) DCE를 반영합니다.",
  },
  {
    slug: "orads",
    name: "O-RADS",
    description:
      "난소·adnexa structured report. O-RADS US v2022와 MRI 2022 lexicon으로 여러 병변의 위험도를 분류하며, color score와 time-intensity curve를 씁니다.",
  },
];

const uiText = {
  en: {
    subtitle: "Free, evidence-based scoring calculators with structured report generation. Built by a radiologist, for radiologists.",
    scale: "Categories",
    note: "A stronger colour means a higher category. Outlined categories are outside that order. TI-RADS shows the ACR categories.",
    open: "Open calculator",
  },
  ko: {
    subtitle: "소견을 입력하면 RADS 카테고리와 권고, structured report가 나옵니다. 영상의학과 의사가 만들었고 무료입니다.",
    scale: "카테고리",
    note: "색이 뚜렷할수록 높은 카테고리입니다. 테두리만 있는 칸은 이 순서에 들지 않습니다. TI-RADS는 K-TIRADS 기준입니다.",
    open: "계산기 열기",
  },
};

export default async function RadsLandingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const locale = lang as "en" | "ko";
  const t = uiText[locale];
  const dict = await getDictionary(locale);
  const modules = locale === "ko" ? modulesKo : modulesEn;

  const medicalWebPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: "Aperivue RADS — Radiology Scoring & Structured Reporting",
    description: t.subtitle,
    url: ogUrl(lang, "/rads"),
    inLanguage: locale,
    about: { "@type": "Thing", name: "Radiology reporting and data systems (RADS)" },
    author: SITE_AUTHOR,
    reviewedBy: SITE_AUTHOR,
    lastReviewed: LAST_REVIEWED,
    dateModified: DATE_MODIFIED,
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, [
    { name: locale === "ko" ? "홈" : "Home", path: "" },
    { name: "RADS", path: "/rads" },
  ]);

  const faq =
    locale === "ko"
      ? [
          {
            q: "Aperivue RADS는 무료인가요?",
            a: "예. 모든 계산기는 무료이며 브라우저에서 바로 사용할 수 있습니다.",
          },
          {
            q: "어떤 RADS 시스템을 지원하나요?",
            a: "TI-RADS, Lung-RADS, BI-RADS, LI-RADS, PI-RADS, O-RADS, VI-RADS, CAD-RADS, C-RADS, PE-RADS가 현재 운영 중입니다. RADS는 아니지만 우연히 발견된 폐결절을 위한 Fleischner 2017과 신장 cystic mass를 위한 Bosniak 2019 계산기도 있습니다.",
          },
          {
            q: "의료기기인가요?",
            a: "아닙니다. 교육 및 연구 목적의 도구이며, 임상 진단이나 치료 결정을 대체하지 않습니다.",
          },
        ]
      : [
          {
            q: "Is Aperivue RADS free?",
            a: "Yes. Every calculator is free and runs directly in your browser.",
          },
          {
            q: "Which RADS systems are supported?",
            a: "TI-RADS, Lung-RADS, BI-RADS, LI-RADS, PI-RADS, O-RADS, VI-RADS, CAD-RADS, C-RADS, and PE-RADS are live. There are also calculators for two systems that are not a RADS: Fleischner 2017 for incidental pulmonary nodules and Bosniak 2019 for cystic renal masses.",
          },
          {
            q: "Is this a medical device?",
            a: "No. It is an educational and research tool and does not replace clinical diagnosis or treatment decisions.",
          },
        ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <JsonLd data={medicalWebPageJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Aperivue RADS</h1>
      <p className="mt-4 max-w-3xl break-keep leading-relaxed text-foreground/80">{t.subtitle}</p>

      <RecentRads lang={lang} label={dict.nav.radsRecent} className="mt-6 max-w-3xl" />

      {RADS_BY_REGION.map((region) => (
        <section key={region.id} className="mt-8 sm:mt-12">
          <h2 className="border-b-2 border-foreground/80 pb-2 text-base font-semibold">{region.name[locale]}</h2>
          <ul>
            {modules
              .filter((mod) => RADS_BY_SLUG[mod.slug].region === region.id)
              .map((mod) => (
                <li key={mod.slug} className="border-b border-border">
                  <Link
                    href={`/${lang}/rads/${mod.slug}`}
                    className="group grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-3 py-3 sm:items-start sm:py-6 sm:grid-cols-[5rem_1fr] sm:gap-x-8 lg:grid-cols-[5rem_9rem_1fr_auto]"
                  >
                    <OrganIcon slug={mod.slug} className="h-10 w-10 sm:row-span-3 sm:h-20 sm:w-20 lg:row-span-1" />
                    <div>
                      <h3 className="text-lg sm:text-xl font-semibold group-hover:text-primary">{mod.name}</h3>
                      <p className="text-sm sm:mt-1 text-foreground/80">{radsListing(mod.slug, locale).organ[locale]}</p>
                    </div>
                    <div className="hidden sm:block">
                      <p className="break-keep text-sm leading-relaxed text-foreground/80">{mod.description}</p>
                      <div className="mt-4">
                        <CategoryScale scale={radsListing(mod.slug, locale).scale} label={t.scale} />
                      </div>
                    </div>
                    <p className="hidden whitespace-nowrap text-sm font-medium text-primary group-hover:underline sm:block">
                      {t.open} &rarr;
                    </p>
                  </Link>
                  {mod.slug === "lirads" && (
                    <ul className="-mt-2 flex flex-wrap gap-x-6 pb-1 pl-14 text-sm sm:-mt-4 sm:pb-4 sm:pl-28 lg:pl-[18rem]">
                      {Object.values(LIRADS_EXTENSIONS).map((page) => (
                        <li key={page.path}>
                          <Link href={`/${lang}${page.path}`} className="flex min-h-11 items-center font-medium text-primary hover:underline">
                            {page.name} &rarr;
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p className="mt-3 hidden break-keep text-xs leading-relaxed text-foreground/70 sm:block">{t.note}</p>

      <RadsPageInfo lang={lang} faq={faqJsonLd} />
    </div>
  );
}
