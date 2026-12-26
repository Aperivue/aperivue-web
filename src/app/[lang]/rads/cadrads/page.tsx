import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../dictionaries";
import CadradsReportGenerator from "./CadradsReportGenerator";
import RadsPageHeader from "@/components/rads/RadsPageHeader";
import CriteriaSection from "@/components/rads/CriteriaSection";

/*
 * Unlisted until the rights holders' permission is settled: noindex, no structured data, and no entry
 * in RADS_REGISTRY, the /rads module list or the sitemap. To release it, follow "Registration" in
 * CLAUDE.md, add Korean metadata and a guide post, and remove `robots` below.
 */
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ko" ? "CAD-RADS 2.0 계산기: coronary CT angiography 판독문" : "CAD-RADS 2.0 Calculator & Report Generator",
    description:
      lang === "ko"
        ? "Coronary CT angiography를 위한 CAD-RADS 2.0 계산기. Stenosis, plaque burden, modifier를 고르면 code와 영문 판독문이 나옵니다."
        : "CAD-RADS 2.0 calculator for coronary CT angiography: stenosis, plaque burden, modifiers and a structured report.",
    robots: { index: false, follow: false },
  };
}

const REFERENCE =
  "Cury RC, Leipsic J, Abbara S, et al. CAD-RADS 2.0 – 2022 Coronary Artery Disease – Reporting and Data System. Radiol Cardiothorac Imaging. 2022;4(5):e220183. doi:10.1148/ryct.220183. © 2022 Society of Cardiovascular Computed Tomography.";

