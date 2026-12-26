import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "../dictionaries";
import { notFound } from "next/navigation";
import { buildAlternates, ogUrl, SITE_AUTHOR, buildBreadcrumb } from "@/lib/seo";
import { LAST_REVIEWED, DATE_MODIFIED } from "@/lib/rads/registry";
import { JsonLd } from "@/components/JsonLd";
import { RADS_LISTING } from "@/lib/rads/listing";
import CategoryScale from "@/components/rads/CategoryScale";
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
      "Free structured radiology report generators for TI-RADS, Lung-RADS, BI-RADS, LI-RADS, PI-RADS, and O-RADS. Evidence-based scoring calculators with PACS-ready output.",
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
    slug: "lungrads",
    name: "Lung-RADS",
    description:
      "Lung cancer screening CT report generator with Lung-RADS v2026. Solid, part-solid, and ground-glass nodule classification.",
  },
  {
    slug: "birads",
    name: "BI-RADS",
    description:
      "Breast imaging structured reporting with BI-RADS assessment categories for mammography, ultrasound, and MRI. Multi-finding support and PACS-ready report.",
  },
  {
    slug: "lirads",
    name: "LI-RADS",
    description:
      "Liver imaging reporting and data system for CT and MRI. LI-RADS v2018 diagnostic algorithm with LR-M, LR-TIV, and ancillary features.",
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
      "ACR TI-RADS, K-TIRADS, EU-TIRADS 기반 갑상선 초음파 구조화 리포트. 다중 결절 지원 및 FNA 기준 포함.",
  },
  {
    slug: "lungrads",
    name: "Lung-RADS",
    description:
      "Lung-RADS v2026 기반 폐암 선별 CT 리포트 생성. 고형, 부분 고형, 간유리 결절 분류.",
  },
  {
    slug: "birads",
    name: "BI-RADS",
    description:
      "유방 영상 구조화 리포트. 유방촬영, 초음파 및 MRI를 위한 BI-RADS 평가 카테고리. 다중 소견 지원 및 PACS 바로 복사.",
  },
  {
    slug: "lirads",
    name: "LI-RADS",
    description:
      "CT 및 MRI 기반 간 영상 리포팅 시스템. LI-RADS v2018 진단 알고리즘과 LR-M, LR-TIV, 보조 소견 포함.",
  },
  {
    slug: "pirads",
    name: "PI-RADS",
    description:
      "PI-RADS v2.1 기반 전립선 다중매개변수 MRI 리포팅. 구역별 점수(PZ는 DWI, TZ는 T2W 주도)와 DCE 결정 포함.",
  },
  {
    slug: "orads",
    name: "O-RADS",
    description:
      "O-RADS US v2022 및 MRI 2022 기반 난소-부속기 리포팅. Lexicon 기반 위험도 분류, color score, 시간-신호강도 곡선(TIC), 다중 병변 지원.",
  },
];

const uiText = {
  en: {
    subtitle: "Free, evidence-based scoring calculators with structured report generation. Built by a radiologist, for radiologists.",
    scale: "Categories",
    note: "A stronger colour means a higher category. Outlined categories are outside that order. TI-RADS shows the ACR categories. The figures are drawings, not patient images.",
    open: "Open calculator",
  },
  ko: {
    subtitle: "소견을 입력하면 RADS 카테고리와 권고, 구조화 판독문이 나옵니다. 영상의학과 의사가 만들었고 무료입니다.",
    scale: "카테고리",
    note: "색이 뚜렷할수록 높은 카테고리입니다. 테두리만 있는 칸은 이 순서에 들지 않습니다. TI-RADS는 ACR 기준입니다. 그림은 모두 모식도이며 환자 영상이 아닙니다.",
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
            a: "TI-RADS, Lung-RADS, BI-RADS, LI-RADS, PI-RADS, O-RADS가 현재 운영 중입니다.",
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
            a: "TI-RADS, Lung-RADS, BI-RADS, LI-RADS, PI-RADS, and O-RADS are live.",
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

      <ul className="mt-10 border-t-2 border-foreground/80">
        {modules.map((mod) => (
          <li key={mod.slug} className="border-b border-border">
            <Link
              href={`/${lang}/rads/${mod.slug}`}
              className="group grid grid-cols-[7.5rem_1fr] gap-x-5 gap-y-3 py-6 sm:grid-cols-[11rem_1fr] sm:gap-x-8 lg:grid-cols-[11rem_9rem_1fr_auto] lg:items-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG gains nothing from next/image */}
              <img
                src={`/figures/${mod.slug}.svg`}
                alt=""
                width={240}
                height={180}
                className="h-auto w-full bg-white sm:row-span-3 lg:row-span-1"
              />
              <div>
                <h2 className="text-xl font-semibold group-hover:text-primary">{mod.name}</h2>
                <p className="mt-1 text-sm text-foreground/80">{RADS_LISTING[mod.slug].organ[locale]}</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="break-keep text-sm leading-relaxed text-foreground/80">{mod.description}</p>
                <div className="mt-4">
                  <CategoryScale scale={RADS_LISTING[mod.slug].scale} label={t.scale} />
                </div>
              </div>
              <p className="col-span-2 sm:col-span-1 whitespace-nowrap text-sm font-medium text-primary group-hover:underline">
                {t.open} &rarr;
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 break-keep text-xs leading-relaxed text-foreground/70">{t.note}</p>

      <RadsPageInfo lang={lang} faq={faqJsonLd} />
    </div>
  );
}
