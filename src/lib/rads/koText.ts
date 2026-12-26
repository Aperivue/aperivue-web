/**
 * Korean display text for the RADS calculators, keyed by the English string. Instructions, rationales
 * and advice are Korean sentences with the medical terms left in English; a term on its own stays in
 * English and is listed in koTextEnglish.ts. Display only: the scoring engines and the generated
 * report stay in English. koText.test.ts fails when a string on these screens is in neither list.
 */
export const RADS_KO_TEXT: Record<string, string> = {
  // ── Shared form text ──
  "Clinical Information": "임상 정보",
  "Indication": "검사 목적",
  "Select indication...": "검사 목적 선택",
  "Custom indication": "검사 목적 직접 입력",
  "Specify indication...": "검사 목적을 입력하세요",
  "Comparison": "비교 검사",
  "Nodule Assessment": "결절 평가",
  "Nodules": "결절",
  "+ Add Nodule": "+ 결절 추가",
  "Remove nodule": "결절 삭제:",
  "Label": "이름",
  "Location": "위치",
  "Not specified": "지정 안 함",
  "Other": "기타",
  "Other / Incidental Findings": "기타 / 우연 소견",
  "Other findings": "기타 소견",
  "Manually edited": "직접 수정함",
  "Auto-generated from findings": "입력한 소견으로 자동 작성",
  "Reset to auto": "자동 작성으로 되돌리기",
  "Report Preview": "판독문 미리보기",
  "Copied!": "복사했습니다",
  "Copy Full Report": "전체 판독문 복사",
  "Follow-up:": "추적:",

  // ── TI-RADS: clinical information and gland ──
  "Palpable thyroid nodule": "만져지는 갑상선 결절",
  "Abnormal thyroid function (TSH)": "갑상선 기능 이상 (TSH)",
  "Follow-up of known thyroid nodule(s)": "알려진 갑상선 결절의 추적",
  "Screening": "검진",
  "Post-thyroidectomy surveillance": "갑상선 절제술 후 추적",
  "History of thyroid cancer": "갑상선암 병력",
  "Neck enlargement / goiter": "경부 종대 / goiter",
  "Radiation exposure history": "방사선 노출 병력",
  "e.g. Prior thyroid US dated 2024-01-15": "예: Prior thyroid US dated 2024-01-15",
  "length (cm)": "길이 (cm)",
  "width (cm)": "폭 (cm)",
  "height (cm)": "높이 (cm)",
  "Length (cm)": "길이 (cm)",
  "Width (cm)": "폭 (cm)",
  "Height (cm)": "높이 (cm)",
  "e.g. 0.3": "예: 0.3",
  "None": "없음",
  "Additional gland findings": "그 밖의 갑상선 소견",
  "e.g. Diffuse gland enlargement, fibrous septae...": "예: Diffuse gland enlargement, fibrous septae...",

  // ── TI-RADS: nodule location and size ──
  "Size (cm)": "크기 (cm)",
  "max diameter:": "최대 직경:",

  // ── ACR TI-RADS ──
  "If calcification hides the composition, choose solid.": "Calcification 때문에 composition을 알 수 없으면 solid를 고릅니다.",
  "Relative to thyroid parenchyma. For a mixed nodule, rate the solid part. If calcification hides it, choose isoechoic.":
    "Thyroid parenchyma와 비교합니다. Mixed nodule은 solid 부분을 평가합니다. Calcification 때문에 알 수 없으면 isoechoic을 고릅니다.",
  "Assessed on transverse image": "Transverse image에서 평가합니다",
  "If the margin cannot be determined, choose ill-defined.": "Margin을 판단할 수 없으면 ill-defined를 고릅니다.",
  "Select all that apply. Points are added.": "해당하는 것을 모두 고릅니다. 점수를 더합니다.",
  "pt": "점",
  " points": "점",
  "Select a finding in every category to see results.": "모든 항목에서 소견을 고르면 결과가 나옵니다.",

  // ── K-TIRADS ──
  "No obvious cystic component": "뚜렷한 cystic component 없음",
  "Microcystic changes > 50% of solid component": "Microcystic change가 solid component의 > 50%",
  "Complete posterior acoustic shadowing, no soft tissue": "완전한 posterior acoustic shadowing, soft tissue가 보이지 않음",
  "Relative to thyroid parenchyma and anterior neck muscles": "Thyroid parenchyma 및 anterior neck muscle과 비교합니다",
  "Relative to anterior neck muscles": "Anterior neck muscle 기준",
  "Hypoechoic to thyroid, hyperechoic to muscles": "Thyroid parenchyma보다 어둡고 근육보다 밝음",
  "Same as thyroid parenchyma": "Thyroid parenchyma와 같음",
  "Brighter than thyroid parenchyma": "Thyroid parenchyma보다 밝음",
  "The 3 features per 2021 K-TIRADS algorithm": "2021 K-TIRADS 알고리즘의 소견 3가지",
  "≤ 1 mm hyperechoic foci within solid component": "Solid component 안의 ≤ 1 mm hyperechoic foci",
  "Select composition to see results.": "Composition을 고르면 결과가 나옵니다.",
  "Select echogenicity to see results.": "Echogenicity를 고르면 결과가 나옵니다.",

  "Intracystic echogenic foci with comet-tail artifact": "Intracystic echogenic foci에 comet-tail artifact가 보임",

  // ── EU-TIRADS ──
  "Anechoic, no solid component": "Anechoic, solid component 없음",
  "No hypoechoic tissue": "Hypoechoic tissue 없음",
  "Hypoechoic relative to thyroid; any hypoechoic tissue counts": "Thyroid parenchyma보다 어두움. Hypoechoic tissue가 조금이라도 있으면 해당",
  "Hypoechoic relative to muscles; EU-TIRADS 5 on its own": "근육보다 어두움. 이 소견만으로 EU-TIRADS 5",
  "If present, upgrades to EU-TIRADS 5": "있으면 EU-TIRADS 5가 됩니다",
  "Any: non-oval shape (including taller-than-wide), irregular margins, or microcalcifications":
    "하나라도 해당: non-oval shape (taller-than-wide 포함), irregular margin, microcalcification",

  // ── TI-RADS results ──
  "Risk": "악성 위험도",
  "No FNA": "FNA 불필요",
  "No follow-up needed.": "추적 불필요.",
  "FNA if ≥ 2.5 cm": "≥ 2.5 cm이면 FNA",
  "FNA if ≥ 1.5 cm": "≥ 1.5 cm이면 FNA",
  "FNA if ≥ 1.0 cm": "≥ 1.0 cm이면 FNA",
  "Follow-up if ≥ 1.5 cm.": "≥ 1.5 cm이면 추적.",
  "Follow-up if ≥ 1.0 cm.": "≥ 1.0 cm이면 추적.",
  "Follow-up if ≥ 0.5 cm.": "≥ 0.5 cm이면 추적.",
  "FNA recommended": "FNA 권고",
  "FNA not indicated": "FNA 적응증 아님",
  "FNA not indicated at this size": "이 크기에서는 FNA 적응증 아님",
  "Follow-up US recommended.": "추적 초음파 권고.",
  "No follow-up needed at this size.": "이 크기에서는 추적 불필요.",
  "Iso-/hyperechoic spongiform nodule": "Iso-/hyperechoic spongiform 결절",
  "Solid hypoechoic with suspicious US feature(s)": "Suspicious US feature가 있는 solid hypoechoic 결절",
  "Solid hypoechoic without suspicious features": "Suspicious US feature가 없는 solid hypoechoic 결절",
  "Partially cystic or iso-/hyperechoic with suspicious US feature(s)": "Suspicious US feature가 있는 partially cystic 또는 iso-/hyperechoic 결절",
  "Partially cystic or iso-/hyperechoic without suspicious features": "Suspicious US feature가 없는 partially cystic 또는 iso-/hyperechoic 결절",
  "Hypoechoic spongiform with suspicious feature(s)": "Suspicious US feature가 있는 hypoechoic spongiform 결절",
  "Hypoechoic spongiform without suspicious features": "Suspicious US feature가 없는 hypoechoic spongiform 결절",
  "Biopsy not routinely indicated": "생검은 통상 권장되지 않음",
  "US follow-up at 2–5 years depending on size.": "크기에 따라 2–5년 후 초음파 추적.",
  "US follow-up may be performed at 2–5 years.": "2–5년 후 초음파 추적을 할 수 있음.",
  "FNA if > 2.0 cm": "> 2.0 cm이면 FNA",
  "FNA if > 1.0–1.5 cm": "> 1.0–1.5 cm이면 FNA",
  "FNA if > 1.0 cm": "> 1.0 cm이면 FNA",
  "FNA if > 1.5 cm": "> 1.5 cm이면 FNA",
  "US at 1, 3, and 5 years.": "1, 3, 5년에 초음파.",
  "US follow-up at 1, 3, and 5 years.": "1, 3, 5년에 초음파 추적.",
  "US every 6 months for 1–2 years, then yearly.": "1–2년간 6개월마다 초음파, 이후 매년.",
  "FNA may be considered (1.0–1.5 cm range)": "FNA를 고려할 수 있음 (1.0–1.5 cm 구간)",
  "Consider clinical risk factors, location, and patient preference.": "임상 위험 인자, 위치, 환자 선호를 고려.",
  "FNA recommended with high-risk features (attached to the trachea, or posteromedial along the recurrent laryngeal nerve); otherwise may be considered in adults":
    "고위험 소견(trachea에 붙어 있거나, recurrent laryngeal nerve 경로인 posteromedial에 위치)이 있으면 FNA 권고. 없으면 성인에서 고려할 수 있음",
  "If FNA is not done, US every 6 months for 1–2 years, then yearly.": "FNA를 하지 않으면 1–2년간 6개월마다 초음파, 이후 매년.",
  "FNA not routinely indicated": "통상 FNA 적응증 아님",
  "US follow-up every 6 months for 1–2 years.": "1–2년간 6개월마다 초음파 추적.",
  "FNA not indicated, except for treatment or relief of compression": "치료 목적이나 압박 증상 완화가 아니면 FNA 적응증 아님",
  "If ≤ 1.0 cm: Active surveillance if there is no abnormal lymph node and the patient accepts regular US; FNA is the alternative.":
    "≤ 1.0 cm: 비정상 림프절이 없고 환자가 정기 초음파에 동의하면 active surveillance. 다른 선택지는 FNA.",
  "Active surveillance or FNA": "Active surveillance 또는 FNA",
  "Active surveillance if there is no abnormal lymph node and the patient accepts regular US; FNA is the alternative.":
    "비정상 림프절이 없고 환자가 정기 초음파에 동의하면 active surveillance. 다른 선택지는 FNA.",
  "FNA not usually indicated at this size": "이 크기에서는 보통 FNA 적응증 아님",

  // ── TI-RADS: lymph nodes ──
  "Remove": "삭제",
  "Features": "소견",
  "Additional description...": "추가 설명",
  "Abnormal node additional description": "Abnormal node 추가 설명",
  "+ Add Abnormal Node": "+ Abnormal node 추가",
  "Additional LN description": "LN 추가 설명",
  "e.g. Bilateral benign-appearing reactive LNs in levels II-III...": "예: Bilateral benign-appearing reactive LNs in levels II-III...",
  "e.g. Parathyroid adenoma, submandibular gland calculus, vascular variants...":
    "예: Parathyroid adenoma, submandibular gland calculus, vascular variants...",

  // ── Lung-RADS: clinical information and pre-assessment ──
  "Lung cancer screening (LDCT)": "폐암 검진 (LDCT)",
  "Follow-up of known pulmonary nodule(s)": "알려진 폐결절의 추적",
  "Incidentally detected pulmonary nodule": "우연히 발견된 폐결절",
  "History of lung cancer": "폐암 병력",
  "High-risk exposure (asbestos, radon, etc.)": "고위험 노출 (석면, 라돈 등)",
  "Smoking status": "흡연 상태",
  "Current smoker": "현재 흡연",
  "Former smoker": "과거 흡연",
  "Never smoker": "비흡연",
  "e.g. 30": "예: 30",
  "e.g. Prior LDCT dated 2025-04-01": "예: Prior LDCT dated 2025-04-01",
  "Pre-assessment": "사전 평가",
  "Select if the study is incomplete (Cat 0) or if there are no nodules / only benign findings (Cat 1). Otherwise, leave as \"None\" to proceed to nodule assessment.":
    "카테고리 0에 해당하는 상황이거나, 결절이 없거나 benign 소견뿐이면(카테고리 1) 고릅니다. 그 밖에는 \"없음\"으로 두고 결절 평가로 넘어갑니다.",
  "None (proceed to nodule assessment)": "없음 (결절 평가로 진행)",
  "Prior CT being located for comparison": "비교할 이전 CT를 아직 확보하지 못함",
  "Lung(s) not fully imaged": "폐가 완전히 촬영되지 않음",
  "Segmental or lobar consolidation, or solid nodule ≥ 8 mm highly suspicious for infection or inflammation":
    "Segmental 또는 lobar consolidation, 또는 감염·염증이 강하게 의심되는 ≥ 8 mm solid nodule",
  "No pulmonary nodules": "폐결절 없음",

  // ── Lung-RADS: nodule ──
  "Completely solid attenuation": "전체가 solid attenuation",
  "Both ground-glass and solid components": "Ground-glass와 solid component가 모두 있음",
  "Scan Context": "이전 검사와의 비교",
  "Is this nodule seen on a baseline scan, a new finding, stable, or growing?": "첫 검사에서 보인 결절인지, 새로 생겼는지, 변화가 없는지, 자라는지 고릅니다.",
  "First LDCT scan, no prior comparison": "첫 LDCT, 비교할 이전 검사 없음",
  "Not seen on prior LDCT": "이전 LDCT에서 보이지 않음",
  "First seen on the 1–3 month LDCT that follows a category 0 exam": "카테고리 0 검사 후 1–3개월 LDCT에서 처음 보임",
  "Stable or decreased in size at follow-up LDCT": "추적 LDCT에서 크기가 같거나 감소",
  "Growth over multiple screening exams, never 2 mm or more within 12 months": "여러 검진에 걸쳐 자라지만 12개월 안에 2 mm 이상 증가한 적은 없음",
  "Mean diameter increased by 2 mm or more within 12 months": "12개월 안에 평균 직경이 2 mm 이상 증가",
  "Previous Lung-RADS category": "이전 Lung-RADS 카테고리",
  "Select previous category...": "이전 카테고리 선택",
  "Category 2": "카테고리 2",
  "Category 3, stable or decreased at 6-month CT": "카테고리 3, 6개월 CT에서 변화 없거나 감소",
  "Category 4A, stable or decreased at 3-month CT": "카테고리 4A, 3개월 CT에서 변화 없거나 감소",
  "Category 4B, stable or decreased at 3-month CT, no diagnostic evaluation": "카테고리 4B, 3개월 CT에서 변화 없거나 감소, 진단적 평가 안 함",
  "Category 2 to 4X, proven benign after workup": "카테고리 2–4X, 정밀 검사에서 benign으로 확인",
  "A stable or decreased nodule steps down from its previous category.": "변화가 없거나 감소한 결절은 이전 카테고리에서 단계적으로 내려갑니다.",
  "Mean of the long and short axes, in whole millimetres. Decimals are rounded.": "장축과 단축의 평균이며 정수 mm로 적습니다. 소수는 반올림합니다.",
  "Total mean diameter (mm)": "전체 평균 직경 (mm)",
  "e.g. 12": "예: 12",
  "Prior size (mm)": "이전 크기 (mm)",
  "e.g. 8": "예: 8",
  "Solid component mean diameter (mm)": "Solid component 평균 직경 (mm)",
  "e.g. 5": "예: 5",
  "Any of these features turns a category 3 or 4 nodule into category 4X.": "하나라도 있으면 카테고리 3 또는 4 결절이 4X가 됩니다.",
  "New or increasing pleural effusion": "새로 생기거나 증가하는 pleural effusion",
  "e.g. overt metastatic disease, or a GGN that doubles in size within 1 year": "예: 명백한 metastasis, 1년 안에 크기가 두 배가 된 GGN",
  "Select nodule type to begin.": "Nodule type을 먼저 고르세요.",
  "Enter nodule size to see results.": "결절 크기를 입력하면 결과가 나옵니다.",
  "Enter the solid component size to see results.": "Solid component 크기를 입력하면 결과가 나옵니다.",
  "The solid component cannot be larger than the whole nodule.": "Solid component는 결절 전체보다 클 수 없습니다.",
  "Lung-RADS v2026 gives no category for a slow-growing part-solid nodule with a solid component under 4 mm.":
    "Solid component가 4 mm 미만인 slow-growing part-solid nodule에는 Lung-RADS v2026 카테고리가 없습니다.",
  "Select the previous Lung-RADS category to see results.": "이전 Lung-RADS 카테고리를 고르면 결과가 나옵니다.",

  // ── Lung-RADS: other findings ──
  "No mediastinal / hilar lymphadenopathy": "Mediastinal / hilar lymphadenopathy 없음",
  "Lymph node description": "Lymph node 설명",
  "e.g. Station 7 subcarinal node, 14 mm short axis...": "예: Station 7 subcarinal node, 14 mm short axis...",
  "Other mediastinal findings": "그 밖의 mediastinum 소견",
  "e.g. Coronary calcifications, pericardial effusion, thyroid abnormality...":
    "예: Coronary calcifications, pericardial effusion, thyroid abnormality...",
  "e.g. Emphysema, interstitial lung disease, pleural abnormality, bone lesion, coronary calcification...":
    "예: Emphysema, interstitial lung disease, pleural abnormality, bone lesion, coronary calcification...",
  "Clinically significant or potentially significant finding unrelated to lung cancer": "폐암과 무관하지만 임상적으로 유의하거나 유의할 수 있는 소견",
  "Appears when every nodule has a category.": "모든 결절의 카테고리가 정해지면 나옵니다.",
  "Complete the nodule assessment, or select a category 0 or 1 finding, to generate the report.": "결절 평가를 마치거나 카테고리 0 또는 1 소견을 고르면 판독문이 만들어집니다.",

  // ── Lung-RADS results ──
  "Recommendation:": "권고:",
  "Comparison to prior chest CT.": "이전 흉부 CT와 비교.",
  "Temporary until the prior CT is available.": "이전 CT를 확보할 때까지의 임시 분류.",
  "Additional lung cancer screening CT imaging needed.": "추가 폐암 검진 CT 촬영 필요.",
  "Requires complete lung imaging.": "폐 전체 촬영이 필요함.",
  "LDCT in 1–3 months.": "1–3개월 후 LDCT.",
  "Continue annual screening with LDCT.": "매년 LDCT 검진 지속.",
  "LDCT in 12 months.": "12개월 후 LDCT.",
  "LDCT in 6 months.": "6개월 후 LDCT.",
  "LDCT in 3 months and/or referral for further clinical evaluation.": "3개월 후 LDCT 및/또는 추가 임상 평가 의뢰.",
  "LDCT in 3 months.": "3개월 후 LDCT.",
  "As clinically indicated.": "임상적 필요에 따라.",
  "Referral for further clinical evaluation.": "추가 임상 평가 의뢰.",
  "PET/CT, tissue sampling, and/or referral for further clinical evaluation.": "PET/CT, 조직 검사 및/또는 추가 임상 평가 의뢰.",
  "Tissue sampling, and/or referral for further clinical evaluation.": "조직 검사 및/또는 추가 임상 평가 의뢰.",

  // ── Shared by PI-RADS, LI-RADS, O-RADS and BI-RADS ──
  "Lesion Assessment": "병변 평가",
  "Lesions": "병변",
  "+ Add Lesion": "+ 병변 추가",
  "Remove lesion": "병변 삭제:",
  "Other Findings": "기타 소견",
  "Auto-generated from lesions": "입력한 병변으로 자동 작성",
  "Size (mm)": "크기 (mm)",
  "Rationale:": "판정 근거:",
  "Management:": "권고:",
  "Note:": "참고:",

  // ── PI-RADS ──
  "Elevated PSA": "PSA 상승",
  "Prior negative biopsy, ongoing suspicion": "이전 생검 음성, 암 의심 지속",
  "Staging of known prostate cancer": "진단된 전립선암의 병기 결정",
  "e.g. 6.5": "예: 6.5",
  "e.g. 45": "예: 45",
  "e.g. Prior mpMRI dated 2024-09-01": "예: Prior mpMRI dated 2024-09-01",
  "Select zone...": "Zone 선택",
  "Select a zone — DWI is the dominant sequence in the peripheral zone, T2W in the transition zone.":
    "Zone을 고르세요. PZ에서는 DWI, TZ에서는 T2W가 dominant sequence입니다.",
  "Extraprostatic extension (EPE) — used for index-lesion tie-break": "Extraprostatic extension (EPE). 점수가 같을 때 index lesion을 정하는 데 씁니다",
  "Sequence Scores (1–5)": "Sequence별 점수 (1–5)",
  " — dominant (TZ)": " (TZ의 dominant sequence)",
  " — dominant (PZ)": " (PZ의 dominant sequence)",
  " — required (PZ, DWI 3)": " (필수: PZ, DWI 3)",
  "Not scored": "점수 없음",
  "Select DCE...": "DCE 선택",
  "DCE only changes the category for a peripheral-zone DWI score of 3 (positive → 4, negative → 3).":
    "DCE는 PZ의 DWI가 3점일 때만 카테고리를 바꿉니다 (positive → 4, negative → 3).",
  "T2W is 2 in the transition zone — DWI ≥4 upgrades to PI-RADS 3.": "TZ T2W 2점입니다. DWI ≥4이면 PI-RADS 3으로 올라갑니다.",
  "T2W is 3 in the transition zone — DWI 5 upgrades to PI-RADS 4, otherwise PI-RADS 3.": "TZ T2W 3점입니다. DWI 5이면 PI-RADS 4로 올라가고, 아니면 PI-RADS 3입니다.",
  "Select a zone to begin.": "Zone을 먼저 고르세요.",
  "Enter the dominant-sequence score to see the category. PZ DWI 3 also needs DCE, and TZ T2W 2 or 3 also needs DWI.":
    "Dominant sequence 점수를 입력하면 카테고리가 나옵니다. PZ DWI 3이면 DCE도, TZ T2W 2 또는 3이면 DWI도 필요합니다.",
  "Other / Staging Findings": "기타 / staging 소견",
  "e.g. Extraprostatic extension, seminal vesicle invasion, lymphadenopathy, bone lesions...":
    "예: Extraprostatic extension, seminal vesicle invasion, lymphadenopathy, bone lesions...",
  "Clinical note:": "임상 참고:",
  "Clinically significant cancer is highly unlikely.": "Clinically significant cancer의 가능성이 매우 낮음.",
  "Clinically significant cancer is unlikely.": "Clinically significant cancer의 가능성이 낮음.",
  "The presence of clinically significant cancer is equivocal (intermediate).": "Clinically significant cancer의 유무가 equivocal (intermediate).",
  "Clinically significant cancer is likely.": "Clinically significant cancer의 가능성이 높음.",
  "Clinically significant cancer is highly likely.": "Clinically significant cancer의 가능성이 매우 높음.",
  "PI-RADS is a risk category; manage per clinical risk factors and local protocol.": "PI-RADS는 위험도 분류입니다. 임상 위험 인자와 기관 프로토콜에 따라 결정합니다.",
  "Equivocal; correlate with PSA density and clinical risk factors per local protocol.": "Equivocal. 기관 프로토콜에 따라 PSA density와 임상 위험 인자를 함께 고려합니다.",
  "Correlate with PSA density and clinical risk factors; targeted biopsy may be considered per local protocol.":
    "PSA density와 임상 위험 인자를 함께 고려합니다. 기관 프로토콜에 따라 targeted biopsy를 고려할 수 있습니다.",
  "PZ, DWI 3 with positive DCE → upgraded to PI-RADS 4.": "PZ, DWI 3, DCE positive → PI-RADS 4로 상향.",
  "PZ, DWI 3 with negative DCE → PI-RADS 3 (DWI category is final).": "PZ, DWI 3, DCE negative → PI-RADS 3 (DWI 카테고리로 확정).",
  "PZ, DWI 3 with unavailable/inadequate DCE → PI-RADS 3 (DWI category is final).":
    "PZ, DWI 3, DCE unavailable/inadequate → PI-RADS 3 (DWI 카테고리로 확정).",

  // ── LI-RADS: technique and clinical information ──
  "Technique": "검사 방법",
  "Set the modality and contrast agent for the whole study. Diagnostic adequacy (the LR-NC gate) is assessed per observation below.":
    "검사 전체에 적용할 modality와 조영제를 고릅니다. 영상이 진단에 충분한지(LR-NC 여부)는 아래에서 observation마다 평가합니다.",
  "Contrast agent": "조영제",
  "Nonperipheral washout assessed in the portal venous or delayed phase.": "Nonperipheral washout을 portal venous phase 또는 delayed phase에서 평가합니다.",
  "Major washout assessed in the portal venous phase only; hepatobiliary-phase hypointensity is an ancillary feature, not washout.":
    "Major feature인 washout은 portal venous phase에서만 평가합니다. Hepatobiliary phase hypointensity는 washout이 아니라 ancillary feature입니다.",
  "LI-RADS clinical context": "LI-RADS 적용 대상",
  "Select high-risk context...": "고위험군 선택",
  "Cirrhosis (LI-RADS applicable)": "Cirrhosis (LI-RADS 적용)",
  "Chronic hepatitis B without cirrhosis (applicable)": "Cirrhosis가 없는 chronic hepatitis B (적용)",
  "Current or prior HCC (applicable)": "현재 또는 과거 HCC (적용)",
  "Other LI-RADS high-risk context (applicable)": "그 밖의 LI-RADS 고위험군 (적용)",
  "Not an LI-RADS high-risk patient (NOT applicable)": "LI-RADS 고위험군 아님 (적용 안 됨)",
  "LI-RADS applies only to patients at high risk for HCC (cirrhosis, chronic HBV, or current/prior HCC). For this context the categories below are":
    "LI-RADS는 HCC 고위험군(cirrhosis, chronic HBV, 현재 또는 과거 HCC)에만 적용합니다. 이 환자에서 아래 카테고리는",
  "provisional only": "임시 결과일 뿐이며",
  "and should not be reported as LI-RADS.": "LI-RADS로 보고하면 안 됩니다.",
  "HCC surveillance": "HCC 감시 검사",
  "Work-up of a known liver observation": "알려진 liver observation의 정밀 검사",
  "Staging of known HCC": "진단된 HCC의 병기 결정",
  "Pre-transplant evaluation": "간이식 전 평가",
  "e.g. Prior CT/MRI dated 2025-04-01": "예: Prior CT/MRI dated 2025-04-01",
  "e.g. Portal hypertension, varices, ascites, biliary dilatation, extrahepatic findings...":
    "예: Portal hypertension, varices, ascites, biliary dilatation, extrahepatic findings...",
  "Auto-generated from observations": "입력한 observation으로 자동 작성",

  // ── LI-RADS: observation ──
  "Observation Assessment": "Observation 평가",
  "+ Add Observation": "+ Observation 추가",
  "Remove observation": "Observation 삭제:",
  "e.g. 18": "예: 18",
  "Diagnostic quality (LR-NC gate)": "Diagnostic quality (LR-NC 여부)",
  "Adequate": "적합",
  "Limited but categorizable": "제한적이지만 분류 가능",
  "Nondiagnostic (omitted/degraded)": "진단 불가 (영상 누락 또는 질 저하)",
  "No nonrim arterial phase hyperenhancement.": "Nonrim APHE가 없음.",
  "Peripheral/rim arterial hyperenhancement — a targetoid feature → LR-M.": "Peripheral/rim arterial hyperenhancement. Targetoid feature → LR-M.",
  "Select washout...": "Washout 선택",
  "Not a definite/probable benign entity": "Definite/probable benign 아님",
  "A benign diagnosis is assigned before LR-M and the diagnostic table, so it overrides APHE, washout, and LR-M features.":
    "Benign diagnosis는 LR-M과 진단표보다 먼저 적용되므로 APHE, washout, LR-M feature보다 우선합니다.",
  "Rim APHE is selected above. Any targetoid feature assigns LR-M. Nontargetoid features assign LR-M only when LR-5 criteria are not met.":
    "Rim APHE는 위에서 고릅니다. Targetoid feature가 하나라도 있으면 LR-M입니다. Nontargetoid feature는 LR-5 기준을 충족하지 않을 때만 LR-M이 됩니다.",
  "Targetoid — peripheral washout appearance.": "Targetoid. Peripheral washout이 보임.",
  "Targetoid — progressive central enhancement.": "Targetoid. Progressive central enhancement가 보임.",
  "Peripheral restriction with central sparing.": "Peripheral restriction, 중심부는 sparing.",
  "Targetoid appearance on transitional/hepatobiliary phase.": "Transitional phase 또는 hepatobiliary phase에서 targetoid로 보임.",
  "Nontargetoid — infiltrative mass; does not override LR-5.": "Nontargetoid. Infiltrative mass. LR-5보다 우선하지 않음.",
  "Nontargetoid — marked, non-targetoid restriction; does not override LR-5.": "Nontargetoid. Targetoid가 아닌 marked restriction. LR-5보다 우선하지 않음.",
  "Nontargetoid — marked necrosis or ischemia; does not override LR-5.": "Nontargetoid. Marked necrosis 또는 ischemia. LR-5보다 우선하지 않음.",
  "Favoring malignancy can upgrade by one category (never to LR-5); favoring benignity downgrades by one, LR-5 included. Both present → no adjustment.":
    "Favoring malignancy는 한 단계 올릴 수 있으나 LR-5로는 올리지 못합니다. Favoring benignity는 LR-5를 포함해 한 단계 내립니다. 둘 다 있으면 조정하지 않습니다.",
  "Complete APHE, size, and washout to categorize.": "APHE, 크기, washout을 모두 입력하면 카테고리가 나옵니다.",
  "Select APHE and washout, and enter observation size, to see the LI-RADS category.": "APHE와 washout을 고르고 크기를 입력하면 LI-RADS 카테고리가 나옵니다.",
  "With a hepatobiliary agent, hypointensity in the transitional phase is not washout. Record it under Ancillary Features.":
    "Hepatobiliary agent에서 transitional phase hypointensity는 washout이 아닙니다. 아래 Ancillary Features에서 고르세요.",
  "Features that cannot be evaluated with the selected modality and contrast agent are not listed.":
    "선택한 검사와 조영제로 평가할 수 없는 feature는 나오지 않습니다.",

  // ── LI-RADS results ──
  "Category cannot be assigned due to image omission or degradation. Repeat or alternative imaging, generally within 3 months.":
    "영상 누락 또는 질 저하로 분류할 수 없음. 대개 3개월 안에 재검사 또는 다른 영상 검사.",
  "Definitely benign. Return to routine surveillance (e.g., 6-month imaging).": "Definitely benign. 통상적인 surveillance로 복귀 (예: 6개월 간격 영상).",
  "Probably benign. Surveillance imaging, generally in 6 months.": "Probably benign. 대개 6개월 후 surveillance 영상.",
  "Intermediate probability of malignancy. Repeat or alternative diagnostic imaging in 3–6 months.": "악성 가능성 중간. 3–6개월 후 재검사 또는 다른 진단 영상.",
  "Probably HCC. Multidisciplinary discussion; consider biopsy or repeat/alternative imaging.": "Probably HCC. 다학제 논의. 생검, 재검사 또는 다른 영상 검사를 고려.",
  "Definitely HCC. Biopsy not required; multidisciplinary management.": "Definitely HCC. 생검 불필요. 다학제 진료.",
  "Probably or definitely malignant, not HCC-specific. Multidisciplinary discussion; biopsy usually required.":
    "Probably 또는 definitely malignant, HCC에 특이적이지 않음. 다학제 논의. 대개 생검 필요.",
  "Definite tumor in vein. Multidisciplinary discussion; treat as malignant.": "Definite tumor in vein. 다학제 논의. 악성으로 보고 치료.",
  "Observation is nondiagnostic; it cannot be categorized because of image omission or degradation.": "Nondiagnostic. 영상 누락 또는 질 저하로 분류할 수 없음.",
  "Definite enhancing soft tissue in vein (tumor in vein).": "Vein 안에 definite enhancing soft tissue가 있음 (tumor in vein).",
  "Observation has a definitely benign imaging diagnosis.": "영상에서 definitely benign으로 진단됨.",
  "Observation has a probably benign imaging appearance.": "영상에서 probably benign으로 보임.",
  "Ancillary features favoring malignancy upgraded the category to LR-4 (ancillary features cannot upgrade to LR-5).":
    "Favoring malignancy ancillary feature로 LR-4로 상향 (ancillary feature로는 LR-5로 올릴 수 없음).",
  "Ancillary features favoring benignity downgraded the category to LR-4 (ancillary features cannot upgrade to LR-5).":
    "Favoring benignity ancillary feature로 LR-4로 하향 (ancillary feature로는 LR-5로 올릴 수 없음).",
  "Ancillary features favoring benignity downgraded the category to LR-3 (ancillary features cannot upgrade to LR-5).":
    "Favoring benignity ancillary feature로 LR-3으로 하향 (ancillary feature로는 LR-5로 올릴 수 없음).",
  "Ancillary features favoring benignity downgraded the category to LR-2 (ancillary features cannot upgrade to LR-5).":
    "Favoring benignity ancillary feature로 LR-2로 하향 (ancillary feature로는 LR-5로 올릴 수 없음).",
  "Ancillary features favoring both malignancy and benignity were present, so no adjustment was applied.":
    "Favoring malignancy와 favoring benignity ancillary feature가 모두 있어 조정하지 않음.",

  // ── O-RADS: form ──
  "Incidental adnexal lesion": "우연히 발견된 adnexal lesion",
  "Pelvic pain": "골반 통증",
  "Palpable / known pelvic mass": "만져지거나 이미 알려진 pelvic mass",
  "Characterization of indeterminate adnexal lesion": "Indeterminate adnexal lesion의 감별",
  "Surveillance of known adnexal lesion": "알려진 adnexal lesion의 추적",
  "Menopausal status (affects O-RADS US management)": "폐경 여부 (O-RADS US 권고에 영향)",
  "Menopausal status (required for physiologic findings)": "폐경 여부 (physiologic finding에 필요)",
  "Premenopausal": "폐경 전",
  "Postmenopausal (amenorrhea ≥1 year)": "폐경 후 (무월경 ≥1년)",
  "e.g. Prior pelvic US dated 2024-09-01": "예: Prior pelvic US dated 2024-09-01",
  "e.g. Uterus, free fluid, lymphadenopathy, other pelvic findings...": "예: Uterus, free fluid, lymphadenopathy, other pelvic findings...",
  "largest diameter": "최대 직경",
  "Select lesion type...": "Lesion type 선택",
  "Select...": "선택",
  "Select type...": "유형 선택",
  "Select CS...": "CS 선택",
  "Select TIC...": "TIC 선택",
  "Optional...": "선택 사항",
  "Papillary projections (count)": "Papillary projections (개수)",
  "e.g. 2": "예: 2",
  "≥ 4 papillary projections → O-RADS 5; fewer (or a non-pp solid component) → O-RADS 4.":
    "Papillary projection ≥ 4개 → O-RADS 5. 그보다 적거나 papillary projection이 아닌 solid component → O-RADS 4.",
  "Ascites and/or peritoneal nodules (not otherwise explained)": "Ascites 및/또는 peritoneal nodule (다른 원인으로 설명되지 않음)",
  "Applies to a premenopausal follicle, corpus luteum, or hemorrhagic cyst ≤ 3 cm → O-RADS MRI 1. Set the menopausal status above (premenopausal). A normal postmenopausal ovary should be scored as \"No adnexal lesion\".":
    "폐경 전 여성의 ≤ 3 cm follicle, corpus luteum, hemorrhagic cyst에 적용합니다 → O-RADS MRI 1. 위에서 폐경 여부를 \"폐경 전\"으로 고르세요. 폐경 후의 정상 난소는 \"No adnexal lesion\"으로 채점합니다.",
  "Smooth wall enhancement present (upgrades to O-RADS MRI 3)": "Smooth wall enhancement 있음 (O-RADS MRI 3으로 상향)",
  "Large volume of enhancing solid tissue within the fatty lesion": "Fatty lesion 안에 large volume의 enhancing solid tissue가 있음",
  "Solid tissue homogeneously dark on T2 AND high-b DWI (fibrous)": "Solid tissue가 T2와 high-b DWI 모두에서 homogeneously dark (fibrous)",
  "Select the lesion type and the required descriptors to assign an O-RADS score.": "Lesion type과 필요한 descriptor를 고르면 O-RADS 점수가 나옵니다.",

  "A follicle is ≤3 cm. Score a larger simple cyst as a unilocular cyst.": "Follicle은 ≤3 cm입니다. 더 큰 simple cyst는 unilocular cyst로 평가하세요.",
  "A physiologic finding is ≤3 cm. Score a larger cyst as a cystic lesion.": "Physiologic finding은 ≤3 cm입니다. 더 큰 cyst는 cystic lesion으로 평가하세요.",

  // ── O-RADS results ──
  "Almost certainly benign. The follow-up interval depends on lesion type, menopausal status, and size.":
    "Almost certainly benign. 추적 간격은 lesion type, 폐경 여부, 크기에 따라 다름.",
  "No imaging follow-up needed.": "영상 추적 불필요.",
  "Follow-up US in 12 months.": "12개월 후 추적 초음파.",
  "Follow-up US in 6 months.": "6개월 후 추적 초음파.",
  "Follow-up US in 2–3 months.": "2–3개월 후 추적 초음파.",
  "May consider follow-up US in 12 months.": "12개월 후 추적 초음파를 고려할 수 있음.",
  "If not surgically excised, follow-up US in 12 months.": "수술로 제거하지 않으면 12개월 후 추적 초음파.",
  "Early postmenopausal (<5 years): follow-up US in 2–3 months, US specialist, or MRI (with O-RADS MRI score) to confirm. Late postmenopausal (≥5 years): should not occur; recategorize using other lexicon descriptors.":
    "폐경 초기(<5년): 2–3개월 후 추적 초음파, 초음파 전문가 또는 MRI(O-RADS MRI 점수 포함)로 확인. 폐경 후기(≥5년): 생기지 않아야 하는 소견이므로 다른 lexicon descriptor로 다시 분류.",
  "At the initial exam, follow-up US in 2–3 months, US specialist, or MRI (with O-RADS MRI score) to confirm. Then, if not surgically excised, follow-up US in 12 months.":
    "첫 검사이면 2–3개월 후 추적 초음파, 초음파 전문가 또는 MRI(O-RADS MRI 점수 포함)로 확인. 이후 수술로 제거하지 않으면 12개월 후 추적 초음파.",
  "Low risk. If not surgically excised, consider follow-up US within 6 months. If solid, may consider US specialist or MRI (with O-RADS MRI score). Manage with gynecology.":
    "Low risk. 수술로 제거하지 않으면 6개월 안에 추적 초음파를 고려. Solid lesion은 초음파 전문가 또는 MRI(O-RADS MRI 점수 포함)를 고려할 수 있음. 부인과 진료.",
  "In a premenopausal patient, a simple cyst ≤3 cm is a follicle (O-RADS 1). Select the menopausal status.":
    "폐경 전이면 ≤3 cm simple cyst는 follicle임 (O-RADS 1). 폐경 여부를 고르세요.",
  "In a premenopausal patient, a simple or hemorrhagic cyst ≤3 cm is O-RADS MRI 1. Enter the menopausal status and size.":
    "폐경 전이면 ≤3 cm simple 또는 hemorrhagic cyst는 O-RADS MRI 1임. 폐경 여부와 크기를 입력하세요.",
  "Simple cyst ≤3 cm, premenopausal (follicle) → O-RADS 1.": "폐경 전, ≤3 cm simple cyst (follicle) → O-RADS 1.",
  "Simple cyst ≤3 cm, premenopausal (follicle) → O-RADS MRI 1.": "폐경 전, ≤3 cm simple cyst (follicle) → O-RADS MRI 1.",
  "Hemorrhagic cyst ≤3 cm, premenopausal → O-RADS MRI 1.": "폐경 전, ≤3 cm hemorrhagic cyst → O-RADS MRI 1.",
  "Corpus luteum (physiologic, typically ≤3 cm) → O-RADS 1.": "Corpus luteum (폐경 전 physiologic, 대개 ≤3 cm) → O-RADS 1.",
  "Intermediate risk. Options: ultrasound specialist, MRI (with O-RADS MRI score), or management per gyn-oncology protocol. Gynecology with gyn-oncology consultation.":
    "Intermediate risk. 초음파 전문가, MRI(O-RADS MRI 점수 포함), 또는 부인종양 프로토콜에 따른 진료 중 선택. 부인종양 전문의 자문을 받아 부인과 진료.",
  "High risk. Manage per gyn-oncology protocol; refer to gyn-oncology.": "High risk. 부인종양 프로토콜에 따라 진료. 부인종양 전문의에게 의뢰.",
  "Normal ovaries; no further imaging on this basis.": "정상 난소. 이 소견만으로는 추가 영상 불필요.",
  "Almost certainly benign; manage per clinical context.": "Almost certainly benign. 임상 상황에 따라 결정.",
  "Low risk; manage with gynecology.": "Low risk. 부인과 진료.",
  "Intermediate risk; gynecologic oncology consultation is recommended.": "Intermediate risk. 부인종양 전문의 자문 권고.",
  "High risk; refer to gynecologic oncology.": "High risk. 부인종양 전문의에게 의뢰.",
  "Ascites and/or peritoneal nodules: exclude other malignant and non-malignant etiologies before attributing to this lesion.":
    "Ascites 및/또는 peritoneal nodule: 이 병변 때문이라고 판단하기 전에 다른 악성·비악성 원인을 배제해야 함.",
  "Suspicious ascites and/or peritoneal nodules present → O-RADS 5.": "Suspicious ascites 및/또는 peritoneal nodule 있음 → O-RADS 5.",
  "Physiologic cysts are not expected after menopause; if present, recharacterize with lexicon descriptors.":
    "폐경 후에는 physiologic cyst가 생기지 않는 것이 보통임. 보이면 lexicon descriptor로 다시 평가.",
  "No ovarian lesion → O-RADS 1 (normal ovary).": "Ovarian lesion 없음 → O-RADS 1 (normal ovary).",
  "Follicle (physiologic, ≤3 cm) → O-RADS 1.": "Follicle (폐경 전 physiologic, ≤3 cm) → O-RADS 1.",
  "Typical paraovarian cyst (extraovarian, classic benign), any size → O-RADS 2.":
    "Typical paraovarian cyst (extraovarian, classic benign), 크기 무관 → O-RADS 2.",
  "Typical peritoneal inclusion cyst (extraovarian, classic benign), any size → O-RADS 2.":
    "Typical peritoneal inclusion cyst (extraovarian, classic benign), 크기 무관 → O-RADS 2.",
  "Typical hydrosalpinx (extraovarian, classic benign), any size → O-RADS 2.":
    "Typical hydrosalpinx (extraovarian, classic benign), 크기 무관 → O-RADS 2.",
  "Typical hemorrhagic cyst (classic benign), <10 cm → O-RADS 2.": "Typical hemorrhagic cyst (classic benign), 크기 <10 cm → O-RADS 2.",
  "Typical hemorrhagic cyst (classic benign), ≥10 cm → O-RADS 3.": "Typical hemorrhagic cyst (classic benign), 크기 ≥10 cm → O-RADS 3.",
  "Typical dermoid cyst (classic benign), <10 cm → O-RADS 2.": "Typical dermoid cyst (classic benign), 크기 <10 cm → O-RADS 2.",
  "Typical dermoid cyst (classic benign), ≥10 cm → O-RADS 3.": "Typical dermoid cyst (classic benign), 크기 ≥10 cm → O-RADS 3.",
  "Typical endometrioma (classic benign), <10 cm → O-RADS 2.": "Typical endometrioma (classic benign), 크기 <10 cm → O-RADS 2.",
  "Typical endometrioma (classic benign), ≥10 cm → O-RADS 3.": "Typical endometrioma (classic benign), 크기 ≥10 cm → O-RADS 3.",
  "Unilocular cyst with ≥4 papillary projections, any size → O-RADS 5.": "Papillary projection이 ≥4개인 unilocular cyst, 크기 무관 → O-RADS 5.",
  "Unilocular cyst with solid component(s) (<4 papillary projections or non-pp solid component), any size → O-RADS 4.":
    "Solid component가 있는 unilocular cyst (papillary projection <4개 또는 papillary projection이 아닌 solid component), 크기 무관 → O-RADS 4.",
  "Unilocular cyst with irregular inner wall, any size → O-RADS 3.": "Inner wall이 irregular한 unilocular cyst, 크기 무관 → O-RADS 3.",
  "Unilocular smooth cyst, <10 cm → O-RADS 2.": "Smooth unilocular cyst, 크기 <10 cm → O-RADS 2.",
  "Unilocular smooth cyst, ≥10 cm → O-RADS 3.": "Smooth unilocular cyst, 크기 ≥10 cm → O-RADS 3.",
  "Bilocular cyst with solid component(s), CS 1–2, any size → O-RADS 4.": "Solid component가 있는 bilocular cyst, CS 1–2, 크기 무관 → O-RADS 4.",
  "Bilocular cyst with solid component(s), CS 3–4, any size → O-RADS 5.": "Solid component가 있는 bilocular cyst, CS 3–4, 크기 무관 → O-RADS 5.",
  "Bilocular cyst, irregular, no solid component, any size, any CS → O-RADS 4.":
    "Irregular bilocular cyst, solid component 없음, 크기와 CS 무관 → O-RADS 4.",
  "Multilocular cyst with solid component(s), CS 1–2, any size → O-RADS 4.": "Solid component가 있는 multilocular cyst, CS 1–2, 크기 무관 → O-RADS 4.",
  "Multilocular cyst with solid component(s), CS 3–4, any size → O-RADS 5.": "Solid component가 있는 multilocular cyst, CS 3–4, 크기 무관 → O-RADS 5.",
  "Multilocular cyst, irregular, no solid component, any size, any CS → O-RADS 4.":
    "Irregular multilocular cyst, solid component 없음, 크기와 CS 무관 → O-RADS 4.",
  "Bilocular smooth cyst, no solid component, <10 cm → O-RADS 2.": "Smooth bilocular cyst, solid component 없음, <10 cm → O-RADS 2.",
  "Bilocular smooth cyst, no solid component, ≥10 cm → O-RADS 3.": "Smooth bilocular cyst, solid component 없음, ≥10 cm → O-RADS 3.",
  "Multilocular smooth cyst, no solid component, CS 4, any size → O-RADS 4.": "Smooth multilocular cyst, solid component 없음, CS 4, 크기 무관 → O-RADS 4.",
  "Multilocular smooth cyst, no solid component, <10 cm, CS <4 → O-RADS 3.":
    "Smooth multilocular cyst, solid component 없음, <10 cm, CS <4 → O-RADS 3.",
  "Multilocular smooth cyst, no solid component, ≥10 cm, CS <4 → O-RADS 4.":
    "Smooth multilocular cyst, solid component 없음, ≥10 cm, CS <4 → O-RADS 4.",
  "Solid lesion with irregular outer contour, any size, any CS → O-RADS 5.": "Outer contour가 irregular한 solid lesion, 크기와 CS 무관 → O-RADS 5.",
  "Solid lesion, smooth, CS 1, ± shadowing, any size → O-RADS 3.": "Smooth solid lesion, CS 1, shadowing 유무와 크기 무관 → O-RADS 3.",
  "Solid lesion, smooth, CS 4, ± shadowing, any size → O-RADS 5.": "Smooth solid lesion, CS 4, shadowing 유무와 크기 무관 → O-RADS 5.",
  "Solid lesion, smooth, CS 2–3, with shadowing, any size → O-RADS 3.": "Smooth solid lesion, CS 2–3, shadowing 있음, 크기 무관 → O-RADS 3.",
  "Solid lesion, smooth, CS 2–3, non-shadowing, any size → O-RADS 4.": "Smooth solid lesion, CS 2–3, shadowing 없음, 크기 무관 → O-RADS 4.",
  "Peritoneal, mesenteric, or omental nodularity / irregular thickening present.":
    "Peritoneal, mesenteric 또는 omental nodularity / irregular thickening 있음.",
  "Peritoneal/omental disease present → O-RADS MRI 5.": "Peritoneal/omental disease 있음 → O-RADS MRI 5.",
  "No adnexal lesion → O-RADS MRI 1 (normal ovaries).": "Adnexal lesion 없음 → O-RADS MRI 1 (normal ovaries).",
  "Premenopausal physiologic finding (follicle, corpus luteum, or hemorrhagic cyst ≤3 cm) → O-RADS MRI 1.":
    "폐경 전 physiologic finding (follicle, corpus luteum 또는 hemorrhagic cyst ≤3 cm) → O-RADS MRI 1.",
  "Multilocular cyst, no enhancing solid tissue → O-RADS MRI 3.": "Multilocular cyst, enhancing solid tissue 없음 → O-RADS MRI 3.",
  "Unilocular cyst with simple fluid, no enhancing solid tissue → O-RADS MRI 2.":
    "Simple fluid가 찬 unilocular cyst, enhancing solid tissue 없음 → O-RADS MRI 2.",
  "Unilocular cyst with endometriotic fluid, no enhancing solid tissue → O-RADS MRI 2 (regardless of wall enhancement).":
    "Endometriotic fluid가 찬 unilocular cyst, enhancing solid tissue 없음 → O-RADS MRI 2 (wall enhancement와 무관).",
  "Unilocular cyst with hemorrhagic fluid and no wall enhancement → O-RADS MRI 2.":
    "Hemorrhagic fluid가 찬 unilocular cyst, wall enhancement 없음 → O-RADS MRI 2.",
  "Unilocular cyst with hemorrhagic fluid and smooth wall enhancement, no solid tissue → O-RADS MRI 3.":
    "Hemorrhagic fluid가 찬 unilocular cyst, smooth wall enhancement 있음, solid tissue 없음 → O-RADS MRI 3.",
  "Unilocular cyst with proteinaceous/mucinous fluid and no wall enhancement → O-RADS MRI 2.":
    "Proteinaceous/mucinous fluid가 찬 unilocular cyst, wall enhancement 없음 → O-RADS MRI 2.",
  "Unilocular cyst with proteinaceous/mucinous fluid and smooth wall enhancement, no solid tissue → O-RADS MRI 3.":
    "Proteinaceous/mucinous fluid가 찬 unilocular cyst, smooth wall enhancement 있음, solid tissue 없음 → O-RADS MRI 3.",
  "Fat-containing lesion with no (or minimal Rokitansky) enhancing solid tissue → O-RADS MRI 2.":
    "Enhancing solid tissue가 없거나 소량(Rokitansky)인 fat-containing lesion → O-RADS MRI 2.",
  "Fat-containing lesion with a large volume of enhancing solid tissue → O-RADS MRI 4.":
    "Large volume의 enhancing solid tissue가 있는 fat-containing lesion → O-RADS MRI 4.",
  "Solid tissue homogeneously dark on T2 and high-b DWI (fibrous) → O-RADS MRI 2.":
    "T2와 high-b DWI에서 homogeneously dark인 solid tissue (fibrous) → O-RADS MRI 2.",
  "Enhancing solid tissue with a low-risk time-intensity curve → O-RADS MRI 3.":
    "Low-risk time-intensity curve를 보이는 enhancing solid tissue → O-RADS MRI 3.",
  "Enhancing solid tissue with an intermediate-risk time-intensity curve → O-RADS MRI 4.":
    "Intermediate-risk time-intensity curve를 보이는 enhancing solid tissue → O-RADS MRI 4.",
  "Enhancing solid tissue with a high-risk time-intensity curve → O-RADS MRI 5.":
    "High-risk time-intensity curve를 보이는 enhancing solid tissue → O-RADS MRI 5.",
  "Enhancing solid tissue (no DCE), enhancing ≤ myometrium at 30–40 s → O-RADS MRI 4.":
    "Enhancing solid tissue (DCE 없음), 30–40초에 ≤ myometrium → O-RADS MRI 4.",
  "Enhancing solid tissue (no DCE), enhancing > myometrium at 30–40 s → O-RADS MRI 5.":
    "Enhancing solid tissue (DCE 없음), 30–40초에 > myometrium → O-RADS MRI 5.",

  // ── BI-RADS: study ──
  "<25% of fibroglandular tissue": "Fibroglandular tissue의 <25%",
  "25–49% of fibroglandular tissue": "Fibroglandular tissue의 25–49%",
  "50–74% of fibroglandular tissue": "Fibroglandular tissue의 50–74%",
  "≥75% of fibroglandular tissue": "Fibroglandular tissue의 ≥75%",
  "Includes no enhancement": "Enhancement가 없는 경우 포함",
  "— Select —": "선택",
  "Routine screening": "정기 검진",
  "Palpable mass": "만져지는 종괴",
  "Nipple discharge": "유두 분비물",
  "Skin change": "피부 변화",
  "Follow-up of BI-RADS 3 lesion": "BI-RADS 3 병변의 추적",
  "Post-treatment surveillance": "치료 후 추적",
  "High-risk screening": "고위험군 검진",
  "Heterogeneously dense (may obscure small masses)": "Heterogeneously dense (작은 mass가 가려질 수 있음)",
  "Extremely dense (lowers sensitivity of mammography)": "Extremely dense (mammography의 민감도가 낮아짐)",

  // ── BI-RADS: finding ──
  "e.g. 3": "예: 3",
  "Add finding": "소견 추가",
  "Remove active": "선택한 소견 삭제",
  "Finding label": "소견 이름",
  "e.g. Finding 1, Right breast mass": "예: Finding 1, Right breast mass",
  "Select finding type": "Finding type 선택",
  "Not selected": "선택 안 함",

  // ── BI-RADS: mammography ──
  "Associated features only": "Associated features만 있음",
  "Circumscribed: ≥75% of the margin sharply demarcated. Obscured: ≥25% hidden, visible part circumscribed. Microlobulated is now reported as indistinct.":
    "Circumscribed: margin의 ≥75%가 뚜렷함. Obscured: ≥25%가 가려져 있고 보이는 부분은 circumscribed. Microlobulated는 이제 indistinct로 기술합니다.",
  "Coarse now includes popcorn-like and dystrophic. Layering replaces milk of calcium.":
    "Popcorn-like와 dystrophic은 coarse에 포함됩니다. Milk of calcium은 layering으로 바뀌었습니다.",
  "Developing asymmetry is no longer a descriptor. Describe a focal asymmetry that is new or more conspicuous in the notes and view it with suspicion.":
    "Developing asymmetry는 더 이상 descriptor가 아닙니다. 새로 생기거나 더 뚜렷해진 focal asymmetry는 메모에 적고 suspicious로 봅니다.",
  "Multiple dilated ducts are typically benign. A solitary dilated duct may be benign or suspicious.":
    "Multiple dilated ducts는 대개 benign입니다. Solitary dilated duct는 benign일 수도, suspicious일 수도 있습니다.",
  "No finding (BI-RADS 1)": "이상 소견 없음 (BI-RADS 1)",

  // ── BI-RADS: ultrasound ──
  "Circumscribed on ultrasound means that the entire margin is sharply defined.":
    "US에서 circumscribed는 margin 전체가 뚜렷한 경우입니다.",
  "Any shadowing is reported as shadowing. The combined pattern was removed.":
    "Shadowing이 조금이라도 있으면 shadowing으로 기술합니다. Combined pattern은 없어졌습니다.",
  "No abnormality (BI-RADS 1)": "이상 없음 (BI-RADS 1)",

  // ── BI-RADS: MRI ──
  "Enhancement that is not a mass and is distinct from BPE": "Mass가 아니고 BPE와도 구별되는 enhancement",
  "Hyperintense: uniformly bright, as bright as a lymph node.": "Hyperintense: lymph node만큼 균일하게 밝은 신호.",
  "Signal increase within the first 60–120 seconds after injection.": "조영제 주입 후 60–120초 이내의 신호 증가.",
  "Signal change compared with the early phase.": "Early phase와 비교한 신호 변화.",
  "No abnormal enhancement (BI-RADS 1)": "Abnormal enhancement 없음 (BI-RADS 1)",

  // ── BI-RADS: assessment and report ──
  "0 (imaging)": "0 (추가 영상)",
  "0 (priors)": "0 (이전 검사)",
  "Recall for additional imaging.": "추가 영상 검사 필요.",
  "Comparison to prior examination(s) needed.": "이전 검사와 비교 필요.",
  "Routine mammography screening.": "Mammography 정기 검진.",
  "Short-interval (6-month) follow-up or continued surveillance mammography.":
    "단기 추적 (6개월) 또는 surveillance mammography 지속.",
  "Short-interval (6-month) follow-up or continued surveillance (12-month).": "단기 추적 (6개월) 또는 surveillance 지속 (12개월).",
  "Tissue diagnosis.": "조직 진단.",
  "Clinical follow-up with surgeon and/or oncologist, and definitive local therapy (usually surgery) when clinically appropriate.":
    "외과 및/또는 종양내과 임상 추적. 임상적으로 적절하면 definitive local therapy (대개 수술).",
  "Routine breast screening, including MRI if appropriate according to major guidelines.":
    "유방 정기 검진. 주요 가이드라인에 따라 적절하면 MRI 포함.",
  "Malignancy risk:": "악성 위험도:",
  "Essentially 0%": "사실상 0%",
  ">0% but ≤2%": ">0%, ≤2%",
  ">2% to ≤10%": ">2%, ≤10%",
  ">10% to ≤50%": ">10%, ≤50%",
  ">50% to <95%": ">50%, <95%",
  "Routine screening.": "정기 검진.",
  "The category does not fit the finding type. An examination without a finding cannot be category 3, 4 or 5, and an abnormal finding such as a mass cannot be category 1. Correct one of them.":
    "카테고리와 finding type이 맞지 않습니다. 소견이 없으면 카테고리 3, 4, 5를 고를 수 없고, mass 같은 이상 소견이 있으면 카테고리 1을 고를 수 없습니다. 둘 중 하나를 고치세요.",
  "Enter a distance of 0 or more. It is left out of the report.":
    "거리는 0 이상으로 입력하세요. 지금 값은 판독문에 들어가지 않습니다.",
  "Enter a size above 0. It is left out of the report.":
    "크기는 0보다 크게 입력하세요. 지금 값은 판독문에 들어가지 않습니다.",
  "The findings changed after this impression was edited. Check it, or clear it to write it again.":
    "Impression을 수정한 뒤 소견이 바뀌었습니다. 내용을 확인하거나, 지워서 자동으로 다시 작성하세요.",
  "Notes (optional)": "메모 (선택 사항)",
  "Additional notes for this finding...": "이 소견에 대한 추가 메모",
  "Copy Impression": "Impression 복사",
  "Impression (editable — clear to auto-generate)": "Impression (수정 가능. 지우면 자동으로 다시 작성)",
  "1 o'clock": "1시",
  "2 o'clock": "2시",
  "3 o'clock": "3시",
  "4 o'clock": "4시",
  "5 o'clock": "5시",
  "6 o'clock": "6시",
  "7 o'clock": "7시",
  "8 o'clock": "8시",
  "9 o'clock": "9시",
  "10 o'clock": "10시",
  "11 o'clock": "11시",
  "12 o'clock": "12시",
};

