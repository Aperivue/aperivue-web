/**
 * Korean display text for the CAD-RADS engine and its option lists, keyed by the English string.
 * Same rule as src/lib/rads/koText.ts: Korean sentences, medical terms in English. The report stays
 * in English. koText.test.ts fails when the engine can return a string that is missing here.
 */
export const CADRADS_KO: Record<string, string> = {
  // Options
  "No visible stenosis": "Stenosis 없음",
  "Cannot be graded": "평가 불가",
  "No plaque": "Plaque 없음",
  "Mild amount in 1–2 vessels": "1–2 vessel에 mild",
  "Moderate amount in 1–2 vessels, or mild in 3": "1–2 vessel에 moderate, 또는 3 vessel에 mild",
  "Moderate amount in 3 vessels, or severe in 1": "3 vessel에 moderate, 또는 1 vessel에 severe",
  "Severe amount in 2–3 vessels": "2–3 vessel에 severe",
  "Cannot be assessed": "평가 불가",
  "Punctate calcium within a plaque": "Plaque 안의 점상 calcium",
  "Low-attenuation center with a denser rim": "중심부는 low attenuation, 가장자리는 더 높은 attenuation",
  "Not performed": "시행 안 함",
  "No perfusion defect": "Perfusion defect 없음",
  "Fixed defect only": "Fixed defect만 있음",
  "Same extent at stress and rest": "Stress와 rest에서 범위가 같음",
  "Defect larger at stress than at rest": "Rest보다 stress에서 defect가 큼",
  "Borderline or inconclusive": "Borderline 또는 판단이 어려움",
  "Matches a stenosis": "Stenosis와 일치",
  "No matching stenosis, false positive": "일치하는 stenosis 없음, false positive로 판단",
  "No matching stenosis, indeterminate": "일치하는 stenosis 없음, indeterminate",

  // Interpretation
  "No CAD": "CAD 없음",
  "Obstructive CAD not excluded": "Obstructive CAD를 배제할 수 없음",
  "ACS highly unlikely": "ACS 가능성 매우 낮음",
  "ACS unlikely": "ACS 가능성 낮음",
  "ACS less likely": "ACS 가능성이 비교적 낮음",
  "ACS possible": "ACS 가능성 있음",
  "ACS likely": "ACS 가능성 높음",
  "ACS very likely": "ACS 가능성 매우 높음",
  "ACS not excluded": "ACS를 배제할 수 없음",

  // Management
  "No further cardiac testing.": "추가 심장 검사는 필요하지 않습니다.",
  "Reassure the patient.": "환자를 안심시킵니다.",
  "Look for causes of the symptoms other than atherosclerosis.": "Atherosclerosis가 아닌 증상의 원인을 찾아봅니다.",
  "Preventive drug therapy depends on the plaque category, and no P category is assigned here.":
    "예방적 약물 치료는 P category에 따라 정하는데, 이 검사에는 P category가 없습니다.",
  "Risk factor modification and preventive drug therapy can be considered.": "위험 인자 조절과 예방적 약물 치료를 고려할 수 있습니다.",
  "Risk factor modification and preventive drug therapy.": "위험 인자 조절과 예방적 약물 치료를 합니다.",
  "Intensive risk factor modification and preventive drug therapy.": "위험 인자 조절과 예방적 약물 치료를 적극적으로 합니다.",
  "Consider other treatment, including anti-anginal drugs, as guidelines direct.":
    "진료 지침에 따라 anti-anginal drug를 포함한 다른 치료를 고려합니다.",
  "Consider other treatment, including anti-anginal drugs and revascularization, as guidelines direct.":
    "진료 지침에 따라 anti-anginal drug와 revascularization을 포함한 다른 치료를 고려합니다.",
  "ICA is recommended.": "ICA를 권고합니다.",
  "Consider ICA.": "ICA를 고려합니다.",
  "Consider ICA, especially if frequent symptoms persist on guideline-directed medical therapy.":
    "ICA를 고려합니다. 지침에 따른 약물 치료에도 증상이 자주 계속되면 더욱 그렇습니다.",
  "Consider ICA or functional testing (CT-FFR, CTP, stress test or invasive FFR).":
    "ICA 또는 functional test(CT-FFR, CTP, stress test, invasive FFR)를 고려합니다.",
  "Consider functional testing (CT-FFR, CTP, stress test or invasive FFR).":
    "Functional test(CT-FFR, CTP, stress test, invasive FFR)를 고려합니다.",
  "ICA is favored by stenosis > 90%, high-risk plaque or I+ in a candidate for revascularization.":
    "Revascularization 대상 환자에서 stenosis > 90%, high-risk plaque 또는 I+가 있으면 ICA 쪽을 우선합니다.",
  "CT-FFR shows no lesion-specific ischemia: defer ICA and optimize medical therapy.":
    "CT-FFR에서 lesion-specific ischemia가 없으므로 ICA를 미루고 약물 치료를 최적화합니다.",
  "Borderline CT-FFR: decide on ICA by symptoms, lesion location and the trans-lesional gradient (> 0.12 is significant).":
    "CT-FFR이 borderline입니다. 증상, 병변 위치, trans-lesional gradient(> 0.12이면 유의)를 보고 ICA 여부를 정합니다.",
  "Consider ICA, functional testing and/or viability assessment.": "ICA, functional test, viability 평가를 고려합니다.",
  "Additional or alternative evaluation may be needed.": "추가 검사나 다른 검사가 필요할 수 있습니다.",
  "No further evaluation for ACS.": "ACS에 대한 추가 평가는 필요하지 않습니다.",
  "If troponin is positive, look for other causes of troponin elevation.": "Troponin이 양성이면 troponin이 오른 다른 원인을 찾아봅니다.",
  "Refer for outpatient follow-up: risk factor modification and preventive drug therapy.":
    "외래로 의뢰하여 위험 인자 조절과 예방적 약물 치료를 합니다.",
  "Refer for outpatient follow-up: intensive risk factor modification and preventive drug therapy.":
    "외래로 의뢰하여 위험 인자 조절과 예방적 약물 치료를 적극적으로 합니다.",
  "Consider admission with cardiology consultation if ACS is strongly suspected clinically or troponin is positive.":
    "임상적으로 ACS가 강하게 의심되거나 troponin이 양성이면 입원과 심장내과 협진을 고려합니다.",
  "High-risk plaque is present: consider admission with cardiology consultation.":
    "High-risk plaque가 있으므로 입원과 심장내과 협진을 고려합니다.",
  "Consider admission with cardiology consultation.": "입원과 심장내과 협진을 고려합니다.",
  "Preventive management, including intensive drug therapy.": "적극적인 약물 치료를 포함한 예방적 관리를 합니다.",
  "Admit with cardiology consultation.": "입원시키고 심장내과에 협진을 의뢰합니다.",
  "Expedited ICA and revascularization if acute occlusion is suspected, unless the occlusion is known to be chronic.":
    "Acute occlusion이 의심되면 신속히 ICA와 revascularization을 합니다. Chronic occlusion으로 확인된 경우는 제외합니다.",
  "Additional or alternative evaluation for ACS is needed.": "ACS에 대한 추가 검사나 다른 검사가 필요합니다.",

  // Notes
  "A segment could not be read. Further evaluation, possibly with functional imaging, is needed.":
    "판독할 수 없는 segment가 있습니다. Functional imaging을 포함한 추가 평가가 필요합니다.",
  "CTP shows no ischemia. The management table gives no separate advice for this result.":
    "CTP에서 ischemia가 없습니다. 원문의 관리 표에는 이 결과에 대한 별도 권고가 없습니다.",
  "I- does not change the ICA recommendation of CAD-RADS 4B in the management tables.":
    "원문의 관리 표에서는 I-여도 CAD-RADS 4B의 ICA 권고가 바뀌지 않습니다.",
  "CT-FFR and CTP are intended mainly for stenosis of 50-90%. A proximal stenosis of about 40% or more can also be considered.":
    "CT-FFR과 CTP는 주로 50-90% stenosis에 사용합니다. 약 40% 이상의 proximal stenosis에서도 고려할 수 있습니다.",
  "The CT-FFR or CTP study was non-diagnostic, so no I modifier is added.": "CT-FFR 또는 CTP가 non-diagnostic이어서 I modifier를 붙이지 않았습니다.",
  "High-risk plaque supports more intensive preventive therapy, in non-obstructive disease as well.":
    "High-risk plaque가 있으면 non-obstructive disease에서도 예방적 치료를 더 적극적으로 합니다.",
  "CAD-RADS 3 with high-risk plaque calls for a more active work-up than CAD-RADS 3 alone.":
    "High-risk plaque가 있는 CAD-RADS 3은 CAD-RADS 3만 있을 때보다 적극적으로 검사합니다.",
  "In acute chest pain, admission or observation can be considered because of high-risk plaque.":
    "Acute chest pain에서는 high-risk plaque를 근거로 입원이나 관찰을 고려할 수 있습니다.",
  "Stenosis is entered without plaque. Check the plaque entry, or add modifier E if the cause is not atherosclerosis.":
    "Plaque 없이 stenosis만 입력했습니다. Plaque 입력을 확인하거나, 원인이 atherosclerosis가 아니면 modifier E를 추가하세요.",
  "Plaque burden could not be assessed reliably, so no P category is added.": "Plaque burden을 신뢰성 있게 평가할 수 없어 P category를 붙이지 않았습니다.",
  "Modifier E: narrowing that is not atherosclerotic may need disease-specific management or subspecialty referral.":
    "Modifier E: atherosclerosis가 아닌 협착은 질환별 관리나 세부 전문과 의뢰가 필요할 수 있습니다.",
};

/** Option terms and interpretations that stay in English on the Korean page. */
export const CADRADS_KO_ENGLISH: readonly string[] = [
  "Stable chest pain", "Acute chest pain", "0%", "1–24%", "25–49%", "50–69%", "70–99%", "100%",
  "Minimal", "Mild", "Moderate", "Severe", "Occluded", "Non-diagnostic study",
  "P1 mild", "P2 moderate", "P3 severe", "P4 extensive",
  "Positive remodeling", "Remodeling index > 1.1", "Low-attenuation plaque", "< 30 HU", "Spotty calcification", "Napkin-ring sign",
  "CT-FFR", "Stress CTP", "Non-diagnostic", "Reversible defect", "Peri-infarct ischemia",
  "Minimal non-obstructive CAD", "Mild non-obstructive CAD", "Moderate stenosis", "Severe stenosis", "Coronary occlusion",
];
