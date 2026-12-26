/**
 * Korean display text for the LI-RADS treatment response and US surveillance calculators, keyed by the
 * English string. Same rules as koText.ts: medical terms stay in English inside Korean sentences, and the
 * generated report stays in English. liradsExtKo.test.ts fails when an option or a result has no entry.
 */
const KO: Record<string, string> = {
  // ── Treatment response: options ──
  "Resection margin": "절제 margin",
  "Other nonradiation": "기타 nonradiation",
  "Other radiation": "기타 radiation",
  "Patient not at high risk for HCC": "HCC 고위험군이 아님",
  "Noncontrast or single-phase CT/MRI": "Noncontrast 또는 single-phase CT/MRI",
  "New or untreated lesion, or away from the surgical margin": "새로 생기거나 치료하지 않은 병변, 또는 surgical margin에서 떨어진 병변",
  "Systemic therapy alone": "Systemic therapy만 받음",
  "CT": "CT",
  "MRI, extracellular agent": "MRI, extracellular agent",
  "MRI, hepatobiliary agent": "MRI, hepatobiliary agent",
  "Absent": "없음",
  "Uncertain": "불확실",
  "Present": "있음",
  "Cannot be assessed": "평가 불가",
  "Includes a lesion that disappeared, a smooth perilesional rim, or perfusional change only.":
    "병변이 사라졌거나, smooth perilesional rim 또는 perfusional change만 있는 경우를 포함합니다.",
  "Unsure whether it is there, or whether its shape is masslike.": "있는지, 또는 모양이 masslike인지 판단이 서지 않는 경우입니다.",
  "Space-occupying enhancement of any degree in any phase: nodular, irregular peripheral, or thick rim.":
    "공간을 차지하는 enhancement로, 정도와 phase는 관계없습니다. Nodular, irregular peripheral, thick rim이 해당합니다.",
  "Artifact, missing phase, failed injection, or gross arterial mistiming. Not for unusual imaging features alone.":
    "Artifact, 빠진 phase, 조영제 주입 실패, arterial phase 시점이 크게 어긋난 경우입니다. 영상 소견이 특이하다는 이유만으로는 고르지 않습니다.",
  "Decreased": "감소",
  "Stable": "변화 없음",
  "Increased": "증가",
  "New": "새로 생김",
  "Unsure": "불확실",

  "Treatment": "치료",
  "On systemic therapy as well": "Systemic therapy 병행",
  "Change since prior": "이전 검사 대비 변화",
  "If unsure, or without an earlier exam after treatment, choose unsure.": "판단이 서지 않거나 치료 후 이전 검사가 없으면 불확실을 고릅니다.",
  "Enhancing size (mm)": "Enhancement 크기 (mm)",
  "Longest dimension, without the nonenhancing areas.": "조영되지 않는 부위를 빼고 가장 긴 길이를 잽니다.",
  "e.g. 15": "예: 15",
  "In the area of the uncertain enhancement.": "Enhancement가 불확실한 부위에서 평가합니다.",
  "In the area of the stable or decreased enhancement.": "변화가 없거나 감소한 enhancement 부위에서 평가합니다.",
  "Present, not increased": "있음, 증가 없음",
  "New or increased": "새로 생기거나 증가",
  "Upgrade": "상향",
  "Keep the category": "그대로 두기",
  "Upgrade to LR-TR Viable": "LR-TR Viable로 상향",
  "Optional, at the reader's discretion.": "선택 사항이며 판독의가 정합니다.",
  "Segment": "Segment",
  "Category before treatment": "치료 전 카테고리",
  "Size before treatment (mm)": "치료 전 크기 (mm)",
  "Not known": "모름",
  "Do not apply if": "적용하지 않는 경우",
  "Ancillary features allow an optional upgrade to LR-TR Viable.": "Ancillary feature가 있어 LR-TR Viable로 올릴 수 있습니다 (선택 사항).",
  "Sizes are in mm. Please check the value.": "단위는 mm입니다. 값을 확인하세요.",
  "Not applicable": "적용 대상 아님",
  "+ Add lesion": "+ 병변 추가",
  "Lesion and exam details": "병변과 검사 정보",
  "Treatment date": "치료 날짜",
  "Cause of the limitation": "평가 불가 원인",
  "Comparison": "비교 검사",
  "Other findings": "기타 소견",

  // ── Treatment response: results ──
  "The patient has no cirrhosis, chronic hepatitis B, or current or prior HCC.":
    "Cirrhosis, chronic hepatitis B, 현재 또는 과거의 HCC가 모두 없는 환자입니다.",
  "Treatment response needs a multiphase contrast-enhanced CT or MRI.": "Treatment response 평가에는 multiphase contrast-enhanced CT 또는 MRI가 필요합니다.",
  "Use the CT/MRI diagnostic algorithm for this observation.": "이 병변에는 CT/MRI diagnostic algorithm을 적용하세요.",
  "The algorithms cover locoregional treatment and the surgical margin, not systemic therapy alone.":
    "이 algorithm은 locoregional treatment와 surgical margin을 다루며, systemic therapy만 받은 경우는 포함하지 않습니다.",
  "Repeat multiphase CT or MRI within 3 months, with the same or another modality.": "3개월 이내에 같은 modality나 다른 modality로 multiphase CT 또는 MRI를 다시 촬영합니다.",
  "Continue monitoring in about 3 months.": "약 3개월 뒤 추적합니다.",
  "Continue monitoring in about 3 months. Multidisciplinary discussion if the case is unusual or complex.":
    "약 3개월 뒤 추적합니다. 드물거나 복잡한 경우 다학제 논의를 합니다.",
  "Multidisciplinary discussion to agree on management, which often includes retreatment.": "다학제 논의로 치료 방침을 정합니다. 재치료하는 경우가 많습니다.",
  "Combined with systemic therapy: apply the treatment response algorithm with caution.": "Systemic therapy를 병행한 환자이므로 algorithm을 주의해서 적용합니다.",
  "Masslike enhancement cannot be assessed because of image degradation or omission.": "영상 저하나 누락으로 masslike enhancement를 평가할 수 없습니다.",
  "No masslike enhancement.": "Masslike enhancement가 없습니다.",
  "Uncertain masslike enhancement after nonradiation-based treatment or resection.": "Nonradiation-based treatment 또는 절제 후 masslike enhancement가 불확실합니다.",
  "Masslike enhancement after nonradiation-based treatment or resection.": "Nonradiation-based treatment 또는 절제 후 masslike enhancement가 있습니다.",
  "Uncertain masslike enhancement after radiation-based treatment (tiebreaking rule).": "Radiation-based treatment 후 masslike enhancement가 불확실합니다 (tiebreaking rule).",
  "New masslike enhancement after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement가 새로 생겼습니다.",
  "Masslike enhancement that increased in size after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement의 크기가 증가했습니다.",
  "Masslike enhancement that is stable in size after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement의 크기에 변화가 없습니다.",
  "Masslike enhancement that decreased in size after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement의 크기가 감소했습니다.",
  "Masslike enhancement with uncertain change after radiation-based treatment (tiebreaking rule).":
    "Radiation-based treatment 후 masslike enhancement의 변화가 불확실합니다 (tiebreaking rule).",
  "Upgraded from LR-TR Equivocal to LR-TR Viable by ancillary features (optional).": "Ancillary feature로 LR-TR Equivocal에서 LR-TR Viable로 올렸습니다 (선택 사항).",
  "Upgraded from LR-TR Nonprogressing to LR-TR Viable by ancillary features (optional).":
    "Ancillary feature로 LR-TR Nonprogressing에서 LR-TR Viable로 올렸습니다 (선택 사항).",

  // ── US surveillance: options ──
  "At high risk for HCC": "HCC 고위험군",
  "Not at high risk": "고위험군 아님",
  "None": "없음",
  "No observation.": "Observation이 없습니다.",
  "Definitely benign only": "Definitely benign만 있음",
  "Simple cyst, focal fat sparing at the gallbladder fossa, or a hemangioma confirmed before.": "Simple cyst, gallbladder fossa의 focal fat sparing, 이전에 확인된 hemangioma입니다.",
  "Not definitely benign": "Definitely benign이 아님",
  "Solid nodule of any echogenicity. If unsure, choose this. Enter the largest one.": "Echogenicity와 관계없이 solid nodule입니다. 판단이 서지 않으면 이 항목을 고르고, 가장 큰 것을 입력합니다.",
  "Parenchymal distortion": "Parenchymal distortion",
  "Area ≥ 10 mm that is ill-defined and heterogeneous, casts refractive edge shadows, or loses normal architecture.":
    "≥ 10 mm 영역이 ill-defined, heterogeneous하거나, refractive edge shadow가 있거나, 정상 구조가 소실된 경우입니다.",
  "First detected on this exam": "이번 검사에서 처음 발견",
  "First follow-up, still < 10 mm": "첫 번째 추적, 계속 < 10 mm",
  "Second consecutive follow-up, still < 10 mm": "연속 두 번째 추적, 계속 < 10 mm",
  "VIS-A": "VIS-A",
  "VIS-B": "VIS-B",
  "VIS-C": "VIS-C",
  "No or minimal limitation. Nearly the whole liver is seen.": "제한이 없거나 minimal입니다. 간이 거의 다 보입니다.",
  "Moderate limitation. Observations < 10 mm may be hidden.": "Moderate limitation입니다. < 10 mm 병변이 가려질 수 있습니다.",
  "Severe limitation, such as > 50% of a lobe or of the diaphragm not seen. Sensitivity is clearly lower.":
    "Severe limitation입니다. 한 lobe나 diaphragm의 > 50%가 보이지 않는 경우 등이며, sensitivity가 뚜렷이 낮습니다.",
  "First VIS-C, no risk factor": "첫 VIS-C, 위험 인자 없음",
  "First VIS-C with a risk factor": "첫 VIS-C, 위험 인자 있음",
  "MASH or alcohol-related cirrhosis, Child-Pugh B or C, or BMI ≥ 35 kg/m².": "MASH 또는 알코올성 cirrhosis, Child-Pugh B나 C, BMI ≥ 35 kg/m²입니다.",
  "VIS-C again on repeat US": "반복 US에서 다시 VIS-C",
  "Not positive": "Positive 아님",
  "Positive": "Positive",
  "Positive: ≥ 20 ng/mL, at least doubled, or rising on two consecutive tests.": "Positive: ≥ 20 ng/mL, 두 배 이상 증가, 또는 연속 두 번 검사에서 상승.",

  "Observation": "Observation",
  "New thrombus in a portal or hepatic vein": "Portal vein 또는 hepatic vein의 새로운 thrombus",
  "Size (mm)": "크기 (mm)",
  "Largest diameter. Below 10 mm, distortion does not meet its definition.": "최대 직경입니다. 10 mm보다 작으면 distortion의 정의에 맞지 않습니다.",
  "e.g. 8": "예: 8",
  "Follow-up of US-2": "US-2 추적",
  "Visualization": "Visualization",
  "VIS-C before or risk": "VIS-C 상황",
  "AFP": "AFP",
  "HCC risk": "HCC 위험군",
  "Choose the visualization score to see the recommendation.": "Visualization score를 고르면 권고가 나옵니다.",
  "Exam details": "검사 정보",
  "Liver disease": "간질환",
  "Observation description": "Observation 설명",
  "Reason for VIS-B or VIS-C": "VIS-B 또는 VIS-C의 이유",
  "AFP value (ng/mL)": "AFP 수치 (ng/mL)",

  // ── US surveillance: results ──
  "Negative": "Negative",
  "Subthreshold": "Subthreshold",
  "LI-RADS US Surveillance applies only to patients at high risk for HCC.": "LI-RADS US Surveillance는 HCC 고위험군에만 적용합니다.",
  "New thrombus in a portal or hepatic vein.": "Portal vein 또는 hepatic vein에 새로운 thrombus가 있습니다.",
  "Only definitely benign observations.": "Definitely benign observation만 있습니다.",
  "Area of parenchymal distortion.": "Parenchymal distortion이 있습니다.",
  "Observation ≥ 10 mm, not definitely benign.": "Definitely benign이 아닌 ≥ 10 mm observation입니다.",
  "Observation still < 10 mm on two consecutive follow-up exams, recategorized from US-2.": "연속 두 번의 추적에서 계속 < 10 mm이므로 US-2에서 되돌렸습니다.",
  "Observation < 10 mm, not definitely benign.": "Definitely benign이 아닌 < 10 mm observation입니다.",
  "Diagnostic multiphase contrast-enhanced CT or MRI, or CEUS.": "진단용 multiphase contrast-enhanced CT나 MRI, 또는 CEUS를 권합니다.",
  "Diagnostic multiphase CT or MRI because of positive AFP. CEUS is unlikely to help without a US-3 finding.":
    "AFP가 positive이므로 진단용 multiphase CT 또는 MRI를 권합니다. US-3 소견이 없으면 CEUS는 도움이 되기 어렵습니다.",
  "Repeat US within 3 months. If it is VIS-C again, consider another surveillance modality, such as abbreviated MRI or multiphase CT.":
    "3개월 이내에 US를 반복합니다. 다시 VIS-C이면 abbreviated MRI나 multiphase CT 같은 다른 surveillance modality를 고려합니다.",
  "Consider another surveillance modality now, such as abbreviated MRI or multiphase CT, because a repeat US is likely to be VIS-C again.":
    "US를 반복해도 다시 VIS-C일 가능성이 높으므로 abbreviated MRI나 multiphase CT 같은 다른 surveillance modality를 바로 고려합니다.",
  "Consider another surveillance modality, such as abbreviated MRI or multiphase CT.": "Abbreviated MRI나 multiphase CT 같은 다른 surveillance modality를 고려합니다.",
  "Repeat US within 3 months, or consider another surveillance modality, such as abbreviated MRI or multiphase CT.":
    "3개월 이내에 US를 반복하거나 abbreviated MRI나 multiphase CT 같은 다른 surveillance modality를 고려합니다.",
  "Repeat US once more in 3 to 6 months. If the observation is still < 10 mm or no longer seen, return to US every 6 months.":
    "3–6개월 뒤 US를 한 번 더 합니다. 계속 < 10 mm이거나 보이지 않으면 6개월 간격 US로 돌아갑니다.",
  "Repeat US in 3 to 6 months, up to two times. If the observation stays < 10 mm or is no longer seen, return to US every 6 months.":
    "3–6개월 간격으로 US를 최대 두 번 반복합니다. 계속 < 10 mm이거나 보이지 않으면 6개월 간격 US로 돌아갑니다.",
  "Repeat US in 6 months.": "6개월 뒤 US를 합니다.",
};

/** Korean display text, or the English string when there is none. A rationale that carries an upgrade is translated in its two sentences. */
export function koreanLiradsExtText(text: string): string {
  return KO[text] ?? text.split(/(?<=\.) (?=Upgraded)/).map((part) => KO[part] ?? part).join(" ");
}
