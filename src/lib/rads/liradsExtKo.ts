/**
 * Korean display text for the LI-RADS treatment response and US surveillance calculators, keyed by the
 * English string. Only help, reasons and warnings are here: options, labels, buttons, categories and
 * recommendations stay in English on the Korean pages, as does the generated report.
 * liradsExtKo.test.ts checks both sides of that rule.
 */
const KO: Record<string, string> = {
  // ── Treatment response: options ──
  "Includes a lesion that disappeared, a smooth perilesional rim, or perfusional change only.":
    "병변이 사라졌거나, smooth perilesional rim 또는 perfusional change만 있는 경우를 포함합니다.",
  "Unsure whether it is there, or whether its shape is masslike.": "있는지, 또는 모양이 masslike인지 판단이 서지 않는 경우입니다.",
  "Space-occupying enhancement of any degree in any phase: nodular, irregular peripheral, or thick rim.":
    "공간을 차지하는 enhancement로, 정도와 phase는 관계없습니다. Nodular, irregular peripheral, thick rim이 해당합니다.",
  "Artifact, missing phase, failed injection, or gross arterial mistiming. Not for unusual imaging features alone.":
    "Artifact, 빠진 phase, 조영제 주입 실패, arterial phase 시점이 크게 어긋난 경우입니다. 영상 소견이 특이하다는 이유만으로는 고르지 않습니다.",
  "On the first scan after treatment, compare with the pretreatment scan. If there is none or the change is unclear, choose unsure.": "치료 후 첫 검사라면 치료 전 영상과 비교합니다. 치료 전 영상이 없거나 변화가 불분명하면 Unsure를 고릅니다.",
  "Longest dimension, without the nonenhancing areas.": "조영되지 않는 부위를 빼고 가장 긴 길이를 잽니다.",
  "In the area of the uncertain enhancement.": "Enhancement가 불확실한 부위에서 평가합니다.",
  "In the area of the stable or decreased enhancement.": "변화가 없거나 감소한 enhancement 부위에서 평가합니다.",
  "Optional, at the reader's discretion.": "선택 사항이며 판독의가 정합니다.",
  "Ancillary features allow an optional upgrade to LR-TR Viable.": "Ancillary feature가 있어 LR-TR Viable로 올릴 수 있습니다 (선택 사항).",
  "Sizes are in mm. Please check the value.": "단위는 mm입니다. 값을 확인하세요.",

  "Choose CT or MRI. On MRI, ancillary features can be entered.": "CT 또는 MRI를 고르세요. MRI이면 ancillary feature를 입력할 수 있습니다.",

  // ── Treatment response: results ──
  "The algorithms apply only to patients at high risk for HCC: cirrhosis, chronic hepatitis B, or current or prior HCC.":
    "HCC 고위험군에만 적용합니다. Cirrhosis, chronic hepatitis B, 현재 또는 과거의 HCC가 있는 환자입니다.",
  "Treatment response needs a multiphase contrast-enhanced CT or MRI.": "Treatment response 평가에는 multiphase contrast-enhanced CT 또는 MRI가 필요합니다.",
  "Use the CT/MRI diagnostic algorithm for this observation.": "이 병변에는 CT/MRI diagnostic algorithm을 적용하세요.",
  "The algorithms cover locoregional treatment and the surgical margin, not systemic therapy alone.":
    "이 algorithm은 locoregional treatment와 surgical margin을 다루며, systemic therapy만 받은 경우는 포함하지 않습니다.",
  "Combined with systemic therapy: apply the treatment response algorithm with caution.": "Systemic therapy를 병행한 환자이므로 algorithm을 주의해서 적용합니다.",
  "Masslike enhancement cannot be assessed because of image degradation or omission.": "영상 저하나 누락으로 masslike enhancement를 평가할 수 없습니다.",
  "No masslike enhancement.": "Masslike enhancement가 없습니다.",
  "Uncertain masslike enhancement after nonradiation-based treatment or resection.":
    "Nonradiation-based treatment 또는 절제 후 masslike enhancement가 불확실합니다.",
  "Masslike enhancement after nonradiation-based treatment or resection.": "Nonradiation-based treatment 또는 절제 후 masslike enhancement가 있습니다.",
  "Uncertain masslike enhancement after radiation-based treatment (tiebreaking rule).":
    "Radiation-based treatment 후 masslike enhancement가 불확실합니다 (tiebreaking rule).",
  "New masslike enhancement after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement가 새로 생겼습니다.",
  "Masslike enhancement that increased in size after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement의 크기가 증가했습니다.",
  "Masslike enhancement that is stable in size after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement의 크기에 변화가 없습니다.",
  "Masslike enhancement that decreased in size after radiation-based treatment.": "Radiation-based treatment 후 masslike enhancement의 크기가 감소했습니다.",
  "Masslike enhancement with uncertain change after radiation-based treatment (tiebreaking rule).":
    "Radiation-based treatment 후 masslike enhancement의 변화가 불확실합니다 (tiebreaking rule).",
  "Upgraded from LR-TR Equivocal to LR-TR Viable by ancillary features (optional).":
    "Ancillary feature로 LR-TR Equivocal에서 LR-TR Viable로 올렸습니다 (선택 사항).",
  "Upgraded from LR-TR Nonprogressing to LR-TR Viable by ancillary features (optional).":
    "Ancillary feature로 LR-TR Nonprogressing에서 LR-TR Viable로 올렸습니다 (선택 사항).",

  // ── US surveillance: options ──
  "No observation.": "Observation이 없습니다.",
  "Simple cyst, focal fat sparing at the gallbladder fossa, or a hemangioma confirmed before.":
    "Simple cyst, gallbladder fossa의 focal fat sparing, 이전에 확인된 hemangioma입니다.",
  "Solid nodule of any echogenicity. If unsure, choose this. If there are several, enter the largest one; if all are < 10 mm, enter the newest one.":
    "Echogenicity와 관계없이 solid nodule입니다. 판단이 서지 않으면 이 항목을 고릅니다. 여러 개면 가장 큰 것을, 모두 < 10 mm이면 가장 최근에 생긴 것을 입력합니다.",
  "Area ≥ 10 mm that is ill-defined and heterogeneous, casts refractive edge shadows, or loses normal architecture.":
    "≥ 10 mm 영역이 ill-defined, heterogeneous하거나, refractive edge shadow가 있거나, 정상 구조가 소실된 경우입니다.",
  "No or minimal limitation. Nearly the whole liver is seen.": "제한이 없거나 minimal입니다. 간이 거의 다 보입니다.",
  "Moderate limitation. Observations < 10 mm may be hidden.": "Moderate limitation입니다. < 10 mm 병변이 가려질 수 있습니다.",
  "Severe limitation, such as > 50% of a lobe or of the diaphragm not seen. Sensitivity is clearly lower.":
    "Severe limitation입니다. 한 lobe나 diaphragm의 > 50%가 보이지 않는 경우 등이며, sensitivity가 뚜렷이 낮습니다.",
  "MASH or alcohol-related cirrhosis, Child-Pugh B or C, or BMI ≥ 35 kg/m².": "MASH 또는 알코올성 cirrhosis, Child-Pugh B나 C, BMI ≥ 35 kg/m²입니다.",
  "Positive: ≥ 20 ng/mL, at least doubled, or rising on two consecutive tests.": "Positive: ≥ 20 ng/mL, 두 배 이상 증가, 또는 연속 두 번 검사에서 상승.",
  "Not read as a value in ng/mL. Enter one number.": "ng/mL 값으로 읽지 못했습니다. 숫자 하나를 입력하세요.",
  "A value of 20 ng/mL or more counts as positive.": "20 ng/mL 이상은 positive로 처리합니다.",
  "Largest diameter. Below 10 mm, distortion does not meet its definition.": "최대 직경입니다. 10 mm보다 작으면 distortion의 정의에 맞지 않습니다.",
  "Choose the visualization score to see the recommendation.": "Visualization score를 고르면 권고가 나옵니다.",

  // ── US surveillance: results ──
  "LI-RADS US Surveillance applies only to patients at high risk for HCC.": "LI-RADS US Surveillance는 HCC 고위험군에만 적용합니다.",
  "New thrombus in a portal or hepatic vein.": "Portal vein 또는 hepatic vein에 새로운 thrombus가 있습니다.",
  "Only definitely benign observations.": "Definitely benign observation만 있습니다.",
  "Area of parenchymal distortion.": "Parenchymal distortion이 있습니다.",
  "Observation ≥ 10 mm, not definitely benign.": "Definitely benign이 아닌 ≥ 10 mm observation입니다.",
  "Observation still < 10 mm on two consecutive follow-up exams, recategorized from US-2.": "연속 두 번의 추적에서 계속 < 10 mm이므로 US-2에서 되돌렸습니다.",
  "Observation < 10 mm, not definitely benign.": "Definitely benign이 아닌 < 10 mm observation입니다.",
};

/** Korean display text, or the English string when there is none. A rationale that carries an upgrade is translated in its two sentences. */
export function koreanLiradsExtText(text: string): string {
  return KO[text] ?? text.split(/(?<=\.) (?=Upgraded)/).map((part) => KO[part] ?? part).join(" ");
}
