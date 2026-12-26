import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../../dictionaries";
import { LIRADS_EXTENSIONS } from "@/lib/rads/liradsPages";
import ExtensionPage, { extensionMetadata, type ExtensionText } from "../ExtensionPage";
import UsSurveillanceCalculator from "./UsSurveillanceCalculator";

const PAGE = LIRADS_EXTENSIONS.usSurveillance;

const PAGE_TEXT: Record<"en" | "ko", ExtensionText> = {
  en: {
    title: "LI-RADS US Surveillance Calculator (v2024)",
    description: "LI-RADS US category, visualization score and follow-up for HCC surveillance ultrasound, with a structured report.",
    keywords: ["LI-RADS US surveillance", "US LI-RADS calculator", "LI-RADS US v2024", "visualization score", "VIS-C", "US-3", "HCC surveillance ultrasound", "structured reporting"],
    heading: "LI-RADS US Surveillance Calculator",
    subtitle: "US category and visualization score for a surveillance ultrasound, and the follow-up that results from both.",
    criteria: [
      {
        heading: "US category",
        caption: "One category for the whole exam, in a patient at high risk for HCC.",
        columnLabels: { category: "Category", risk: "Finding", management: "Next step (VIS-A or VIS-B)" },
        categories: [
          { category: "US-1 Negative", risk: "None, or definitely benign only", management: "US in 6 months" },
          { category: "US-2 Subthreshold", risk: "< 10 mm, not definitely benign", management: "US in 3 to 6 months, up to two times" },
          { category: "US-3 Positive", risk: "≥ 10 mm, not definitely benign", management: "Multiphase contrast-enhanced CT or MRI, or CEUS, whatever the visualization score" },
        ],
        rulesHeading: "Rules",
        rules: [
          "Parenchymal distortion (≥ 10 mm) and a new thrombus in a portal or hepatic vein are also US-3.",
          "If unsure between two categories, choose the more suspicious one. This is the opposite of the CT/MRI rule.",
          "An observation that stays < 10 mm on two consecutive follow-up exams returns to US-1.",
          "A positive AFP without a US-3 finding leads to diagnostic CT or MRI. Positive means ≥ 20 ng/mL, at least doubled, or rising on two consecutive tests.",
        ],
      },
      {
        heading: "Visualization score",
        columnLabels: { category: "Score", risk: "Limitation", management: "Effect" },
        categories: [
          { category: "VIS-A", risk: "None or minimal", management: "Sensitivity is not meaningfully affected" },
          { category: "VIS-B", risk: "Moderate", management: "Observations < 10 mm may be hidden; follow-up is the same as for VIS-A" },
          { category: "VIS-C", risk: "Severe", management: "Sensitivity is clearly lower; repeat US within 3 months, or consider another modality" },
        ],
        rulesHeading: "After VIS-C",
        rules: [
          "These rules apply to US-1 and US-2 without a positive AFP.",
          "Consider another modality at once if a risk factor makes a second VIS-C likely: MASH or alcohol-related cirrhosis, Child-Pugh B or C, or BMI ≥ 35 kg/m².",
          "Without a risk factor, repeat US once within 3 months. If it is VIS-C again, consider another modality, such as abbreviated MRI or multiphase CT.",
        ],
      },
    ],
    faq: [
      { q: "What do US-1, US-2 and US-3 mean?", a: "US-1 is negative: no observation, or definitely benign only. An observation that stays under 10 mm on two consecutive follow-up exams also returns to US-1. US-2 is subthreshold: an observation under 10 mm that is not definitely benign. US-3 is positive: an observation of 10 mm or more that is not definitely benign, or a new thrombus in a portal or hepatic vein." },
      { q: "What happens after VIS-C?", a: "A US-3 finding or a positive AFP comes first and leads to diagnostic imaging, whatever the score. Otherwise, without a risk factor for another VIS-C, repeat US once within 3 months. With a risk factor, or if the repeat exam is VIS-C again, consider another modality." },
      { q: "Is this a medical device?", a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment." },
    ],
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    source:
      "American College of Radiology. LI-RADS US Surveillance v2024 Core, 2024. The criteria are summarized in our own words. This page is not made or endorsed by the ACR.",
  },
  ko: {
    title: "LI-RADS US Surveillance 계산기 (v2024)",
    description: "HCC surveillance 초음파의 LI-RADS US category, visualization score, 추적 권고와 영문 판독문을 만듭니다.",
    keywords: ["LI-RADS US surveillance", "US LI-RADS 계산기", "LI-RADS US v2024", "visualization score", "VIS-C", "US-3", "간세포암 감시 초음파", "간 초음파 판독문"],
    heading: "LI-RADS US Surveillance Calculator",
    subtitle: "Surveillance 초음파의 US category와 visualization score를 정하고, 그에 따른 추적 방법을 보여 줍니다.",
    criteria: [
      {
        heading: "US category",
        caption: "HCC 고위험군에서 검사 전체에 카테고리 하나를 부여합니다.",
        columnLabels: { category: "Category", risk: "Finding", management: "Next step (VIS-A or VIS-B)" },
        categories: [
          { category: "US-1 Negative", risk: "없음 또는 definitely benign만 있음", management: "6개월 뒤 US" },
          { category: "US-2 Subthreshold", risk: "< 10 mm, definitely benign이 아님", management: "3–6개월 간격으로 US, 최대 두 번" },
          { category: "US-3 Positive", risk: "≥ 10 mm, definitely benign이 아님", management: "Visualization score와 관계없이 multiphase CT, MRI 또는 CEUS" },
        ],
        rulesHeading: "Rules",
        rules: [
          "Parenchymal distortion(≥ 10 mm)과 portal vein 또는 hepatic vein의 새로운 thrombus도 US-3입니다.",
          "두 카테고리 사이에서 판단이 서지 않으면 더 의심되는 쪽을 고릅니다. CT/MRI 규칙과 반대입니다.",
          "연속 두 번의 추적 검사에서 계속 < 10 mm이면 US-1로 되돌립니다.",
          "US-3 소견이 없어도 AFP가 positive이면 진단용 CT 또는 MRI를 권합니다. Positive는 ≥ 20 ng/mL, 두 배 이상 증가, 또는 연속 두 번 검사에서 상승한 경우입니다.",
        ],
      },
      {
        heading: "Visualization score",
        columnLabels: { category: "Score", risk: "Limitation", management: "Effect" },
        categories: [
          { category: "VIS-A", risk: "없거나 minimal", management: "Sensitivity에 의미 있는 영향이 없음" },
          { category: "VIS-B", risk: "Moderate", management: "< 10 mm 병변이 가려질 수 있음. 추적은 VIS-A와 같음" },
          { category: "VIS-C", risk: "Severe", management: "Sensitivity가 뚜렷이 낮음. 3개월 이내에 US를 반복하거나 다른 modality를 고려" },
        ],
        rulesHeading: "After VIS-C",
        rules: [
          "AFP가 positive가 아닌 US-1과 US-2에 적용합니다.",
          "다시 VIS-C가 나올 위험 인자가 있으면 바로 다른 modality를 고려합니다. MASH 또는 알코올성 cirrhosis, Child-Pugh B나 C, BMI ≥ 35 kg/m²가 해당합니다.",
          "위험 인자가 없으면 3개월 이내에 US를 한 번 반복합니다. 다시 VIS-C이면 abbreviated MRI나 multiphase CT 같은 다른 modality를 고려합니다.",
        ],
      },
    ],
    faq: [
      { q: "US-1, US-2, US-3는 무엇을 뜻하나요?", a: "US-1은 negative로, observation이 없거나 definitely benign만 있는 경우입니다. 연속 두 번의 추적 검사에서 계속 < 10 mm인 observation도 US-1로 되돌립니다. US-2는 subthreshold로, definitely benign이 아닌 < 10 mm observation입니다. US-3는 positive로, definitely benign이 아닌 ≥ 10 mm observation이나 portal vein 또는 hepatic vein의 새로운 thrombus가 해당합니다." },
      { q: "VIS-C가 나오면 어떻게 하나요?", a: "US-3 소견이 있거나 AFP가 positive이면 visualization score와 관계없이 진단용 영상검사가 먼저입니다. 그렇지 않은 경우, 다시 VIS-C가 나올 위험 인자가 없으면 3개월 이내에 US를 한 번 반복합니다. 위험 인자가 있거나 반복 검사도 VIS-C이면 다른 modality를 고려합니다." },
      { q: "의료기기인가요?", a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다." },
    ],
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    source:
      "American College of Radiology. LI-RADS US Surveillance v2024 Core, 2024. 기준은 직접 요약한 것이며, ACR이 만들거나 승인한 페이지가 아닙니다.",
  },
};

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return extensionMetadata(lang, PAGE, PAGE_TEXT[lang === "ko" ? "ko" : "en"]);
}

export default async function UsSurveillancePage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const locale = lang as "en" | "ko";
  return (
    <ExtensionPage lang={locale} page={PAGE} text={PAGE_TEXT[locale]}>
      <UsSurveillanceCalculator lang={locale} />
    </ExtensionPage>
  );
}