const PAGE_TEXT = {
  en: {
    title: "CAD-RADS Calculator & Coronary CTA Report Generator",
    subtitle: "Stenosis, plaque burden P1–P4 and modifiers, with management for stable and acute chest pain",
    disclaimerLabel: "Disclaimer",
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It does not replace professional medical judgment. The criteria are restated by Aperivue; this page is not made, reviewed or endorsed by SCCT, ACC, ACR or NASCI.",
    referenceLabel: "Reference",
    criteria: {
      heading: "CAD-RADS 2.0 categories",
      caption: "Next test by category. Prevention also depends on plaque burden, as listed below.",
      columnLabels: { category: "Category", risk: "Most severe stenosis", management: "Next test: stable / acute chest pain" },
      categories: [
        { category: "CAD-RADS 0", risk: "0%, no plaque", management: "None / none for ACS" },
        { category: "CAD-RADS 1", risk: "1–24%, or plaque without stenosis", management: "None / none for ACS" },
        { category: "CAD-RADS 2", risk: "25–49%", management: "None / none for ACS; consider admission if ACS is strongly suspected, troponin is positive or high-risk plaque is present" },
        { category: "CAD-RADS 3", risk: "50–69%", management: "Consider functional testing / the same, and consider admission with cardiology consultation" },
        { category: "CAD-RADS 4A", risk: "70–99% in 1–2 vessels", management: "Consider ICA or functional testing / the same, with admission" },
        { category: "CAD-RADS 4B", risk: "Left main ≥ 50%, or 3 vessels ≥ 70%", management: "ICA is recommended / the same, with admission" },
        { category: "CAD-RADS 5", risk: "100%", management: "Consider ICA, functional testing and/or viability assessment / admission, and expedited ICA if acute occlusion is suspected" },
        { category: "CAD-RADS N", risk: "Non-diagnostic segment, no stenosis ≥ 50%", management: "Additional or alternative evaluation" },
      ],
      rulesHeading: "Coding rules",
      rules: [
        "Order of the code: stenosis, P, then N, HRP, I, S, G, E, separated by slashes.",
        "N replaces the number when a segment cannot be read and no stenosis of 50% or more is found. From 50% upwards the number stays and N follows P.",
        "P1: calcium score 1–100, SIS ≤ 2, or a mild amount in 1–2 vessels.",
        "P2: calcium score 101–300, SIS 3–4, or a moderate amount in 1–2 vessels or a mild amount in 3.",
        "P3: calcium score 301–999, SIS 5–7, or a moderate amount in 3 vessels or a severe amount in 1.",
        "P4: calcium score > 1000, SIS ≥ 8, or a severe amount in 2–3 vessels.",
        "HRP needs two or more of positive remodeling, low-attenuation plaque (< 30 HU), spotty calcification and the napkin-ring sign.",
        "CT-FFR ≤ 0.75 is I+, 0.76–0.80 is I+/- and > 0.80 is I-. On stress CTP, reversible or peri-infarct ischemia is I+, and a fixed defect alone is I-.",
        "S marks a stent, G a bypass graft and E a non-atherosclerotic abnormality.",
      ],
    },
  },
  ko: {
    title: "CAD-RADS Calculator",
    subtitle: "Stenosis, plaque burden P1–P4, modifier와 stable 및 acute chest pain의 관리 권고",
    disclaimerLabel: "면책 조항",
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 전문적인 의학적 판단을 대체하지 않습니다. 기준은 Aperivue가 다시 정리한 것이며, SCCT, ACC, ACR, NASCI가 만들거나 검토하거나 보증한 페이지가 아닙니다.",
    referenceLabel: "참고문헌",
    criteria: {
      heading: "CAD-RADS 2.0 categories",
      caption: "Category별 다음 검사입니다. 예방적 치료는 아래의 plaque burden에 따라서도 달라집니다.",
      columnLabels: { category: "Category", risk: "Most severe stenosis", management: "Next test: stable / acute chest pain" },
      categories: [
        { category: "CAD-RADS 0", risk: "0%, plaque 없음", management: "없음 / ACS 추가 평가 없음" },
        { category: "CAD-RADS 1", risk: "1–24%, 또는 stenosis 없는 plaque", management: "없음 / ACS 추가 평가 없음" },
        { category: "CAD-RADS 2", risk: "25–49%", management: "없음 / ACS 추가 평가 없음. ACS가 강하게 의심되거나 troponin 양성 또는 high-risk plaque가 있으면 입원 고려" },
        { category: "CAD-RADS 3", risk: "50–69%", management: "Functional test 고려 / 같은 검사와 함께 입원 및 심장내과 협진 고려" },
        { category: "CAD-RADS 4A", risk: "1–2 vessel에서 70–99%", management: "ICA 또는 functional test 고려 / 입원하여 같은 검사 고려" },
        { category: "CAD-RADS 4B", risk: "Left main ≥ 50%, 또는 3 vessel ≥ 70%", management: "ICA 권고 / 입원하여 ICA 권고" },
        { category: "CAD-RADS 5", risk: "100%", management: "ICA, functional test, viability 평가 고려 / 입원, acute occlusion이 의심되면 신속히 ICA" },
        { category: "CAD-RADS N", risk: "Non-diagnostic segment, stenosis ≥ 50% 없음", management: "추가 검사나 다른 검사" },
      ],
      rulesHeading: "Coding rules",
      rules: [
        "Code 순서는 stenosis, P, 그다음 N, HRP, I, S, G, E이며 slash로 구분합니다.",
        "판독할 수 없는 segment가 있고 50% 이상의 stenosis가 없으면 숫자 대신 N을 씁니다. 50% 이상이면 숫자를 그대로 두고 P 뒤에 N을 붙입니다.",
        "P1: calcium score 1–100, SIS ≤ 2, 또는 1–2 vessel에 mild.",
        "P2: calcium score 101–300, SIS 3–4, 또는 1–2 vessel에 moderate이거나 3 vessel에 mild.",
        "P3: calcium score 301–999, SIS 5–7, 또는 3 vessel에 moderate이거나 1 vessel에 severe.",
        "P4: calcium score > 1000, SIS ≥ 8, 또는 2–3 vessel에 severe.",
        "HRP는 positive remodeling, low-attenuation plaque (< 30 HU), spotty calcification, napkin-ring sign 중 두 가지 이상일 때 붙입니다.",
        "CT-FFR ≤ 0.75는 I+, 0.76–0.80은 I+/-, > 0.80은 I-입니다. Stress CTP에서 reversible 또는 peri-infarct ischemia는 I+, fixed defect만 있으면 I-입니다.",
        "S는 stent, G는 bypass graft, E는 atherosclerosis가 아닌 이상을 뜻합니다.",
      ],
    },
  },
} as const;

export default async function CadradsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const locale = lang as "en" | "ko";
  const t = PAGE_TEXT[locale];

  return (
    <main className="flex-1 px-4 py-10 md:px-6 md:py-16">
      <div className="mx-auto max-w-4xl">
        <RadsPageHeader slug="cadrads" lang={locale} title={t.title} subtitle={t.subtitle} />
        <CadradsReportGenerator locale={locale} />
        <CriteriaSection content={t.criteria} />
        <footer className="mt-10 space-y-2 border-t border-border pt-5 text-xs leading-relaxed text-foreground/70">
          <p>
            <strong>{t.disclaimerLabel}:</strong> {t.disclaimer}
          </p>
          <p>
            <strong>{t.referenceLabel}:</strong> {REFERENCE}
          </p>
        </footer>
      </div>
    </main>
  );
}
