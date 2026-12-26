/**
 * Search and FAQ copy shared by the RADS pages. Titles leave the guideline version out on
 * purpose: the version is stated once, in the page's own criteria text, so it cannot go stale here.
 */
type Meta = { title: string; description: string; keywords?: string[] };
type FaqItem = { q: string; a: string };

/** Korean metadata by calculator slug; "index" is the /rads portal. Spread over the English metadata. */
export const RADS_KO_META: Record<string, Meta> = {
  index: {
    title: "RADS 계산기 모음: 영상의학 점수 계산과 구조화 판독문",
    description:
      "TI-RADS, Lung-RADS, BI-RADS, LI-RADS, PI-RADS, O-RADS, VI-RADS, CAD-RADS, C-RADS, PE-RADS, Bosniak 2019, Fleischner 2017 무료 계산기. 소견을 입력하면 카테고리와 PACS에 붙여 넣을 구조화 판독문을 만듭니다. 영상의학과 의사가 만들었습니다.",
  },
  tirads: {
    title: "TI-RADS 계산기: K-TIRADS·ACR·EU 갑상선 결절 판독문",
    description:
      "갑상선 초음파 TI-RADS 무료 계산기. K-TIRADS, ACR TI-RADS, EU-TIRADS를 지원하며 결절 크기별 FNA 기준과 다중 결절 구조화 판독문을 제공합니다.",
    keywords: ["TI-RADS 계산기", "K-TIRADS", "K-TIRADS 계산기", "ACR TI-RADS", "EU-TIRADS", "갑상선 결절", "갑상선 초음파 판독문"],
  },
  lungrads: {
    title: "Lung-RADS 계산기: 폐암 검진 저선량 CT 판독문",
    description:
      "폐암 검진 저선량 CT를 위한 Lung-RADS 무료 계산기. 고형, 부분 고형, 간유리 결절의 카테고리와 다중 결절 구조화 판독문을 제공합니다.",
    keywords: ["Lung-RADS 계산기", "Lung-RADS", "폐암 검진", "저선량 CT", "폐결절", "간유리 결절"],
  },
  birads: {
    title: "BI-RADS 계산기: 유방촬영·초음파·MRI 판독문",
    description:
      "유방촬영, 유방 초음파, 유방 MRI를 위한 BI-RADS 무료 구조화 판독문 생성기. 여러 소견을 입력하고 PACS에 바로 붙여 넣을 수 있습니다.",
    keywords: ["BI-RADS 계산기", "BI-RADS", "유방촬영", "유방 초음파", "유방 MRI", "유방영상 판독문"],
  },
  lirads: {
    title: "LI-RADS 계산기: 간세포암 CT·MRI 판독문",
    description:
      "간세포암 고위험군의 간 CT·MRI를 위한 LI-RADS 무료 계산기. LR-1부터 LR-5, LR-M, LR-TIV 분류와 다중 병변 구조화 판독문을 제공합니다.",
    keywords: ["LI-RADS 계산기", "LI-RADS", "간세포암", "HCC", "간 MRI", "간 CT"],
  },
  pirads: {
    title: "PI-RADS 계산기: 전립선 MRI 판독문",
    description:
      "전립선 다중매개변수 MRI를 위한 PI-RADS 무료 계산기. 말초대와 이행대를 구분한 평가, PSA density, 다중 병변 구조화 판독문을 제공합니다.",
    keywords: ["PI-RADS 계산기", "PI-RADS", "전립선 MRI", "전립선암", "PSA density"],
  },
  orads: {
    title: "O-RADS 계산기: 난소·부속기 초음파와 MRI 판독문",
    description:
      "난소와 부속기 병변을 위한 O-RADS 무료 계산기. 초음파와 MRI 기준을 모두 지원하며 다중 병변 구조화 판독문을 제공합니다.",
    keywords: ["O-RADS 계산기", "O-RADS", "난소 낭종", "부속기 종괴", "골반 초음파", "골반 MRI"],
  },
  virads: {
    title: "VI-RADS 계산기: 방광 MRI 판독문",
    description:
      "방광암 MRI를 위한 VI-RADS 무료 계산기. T2W, DWI, DCE 카테고리로 근육 침범 가능성을 1~5점으로 평가하고, 여러 종양의 구조화 판독문을 제공합니다.",
    keywords: ["VI-RADS 계산기", "VI-RADS", "방광 MRI", "방광암", "근육 침범", "방광암 병기"],
  },
  cadrads: {
    title: "CAD-RADS 계산기: 관상동맥 CT 판독문",
    description:
      "관상동맥 CT(coronary CTA)를 위한 CAD-RADS 2.0 무료 계산기. Stenosis, plaque burden, modifier를 고르면 code와 관리 권고, PACS에 붙여 넣을 영문 판독문이 나옵니다.",
    keywords: ["CAD-RADS 계산기", "CAD-RADS", "CAD-RADS 2.0", "관상동맥 CT", "관상동맥 협착", "coronary CTA", "CT-FFR"],
  },
  fleischner: {
    title: "Fleischner 계산기: 우연히 발견된 폐결절 CT 추적 권고",
    description:
      "CT에서 우연히 발견된 폐결절을 위한 Fleischner 2017 무료 계산기. 고형, 간유리, 부분 고형 결절의 크기와 위험도에 따른 추적 간격과 구조화 판독문을 제공합니다.",
    keywords: ["Fleischner 계산기", "Fleischner 2017", "플라이슈너 가이드라인", "폐결절 추적", "우연히 발견된 폐결절", "간유리 결절"],
  },
  crads: {
    title: "C-RADS 계산기: CT colonography 판독과 추적 권고",
    description:
      "CT colonography(가상 대장내시경) 판독을 위한 C-RADS v2023 무료 계산기. 대장 용종의 크기와 개수에 따른 C 카테고리, 대장 외 소견의 E 카테고리, 추적 권고와 구조화 판독문을 제공합니다.",
    keywords: ["C-RADS 계산기", "C-RADS 2023", "CT colonography", "가상 대장내시경", "대장 용종 크기", "대장 CT"],
  },
  bosniak: {
    title: "Bosniak 계산기: 신장 낭성 종괴 CT·MRI 분류 (2019)",
    description:
      "신장 낭종과 낭성 종괴를 위한 Bosniak 2019 무료 계산기. CT와 MRI에서 벽, 격벽, 결절 소견으로 I, II, IIF, III, IV를 분류하고 추적 권고와 구조화 판독문을 제공합니다.",
    keywords: ["Bosniak 계산기", "Bosniak 2019", "보스니악 분류", "신장 낭종", "신낭종", "Bosniak IIF", "신장 낭성 종괴"],
  },
  perads: {
    title: "PE-RADS 계산기: 폐색전증 CT 판독 (v2026)",
    description:
      "급성 폐색전증 CT·MR angiography 판독을 위한 PE-RADS v2026 무료 계산기. 가장 근위부 색전의 위치와 RV/LV 비율, 우심장 혈전에 따라 카테고리와 관리 고려 사항, 구조화 판독문을 제공합니다.",
    keywords: ["PE-RADS 계산기", "PE-RADS 2026", "폐색전증 CT", "폐색전증 판독", "RV/LV ratio", "CT pulmonary angiography", "급성 폐색전증"],
  },
};

