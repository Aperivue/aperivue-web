/**
 * Korean text for the notes, checks and conflicts of the CAD-RADS engine, keyed by the English string. On the Korean page
 * only explanations and warnings are Korean; options, labels, headings, interpretations and
 * recommendations stay in English. koText.test.ts fails when a note is missing here.
 */
export const CADRADS_KO_NOTES: Record<string, string> = {
  "A segment could not be read. Further evaluation, possibly with functional imaging, is needed.":
    "판독할 수 없는 segment가 있습니다. Functional imaging을 포함한 추가 평가가 필요합니다.",
  "The management tables give no separate advice for a CTP result of I-.": "원문의 관리 표에는 CTP 결과가 I-일 때의 별도 권고가 없습니다.",
  "I- does not change the ICA recommendation of CAD-RADS 4B in the management tables.":
    "원문의 관리 표에서는 I-여도 CAD-RADS 4B의 ICA 권고가 바뀌지 않습니다.",
  "CT-FFR and CTP are intended mainly for stenosis of 50-90%. A proximal stenosis of about 40% or more can also be considered.":
    "CT-FFR과 CTP는 주로 50-90% stenosis에 사용합니다. 약 40% 이상의 proximal stenosis에서도 고려할 수 있습니다.",
  "The CT-FFR or CTP study was non-diagnostic, so no I modifier is added.": "CT-FFR 또는 CTP가 non-diagnostic이어서 I modifier를 붙이지 않았습니다.",
  "High-risk plaque supports more intensive preventive therapy, in non-obstructive disease as well.":
    "High-risk plaque가 있으면 non-obstructive disease에서도 예방적 치료를 더 적극적으로 합니다.",
  "CAD-RADS 3 with high-risk plaque calls for a more active work-up than CAD-RADS 3 alone.":
    "High-risk plaque가 있는 CAD-RADS 3은 CAD-RADS 3만 있을 때보다 적극적으로 검사합니다.",
  "The ischemia test is abnormal or indeterminate, although no stenosis of 50% or more was found. The advice follows the stenosis category and does not take this result into account.":
    "50% 이상의 stenosis는 없지만 ischemia 검사가 abnormal 또는 indeterminate입니다. 권고는 stenosis category를 따른 것이며 이 결과를 반영하지 않습니다.",
  "P4 is based on the calcium score alone, because total plaque burden could not be assessed reliably. Non-calcified plaque would not lower it.":
    "전체 plaque burden을 신뢰성 있게 평가할 수 없어 calcium score만으로 P4를 붙였습니다. Non-calcified plaque가 있어도 P가 낮아지지 않습니다.",
  "No P category is added: total plaque burden could not be assessed reliably, and the calcium score does not include non-calcified plaque.":
    "P category를 붙이지 않았습니다. 전체 plaque burden을 신뢰성 있게 평가할 수 없고, calcium score에는 non-calcified plaque가 포함되지 않습니다.",
  "Stenosis is entered without plaque. Check the plaque entry, or add modifier E if the cause is not atherosclerosis.":
    "Plaque 없이 stenosis만 입력했습니다. Plaque 입력을 확인하거나, 원인이 atherosclerosis가 아니면 modifier E를 추가하세요.",
  "Plaque burden could not be assessed reliably, so no P category is added.": "Plaque burden을 신뢰성 있게 평가할 수 없어 P category를 붙이지 않았습니다.",
  "Modifier E: CAD-RADS advice is meant for atherosclerotic disease. The non-atherosclerotic abnormality may need its own management or subspecialty referral.":
    "Modifier E: CAD-RADS 권고는 atherosclerotic disease를 대상으로 합니다. Atherosclerosis가 아닌 이상은 질환에 맞는 관리나 세부 전문과 의뢰가 필요할 수 있습니다.",
  "A fixed defect can be a prior myocardial infarct. If it is, state the infarct in the impression.":
    "Fixed defect는 이전 myocardial infarct일 수 있습니다. 그렇다면 impression에 infarct를 적으세요.",
  "The management tables give no separate advice for this ischemia result. The advice shown follows the stenosis category.":
    "원문의 관리 표에는 이 ischemia 결과에 대한 별도 권고가 없습니다. 표시된 권고는 stenosis category를 따른 것입니다.",
  "No plaque is selected, but the calcium score or SIS is above 0.": "No plaque를 골랐지만 calcium score나 SIS가 0보다 큽니다.",
  "SIS is 0, but plaque is entered by another method.": "SIS는 0인데 다른 방법으로는 plaque가 입력되어 있습니다.",
  "Plaque is marked as not assessable, but an SIS is entered.": "Plaque를 평가할 수 없다고 골랐지만 SIS가 입력되어 있습니다.",
  "High-risk plaque features are selected, but no plaque is entered.": "High-risk plaque feature를 골랐지만 plaque가 없는 것으로 입력되어 있습니다.",
  "The ischemia test is marked as matching a stenosis, but the stenosis is 0%.":
    "Ischemia 검사가 stenosis와 일치한다고 되어 있지만 stenosis는 0%입니다.",
};