/** Rationale sentences that the engines build from the input, such as a size or a list of features. */
const PATTERNS: [RegExp, (...groups: string[]) => string][] = [
  [/^TZ, T2W (\d) with DWI (≥?\d) → (PI-RADS \d)\.$/, (t2w, dwi, cat) => `TZ, T2W ${t2w}, DWI ${dwi} → ${cat}.`],
  [/^TZ, T2W (\d) with DWI (≥?\d) → upgraded to (PI-RADS \d)\.$/, (t2w, dwi, cat) => `TZ, T2W ${t2w}, DWI ${dwi} → 상향하여 ${cat}.`],
  [/^Targetoid or nontargetoid malignant feature\(s\): (.+)\.$/, (list) => `Targetoid 또는 nontargetoid malignant feature: ${list}.`],
  [
    /^(\S+) mm observation with (.+?) → (LR-\d) by the CT\/MRI v2018 diagnostic table\.(?: (.+))?$/,
    (size, list, cat, ancillary) =>
      `${size} mm observation, ${list} → CT/MRI v2018 진단표에서 ${cat}.${ancillary ? ` ${koreanRadsText(ancillary)}` : ""}`,
  ],
  [
    /^(.+) (Suspicious ascites and\/or peritoneal nodules present → O-RADS 5\.|Peritoneal\/omental disease present → O-RADS MRI 5\.)$/,
    (lesion, peritoneal) => `${koreanRadsText(lesion)} ${koreanRadsText(peritoneal)}`,
  ],
];

/** Korean text for a calculator string. Falls back to the English string when there is none. */
export function koreanRadsText(text: string): string {
  const exact = RADS_KO_TEXT[text];
  if (exact) return exact;
  for (const [pattern, korean] of PATTERNS) {
    const match = pattern.exec(text);
    if (match) return korean(...match.slice(1));
  }
  return text;
}
