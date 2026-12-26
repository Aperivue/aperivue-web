/**
 * Korean text for the notes of the CAD-RADS engine, keyed by the English string. On the Korean page
 * only explanations and warnings are Korean; options, labels, headings, interpretations and
 * recommendations stay in English. koText.test.ts fails when a note is missing here.
 */
export const CADRADS_KO_NOTES: Record<string, string> = {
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
