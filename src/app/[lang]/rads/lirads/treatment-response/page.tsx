import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../../../dictionaries";
import { LIRADS_EXTENSIONS } from "@/lib/rads/liradsPages";
import ExtensionPage, { extensionMetadata, type ExtensionText } from "../ExtensionPage";
import TreatmentResponseCalculator from "./TreatmentResponseCalculator";

const PAGE = LIRADS_EXTENSIONS.treatmentResponse;

const PAGE_TEXT: Record<"en" | "ko", ExtensionText> = {
  en: {
    title: "LI-RADS Treatment Response Calculator (CT/MRI TRA v2024)",
    description: "LI-RADS CT/MRI treatment response categories after locoregional treatment or resection, with a structured report.",
    keywords: ["LI-RADS treatment response", "LR-TR calculator", "LI-RADS TRA v2024", "LR-TR Viable", "LR-TR Nonprogressing", "HCC after TACE", "HCC after radioembolization", "structured reporting"],
    heading: "LI-RADS Treatment Response Calculator",
    subtitle: "Choose the treatment and the calculator applies the nonradiation or the radiation algorithm. Several lesions, one report.",
    criteria: [
      {
        heading: "Nonradiation algorithm",
        caption: "After ablation (RFA, MWA, cryoablation, PEA) or embolization (TAE, cTACE, DEB-TACE), and at the surgical margin after resection.",
        columnLabels: { category: "Category", risk: "Masslike enhancement", management: "Next step" },
        categories: [
          { category: "LR-TR Nonevaluable", risk: "Cannot be assessed", management: "Repeat CT or MRI within 3 months, same or another modality" },
          { category: "LR-TR Nonviable", risk: "Absent", management: "Monitor in about 3 months" },
          { category: "LR-TR Equivocal", risk: "Uncertain", management: "Monitor in about 3 months; multidisciplinary discussion if unusual or complex" },
          { category: "LR-TR Viable", risk: "Present", management: "Multidisciplinary discussion, often retreatment" },
        ],
        rulesHeading: "Rules",
        rules: [
          "Enhancement of any degree in any phase counts if it occupies space.",
          "Diffusion restriction or mild-moderate T2 hyperintensity in the area of uncertain enhancement may raise Equivocal to Viable. The upgrade is optional and applies to MRI only.",
          "If unsure between two categories, choose Equivocal.",
        ],
      },
      {
        heading: "Radiation algorithm",
        caption: "After SBRT or TARE. The change over time decides the category, and there is no Equivocal category.",
        columnLabels: { category: "Category", risk: "Masslike enhancement", management: "Next step" },
        categories: [
          { category: "LR-TR Nonevaluable", risk: "Cannot be assessed", management: "Repeat CT or MRI within 3 months, same or another modality" },
          { category: "LR-TR Nonviable", risk: "Absent", management: "Monitor in about 3 months" },
          { category: "LR-TR Nonprogressing", risk: "Stable or decreased", management: "Monitor in about 3 months; multidisciplinary discussion if unusual or complex" },
          { category: "LR-TR Viable", risk: "New or increased", management: "Multidisciplinary discussion, often retreatment" },
        ],
        rulesHeading: "Rules",
        rules: [
          "Diffusion restriction or mild-moderate T2 hyperintensity that is new or increased, in the area of stable or decreased enhancement, may raise Nonprogressing to Viable. The upgrade is optional and applies to MRI only.",
          "On the first scan after treatment, compare with the pretreatment scan. This is our interpretation: the ACR document does not say which scan to use.",
          "If unsure between two categories, choose Nonprogressing.",
          "A treated tumor can keep its size and enhancement for 3 to 6 months or longer after radiation.",
        ],
      },
    ],
    faq: [
      { q: "Which algorithm applies to which treatment?", a: "The nonradiation algorithm covers ablation, embolization (TAE, cTACE, DEB-TACE) and the surgical margin after resection. The radiation algorithm covers SBRT and TARE." },
      { q: "What is the difference between Equivocal and Nonprogressing?", a: "LR-TR Equivocal belongs to the nonradiation algorithm and means that masslike enhancement is uncertain. LR-TR Nonprogressing belongs to the radiation algorithm and means that masslike enhancement is stable or decreased, or that its presence or change is uncertain." },
      { q: "Is this a medical device?", a: "No. It is for educational and research purposes only, is not a regulatory-cleared medical device, and does not replace professional medical judgment." },
    ],
    disclaimer:
      "This tool is for educational and research purposes only. It is not a medical device and has not been cleared or approved by the FDA, KFDA/MFDS, or any regulatory authority. It does not replace professional medical judgment. Always correlate with clinical findings and institutional protocols.",
    source:
      "American College of Radiology. LI-RADS CT/MRI Nonradiation TRA v2024 Core and LI-RADS CT/MRI Radiation TRA v2024 Core, 2024. The criteria are summarized in our own words. This page is not made or endorsed by the ACR.",
  },
  ko: {
    title: "LI-RADS Treatment Response 계산기 (CT/MRI TRA v2024)",
    description: "Locoregional treatment나 절제 후 LI-RADS CT/MRI treatment response category와 영문 판독문을 만듭니다.",
    keywords: ["LI-RADS treatment response", "LR-TR 계산기", "LI-RADS TRA v2024", "LR-TR Viable", "LR-TR Nonprogressing", "간세포암 치료 후 판독", "TACE 후 CT", "TARE 후 MRI"],
    heading: "LI-RADS Treatment Response Calculator",
    subtitle: "치료 종류를 고르면 nonradiation 또는 radiation algorithm을 적용합니다. 여러 병변을 한 판독문에 담을 수 있습니다.",
    criteria: [
      {
        heading: "Nonradiation algorithm",
        caption: "Ablation(RFA, MWA, cryoablation, PEA), embolization(TAE, cTACE, DEB-TACE) 후의 병변과 절제 후 surgical margin에 적용합니다.",
        columnLabels: { category: "Category", risk: "Masslike enhancement", management: "Next step" },
        categories: [
          { category: "LR-TR Nonevaluable", risk: "평가할 수 없음", management: "3개월 이내에 같은 modality나 다른 modality로 CT 또는 MRI 재검" },
          { category: "LR-TR Nonviable", risk: "없음", management: "약 3개월 뒤 추적" },
          { category: "LR-TR Equivocal", risk: "불확실함", management: "약 3개월 뒤 추적. 드물거나 복잡한 경우 다학제 논의" },
          { category: "LR-TR Viable", risk: "있음", management: "다학제 논의. 재치료하는 경우가 많음" },
        ],
        rulesHeading: "Rules",
        rules: [
          "공간을 차지하는 enhancement이면 정도와 phase에 관계없이 masslike enhancement로 봅니다.",
          "Enhancement가 불확실한 부위에 diffusion restriction이나 mild-moderate T2 hyperintensity가 있으면 Equivocal을 Viable로 올릴 수 있습니다. 선택 사항이며 MRI에만 적용합니다.",
          "두 카테고리 사이에서 판단이 서지 않으면 Equivocal을 고릅니다.",
        ],
      },
      {
        heading: "Radiation algorithm",
        caption: "SBRT나 TARE 후의 병변에 적용합니다. 시간에 따른 변화로 카테고리를 정하며 Equivocal은 없습니다.",
        columnLabels: { category: "Category", risk: "Masslike enhancement", management: "Next step" },
        categories: [
          { category: "LR-TR Nonevaluable", risk: "평가할 수 없음", management: "3개월 이내에 같은 modality나 다른 modality로 CT 또는 MRI 재검" },
          { category: "LR-TR Nonviable", risk: "없음", management: "약 3개월 뒤 추적" },
          { category: "LR-TR Nonprogressing", risk: "변화 없거나 감소", management: "약 3개월 뒤 추적. 드물거나 복잡한 경우 다학제 논의" },
          { category: "LR-TR Viable", risk: "새로 생기거나 증가", management: "다학제 논의. 재치료하는 경우가 많음" },
        ],
        rulesHeading: "Rules",
        rules: [
          "변화가 없거나 감소한 enhancement 부위에서 diffusion restriction이나 mild-moderate T2 hyperintensity가 새로 생기거나 증가하면 Nonprogressing을 Viable로 올릴 수 있습니다. 선택 사항이며 MRI에만 적용합니다.",
          "치료 후 첫 검사에서는 치료 전 영상과 비교합니다. ACR 문서에 비교할 영상이 명시되어 있지 않아 Aperivue가 해석한 기준입니다.",
          "두 카테고리 사이에서 판단이 서지 않으면 Nonprogressing을 고릅니다.",
          "방사선 치료 후에는 종양의 크기와 enhancement가 3–6개월 또는 그 이상 그대로일 수 있습니다.",
        ],
      },
    ],
    faq: [
      { q: "치료에 따라 어떤 algorithm을 쓰나요?", a: "Ablation, embolization(TAE, cTACE, DEB-TACE), 절제 후 surgical margin에는 nonradiation algorithm을, SBRT와 TARE에는 radiation algorithm을 씁니다." },
      { q: "Equivocal과 Nonprogressing은 어떻게 다른가요?", a: "LR-TR Equivocal은 nonradiation algorithm의 카테고리로, masslike enhancement가 불확실할 때 씁니다. LR-TR Nonprogressing은 radiation algorithm의 카테고리로, masslike enhancement에 변화가 없거나 감소했을 때, 또는 유무나 변화가 불확실할 때 씁니다." },
      { q: "의료기기인가요?", a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다." },
    ],
    disclaimer:
      "이 도구는 교육 및 연구 목적으로만 사용됩니다. 의료기기가 아니며 FDA, KFDA/MFDS 또는 어떤 규제 기관의 허가도 받지 않았습니다. 전문적인 의학적 판단을 대체하지 않습니다. 항상 임상 소견 및 기관 프로토콜과 함께 판단하십시오.",
    source:
      "American College of Radiology. LI-RADS CT/MRI Nonradiation TRA v2024 Core, LI-RADS CT/MRI Radiation TRA v2024 Core, 2024. 기준은 직접 요약한 것이며, ACR이 만들거나 승인한 페이지가 아닙니다.",
  },
};

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return extensionMetadata(lang, PAGE, PAGE_TEXT[lang === "ko" ? "ko" : "en"]);
}

export default async function TreatmentResponsePage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const locale = lang as "en" | "ko";
  return (
    <ExtensionPage lang={locale} page={PAGE} text={PAGE_TEXT[locale]}>
      <TreatmentResponseCalculator lang={locale} />
    </ExtensionPage>
  );
}