/** Korean FAQ for the two calculators whose page files hold an English FAQ only. */
export const RADS_KO_FAQ: Record<"tirads" | "lungrads", FaqItem[]> = {
  tirads: [
    {
      q: "TI-RADS란 무엇인가요?",
      a: "TI-RADS(갑상선 영상 보고 데이터 시스템)는 초음파에서 갑상선 결절의 위험도를 분류하고 세침흡인검사(FNA)가 필요한지 판단하기 위한 표준화된 체계입니다.",
    },
    {
      q: "어떤 TI-RADS를 지원하나요?",
      a: "ACR TI-RADS(2017), 2021 K-TIRADS, EU-TIRADS를 지원하며, 다중 결절과 크기별 FNA 기준을 포함합니다.",
    },
    {
      q: "의료기기인가요?",
      a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
    },
  ],
  lungrads: [
    {
      q: "Lung-RADS란 무엇인가요?",
      a: "Lung-RADS(폐 CT 검진 보고 데이터 시스템)는 저선량 CT 폐암 검진에서 결절을 분류하고 관리 권고를 정하는 ACR 표준입니다.",
    },
    {
      q: "의료기기인가요?",
      a: "아닙니다. 교육 및 연구 목적의 도구이며, 규제 인증을 받은 의료기기가 아니고, 전문적인 의학적 판단을 대체하지 않습니다.",
    },
  ],
};

/** schema.org FAQPage. RadsPageInfo shows the same questions on the page. */
export function buildFaqJsonLd(items: readonly FaqItem[], lang: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** Blog guide for a calculator, or the overview of all systems for the portal. */
export const guideSlug = (slug?: string) =>
  slug ? `${slug}-calculator-guide` : "rads-reporting-systems-complete-guide";
