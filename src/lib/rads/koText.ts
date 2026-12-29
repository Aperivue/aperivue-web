/**
 * Korean display text for the RADS calculators, keyed by the English string. Only sentences are
 * Korean: help, explanations, rationales and warnings. Options, field labels, headings, buttons and
 * results stay in English and are listed in koTextEnglish.ts. Display only: the scoring engines and
 * the generated report stay in English. koText.test.ts fails when a string on these screens is in
 * neither list.
 */
export const RADS_KO_TEXT: Record<string, string> = {
  // ── Shared form text ──
  "Use a point for decimals and a space between sizes.":
    "소수점은 점(.)으로, 크기 사이는 띄어쓰기로 입력해 주세요.",
  "This field is in mm. Please type the size in mm.":
    "mm로 입력하는 칸입니다. mm 단위로 다시 입력해 주세요.",
  "This field is in cm. Please type the size in cm.":
    "cm로 입력하는 칸입니다. cm 단위로 다시 입력해 주세요.",
  "Type numbers only, without signs or words.":
    "부호나 글자 없이 숫자만 입력해 주세요.",
  "A size must be larger than 0.":
    "크기는 0보다 커야 합니다.",
  "Type one number.":
    "숫자 하나만 입력해 주세요.",
  "Type one or two sizes.":
    "크기는 두 개까지 입력할 수 있습니다.",
  "Type up to three sizes.":
    "크기는 세 개까지 입력할 수 있습니다.",
  "Type one whole number.":
    "정수 하나만 입력해 주세요.",
  "Sizes in mm must be 1 or larger. Check that the size was not typed in cm.":
    "mm 단위로 1 이상을 입력해 주세요. cm로 입력한 값인지 확인해 주세요.",
  "Correct this first:":
    "먼저 고칠 항목:",
  "The findings changed after you edited the impression.":
    "Impression을 직접 고친 뒤 소견이 바뀌었습니다.",
  "The sizes show growth of 2 mm or more, so the nodule is not stable. Check the sizes or the scan context.":
    "크기가 2 mm 이상 커져 stable이 아닙니다. 크기나 scan context를 확인해 주세요.",
  "The sizes show growth of less than 2 mm. Check the sizes or the scan context.":
    "크기 증가가 2 mm 미만입니다. 크기나 scan context를 확인해 주세요.",
  "The sizes show a decrease. Check the sizes or the scan context.":
    "크기가 줄었습니다. 크기나 scan context를 확인해 주세요.",
  "The prior solid component cannot be larger than the whole prior nodule.":
    "이전 solid component는 이전 결절 전체보다 클 수 없습니다.",
  "Without it, growth of the solid component is not checked.":
    "입력하지 않으면 solid component의 성장은 확인하지 않습니다.",
  "LI-RADS applies only to patients at high risk for HCC (cirrhosis, chronic HBV, or current/prior HCC). No category is given for other patients.":
    "LI-RADS는 HCC 고위험 환자(cirrhosis, chronic HBV, current/prior HCC)에게만 적용합니다. 그 밖의 환자에게는 카테고리를 제시하지 않습니다.",
  "LI-RADS does not apply to this patient, so no category is given.":
    "이 환자에게는 LI-RADS를 적용하지 않으므로 카테고리를 제시하지 않습니다.",

  // ── ACR TI-RADS ──
  "If calcification hides the composition, choose solid.": "Calcification 때문에 composition을 알 수 없으면 solid를 고릅니다.",
  "If the margin cannot be determined, choose ill-defined.": "Margin을 판단할 수 없으면 ill-defined를 고릅니다.",

  // ── TI-RADS results ──
  "Solid hypoechoic with suspicious US feature(s)": "Suspicious US feature가 있는 solid hypoechoic 결절",
  "Solid hypoechoic without suspicious features": "Suspicious US feature가 없는 solid hypoechoic 결절",
  "Partially cystic or iso-/hyperechoic with suspicious US feature(s)": "Suspicious US feature가 있는 partially cystic 또는 iso-/hyperechoic 결절",
  "Partially cystic or iso-/hyperechoic without suspicious features": "Suspicious US feature가 없는 partially cystic 또는 iso-/hyperechoic 결절",
  "Hypoechoic spongiform with suspicious feature(s)": "Suspicious US feature가 있는 hypoechoic spongiform 결절",
  "Hypoechoic spongiform without suspicious features": "Suspicious US feature가 없는 hypoechoic spongiform 결절",

  // ── Lung-RADS: nodule ──
  "A stable or decreased nodule steps down from its previous category, unless it grew past a size threshold.":
    "변화가 없거나 감소한 결절은 이전 카테고리에서 단계적으로 내려갑니다. 커져서 크기 기준을 넘은 결절은 예외입니다.",
  "Without it, growth past a size threshold is not checked.": "입력하지 않으면 크기 기준을 넘었는지 확인하지 않습니다.",
  "Any of these features turns a category 3 or 4 nodule into category 4X.": "하나라도 있으면 카테고리 3 또는 4 결절이 4X가 됩니다.",
  "The sizes of the solid component do not match the answer on its growth. Check one of them.":
    "Solid component의 크기와 성장 여부에 대한 답이 맞지 않습니다. 둘 중 하나를 확인하세요.",
  "Categories 4A and 4B need growth of the solid component, not only of the whole nodule.":
    "카테고리 4A와 4B는 결절 전체가 아니라 solid component가 커졌을 때 해당합니다.",
  "Lung-RADS v2026 names no category for a part-solid nodule that grew without growth of its solid component, unless it passed a size threshold. Enter the prior sizes to check the threshold.":
    "Solid component는 커지지 않고 전체 크기만 커진 part-solid nodule은 크기 기준을 넘은 경우가 아니면 Lung-RADS v2026에 카테고리가 없습니다. 기준을 넘었는지 확인하려면 이전 크기를 입력하세요.",
  "If extension to adjacent structures (trachea, larynx, pharynx, recurrent laryngeal nerve or perithyroidal vessels) is obvious, consider biopsy of the most suspicious nodule regardless of size (K-TIRADS 2021).":
    "주변 구조물(trachea, larynx, pharynx, recurrent laryngeal nerve, perithyroidal vessels) 침범이 뚜렷하면 크기와 관계없이 가장 의심스러운 결절의 biopsy를 고려하세요(K-TIRADS 2021).",
  "The solid component cannot be larger than the whole nodule.": "Solid component는 결절 전체보다 클 수 없습니다.",
  "Lung-RADS v2026 gives no category for a slow-growing part-solid nodule with a solid component under 4 mm.":
    "Solid component가 4 mm 미만인 slow-growing part-solid nodule에는 Lung-RADS v2026 카테고리가 없습니다.",

  // ── Lung-RADS: other findings ──
  "Appears when every nodule has a category.": "모든 결절의 카테고리가 정해지면 나옵니다.",

  "Abnormal lymph node: biopsy regardless of size if this is the most suspicious nodule (K-TIRADS 2021).":
    "Abnormal lymph node가 있습니다. 이 결절이 가장 의심스러우면 크기와 관계없이 biopsy합니다(K-TIRADS 2021).",
  "Abnormal lymph node: FNA is also advised if this is the most suspicious nodule (EU-TIRADS 2017).":
    "Abnormal lymph node가 있습니다. 이 결절이 가장 의심스러우면 FNA가 권고됩니다(EU-TIRADS 2017).",
  "Without a discrete nodule, extensive punctate echogenic foci in the parenchyma or a diffusely infiltrative lesion counts as K-TIRADS 4. Describe it under Other Findings.":
    "뚜렷한 결절 없이 parenchyma에 punctate echogenic foci가 광범위하거나 diffusely infiltrative lesion이 있으면 K-TIRADS 4로 봅니다. Other Findings에 적어 주세요.",
  "K-TIRADS recommends biopsy of the most suspicious nodule regardless of size with suspected lymph node metastasis, obvious extension to adjacent structures, confirmed distant metastasis or suspected medullary thyroid cancer.":
    "Lymph node metastasis 의심, 주변 구조물의 뚜렷한 침범, 확인된 distant metastasis, medullary thyroid cancer 의심 중 하나가 있으면 K-TIRADS는 가장 의심스러운 결절을 크기와 관계없이 biopsy하도록 권고합니다.",

  // ── PI-RADS ──
  "Without adequate DWI, T2W sets the category in both zones and DCE decides a T2W score of 3. Repeat DWI if the cause can be remedied.":
    "적절한 DWI가 없으면 두 zone 모두 T2W가 카테고리를 정하고, T2W 3점은 DCE로 정합니다. 원인을 해결할 수 있으면 DWI를 다시 찍습니다.",
  "DWI and DCE are both inadequate or absent. PI-RADS v2.1 then gives no category and limits the assessment to staging for extraprostatic extension.":
    "DWI와 DCE가 모두 없거나 적절하지 않습니다. 이때 PI-RADS v2.1은 카테고리를 주지 않고 extraprostatic extension의 staging만 평가합니다.",
  "A score of 4 is for a lesion <1.5 cm without definite extraprostatic extension. Otherwise the score is 5. Check the size and the score.":
    "4점은 <1.5 cm이고 definite extraprostatic extension이 없는 병변의 점수입니다. 그렇지 않으면 5점입니다. 크기와 점수를 확인해 주세요.",
  "A score of 5 needs a lesion ≥1.5 cm, or definite extraprostatic extension or invasive behavior. Check the size and the score.":
    "5점은 ≥1.5 cm이거나 definite extraprostatic extension 또는 invasive behavior가 있어야 합니다. 크기와 점수를 확인해 주세요.",
  "T2W is 2 in the transition zone — DWI ≥4 upgrades to PI-RADS 3.": "TZ T2W 2점입니다. DWI ≥4이면 PI-RADS 3으로 올라갑니다.",
  "T2W is 3 in the transition zone — DWI 5 upgrades to PI-RADS 4, otherwise PI-RADS 3.": "TZ T2W 3점입니다. DWI 5이면 PI-RADS 4로 올라가고, 아니면 PI-RADS 3입니다.",
  "PZ, DWI 3 with positive DCE → upgraded to PI-RADS 4.": "PZ, DWI 3, DCE positive → PI-RADS 4로 상향.",
  "PZ, DWI 3 with negative DCE → PI-RADS 3 (DWI category is final).": "PZ, DWI 3, DCE negative → PI-RADS 3 (DWI 카테고리로 확정).",
  "PZ, DWI 3 with unavailable/inadequate DCE → PI-RADS 3 (DWI category is final).":
    "PZ, DWI 3, DCE unavailable/inadequate → PI-RADS 3 (DWI 카테고리로 확정).",

  // ── LI-RADS: technique and clinical information ──
  "Nonperipheral washout assessed in the portal venous or delayed phase.": "Nonperipheral washout을 portal venous phase 또는 delayed phase에서 평가합니다.",
  "Major washout assessed in the portal venous phase only; hepatobiliary-phase hypointensity is an ancillary feature, not washout.":
    "Major feature인 washout은 portal venous phase에서만 평가합니다. Hepatobiliary phase hypointensity는 washout이 아니라 ancillary feature입니다.",

  // ── LI-RADS: observation ──
  "A benign diagnosis is assigned before LR-M and the diagnostic table, so it overrides APHE, washout, and LR-M features.":
    "Benign diagnosis는 LR-M과 진단표보다 먼저 적용되므로 APHE, washout, LR-M feature보다 우선합니다.",
  "With a hepatobiliary agent, hypointensity in the transitional phase is not washout. Record it under Ancillary Features.":
    "Hepatobiliary agent에서 transitional phase hypointensity는 washout이 아닙니다. 아래 Ancillary Features에서 고르세요.",

  // ── LI-RADS results ──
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
  "≥ 4 papillary projections → O-RADS 5; fewer (or a non-pp solid component) → O-RADS 4.":
    "Papillary projection ≥ 4개 → O-RADS 5. 그보다 적거나 papillary projection이 아닌 solid component → O-RADS 4.",
  "Select the lesion type and the required descriptors to assign an O-RADS score.": "Lesion type과 필요한 descriptor를 고르면 O-RADS 점수가 나옵니다.",

  "A follicle is ≤3 cm. Score a larger simple cyst as a unilocular cyst.": "Follicle은 ≤3 cm입니다. 더 큰 simple cyst는 unilocular cyst로 평가하세요.",
  "A physiologic finding is ≤3 cm. Score a larger cyst as a cystic lesion.": "Physiologic finding은 ≤3 cm입니다. 더 큰 cyst는 cystic lesion으로 평가하세요.",

  // ── O-RADS results ──
  "In a premenopausal patient, a simple cyst ≤3 cm is a follicle (O-RADS 1). Select the menopausal status.":
    "폐경 전이면 ≤3 cm simple cyst는 follicle임 (O-RADS 1). Menopausal status를 고르세요.",
  "In a premenopausal patient, a simple or hemorrhagic cyst ≤3 cm is O-RADS MRI 1. Enter the menopausal status and size.":
    "폐경 전이면 ≤3 cm simple 또는 hemorrhagic cyst는 O-RADS MRI 1임. Menopausal status와 size를 입력하세요.",
  "Simple cyst ≤3 cm, premenopausal (follicle) → O-RADS 1.": "폐경 전, ≤3 cm simple cyst (follicle) → O-RADS 1.",
  "Simple cyst ≤3 cm, premenopausal (follicle) → O-RADS MRI 1.": "폐경 전, ≤3 cm simple cyst (follicle) → O-RADS MRI 1.",
  "Hemorrhagic cyst ≤3 cm, premenopausal → O-RADS MRI 1.": "폐경 전, ≤3 cm hemorrhagic cyst → O-RADS MRI 1.",
  "Corpus luteum (physiologic, typically ≤3 cm) → O-RADS 1.": "Corpus luteum (폐경 전 physiologic, 대개 ≤3 cm) → O-RADS 1.",
  "Suspicious ascites and/or peritoneal nodules present → O-RADS 5.": "Suspicious ascites 및/또는 peritoneal nodule 있음 → O-RADS 5.",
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
  "Peritoneal, mesenteric, or omental nodularity or irregular thickening → O-RADS MRI 5.":
    "Peritoneal, mesenteric 또는 omental nodularity나 irregular thickening → O-RADS MRI 5.",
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
  "Dilated fallopian tube, simple fluid, thin smooth wall / folds, no enhancing solid tissue → O-RADS MRI 2.":
    "Simple fluid가 찬 dilated fallopian tube, thin smooth wall / folds, enhancing solid tissue 없음 → O-RADS MRI 2.",
  "Dilated fallopian tube, simple fluid, thick smooth wall / folds, no enhancing solid tissue → O-RADS MRI 3.":
    "Simple fluid가 찬 dilated fallopian tube, thick smooth wall / folds, enhancing solid tissue 없음 → O-RADS MRI 3.",
  "Dilated fallopian tube, non-simple fluid, thin wall / folds, no enhancing solid tissue → O-RADS MRI 3.":
    "Non-simple fluid가 찬 dilated fallopian tube, thin wall / folds, enhancing solid tissue 없음 → O-RADS MRI 3.",
  "Para-ovarian cyst, any fluid, thin smooth wall, no enhancing solid tissue → O-RADS MRI 2.":
    "Para-ovarian cyst, fluid 종류 무관, thin smooth wall, enhancing solid tissue 없음 → O-RADS MRI 2.",
  "No shadowing": "Shadowing 없음",
  "No wall enhancement": "Wall enhancement 없음",
  "None, or minimal in a Rokitansky nodule": "없거나 Rokitansky nodule에 소량",
  "The O-RADS MRI table has no score for a para-ovarian cyst with a thick wall.":
    "Wall이 두꺼운 para-ovarian cyst는 O-RADS MRI 표에 점수가 없습니다.",
  "O-RADS MRI assumes an average-risk patient with no acute symptoms.": "O-RADS MRI는 급성 증상이 없는 average-risk 환자를 전제로 합니다.",
  "A corpus luteum is a premenopausal finding. After menopause, score the lesion with other lexicon descriptors.":
    "Corpus luteum은 폐경 전 소견입니다. 폐경 후에는 다른 lexicon descriptor로 다시 평가하세요.",
  "A physiologic finding is scored only before menopause. Select the menopausal status.":
    "Physiologic finding은 폐경 전에만 점수를 매깁니다. 폐경 여부를 선택하세요.",
  "A physiologic finding is premenopausal. After menopause, score a cyst as a cystic lesion and normal ovaries as no adnexal lesion.":
    "Physiologic finding은 폐경 전 소견입니다. 폐경 후에는 cyst는 cystic lesion으로, 정상 난소는 no adnexal lesion으로 평가하세요.",
  "A follicle is a premenopausal finding. After menopause, score a simple cyst as a unilocular cyst.":
    "Follicle은 폐경 전 소견입니다. 폐경 후 simple cyst는 unilocular cyst로 평가하세요.",
  "The O-RADS MRI table has no score for non-simple fluid with a thick wall or folds.":
    "Non-simple fluid와 thick wall / folds가 함께 있는 경우는 O-RADS MRI 표에 점수가 없습니다.",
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

  // ── BI-RADS: mammography ──
  "Circumscribed: ≥75% of the margin sharply demarcated. Obscured: ≥25% hidden, visible part circumscribed. Microlobulated is now reported as indistinct.":
    "Circumscribed: margin의 ≥75%가 뚜렷함. Obscured: ≥25%가 가려져 있고 보이는 부분은 circumscribed. Microlobulated는 이제 indistinct로 기술합니다.",
  "Coarse now includes popcorn-like and dystrophic. Layering replaces milk of calcium.":
    "Popcorn-like와 dystrophic은 coarse에 포함됩니다. Milk of calcium은 layering으로 바뀌었습니다.",
  "Developing asymmetry is no longer a descriptor. Describe a focal asymmetry that is new or more conspicuous in the notes and view it with suspicion.":
    "Developing asymmetry는 더 이상 descriptor가 아닙니다. 새로 생기거나 더 뚜렷해진 focal asymmetry는 Notes에 적고 suspicious로 봅니다.",
  "Multiple dilated ducts are typically benign. A solitary dilated duct may be benign or suspicious.":
    "Multiple dilated ducts는 대개 benign입니다. Solitary dilated duct는 benign일 수도, suspicious일 수도 있습니다.",

  // ── BI-RADS: ultrasound ──
  "Circumscribed on ultrasound means that the entire margin is sharply defined.":
    "US에서 circumscribed는 margin 전체가 뚜렷한 경우입니다.",
  "Any shadowing is reported as shadowing. The combined pattern was removed.":
    "Shadowing이 조금이라도 있으면 shadowing으로 기술합니다. Combined pattern은 없어졌습니다.",

  // ── BI-RADS: MRI ──
  "Hyperintense: uniformly bright, as bright as a lymph node.": "Hyperintense: lymph node만큼 균일하게 밝은 신호.",
  "Signal increase within the first 60–120 seconds after injection.": "조영제 주입 후 60–120초 이내의 신호 증가.",
  "Signal change compared with the early phase.": "Early phase와 비교한 신호 변화.",

  // ── One-screen workspace ──
  "Enter the findings to see the category here.": "소견을 입력하면 여기에 카테고리가 나옵니다.",
  "Still needed:": "더 입력할 항목:",
  "Keyboard: 1–9 pick, ↑ ↓ move, N add, C copy, R next patient": "단축키: 1–9 선택, ↑ ↓ 이동, N Add, C Copy, R Next patient",
  "Keyboard: 1–9 pick, ↑ ↓ move, C copy, R next patient": "단축키: 1–9 선택, ↑ ↓ 이동, C Copy, R Next patient",
  "The report text appears here.": "판독문이 여기에 나옵니다.",
  "Rate the solid part.": "Solid 부분을 평가합니다.",
  "If calcification hides it, choose isoechoic.": "Calcification 때문에 알 수 없으면 isoechoic을 고릅니다.",
  "Sizes are in cm. Please check the value.": "단위는 cm입니다. 값을 확인하세요.",
  "Isoechoic or hyperechoic, no high-suspicion feature": "Isoechoic 또는 hyperechoic, high-suspicion feature 없음",
  "Hypoechoic tissue, no high-suspicion feature": "Hypoechoic tissue 있음, high-suspicion feature 없음",
  "High-suspicion feature: non-oval shape, irregular margin, microcalcification or marked hypoechogenicity":
    "High-suspicion feature 있음: non-oval shape, irregular margin, microcalcification 또는 marked hypoechogenicity",

  // ── Lung-RADS, PI-RADS, LI-RADS and O-RADS input rows ──
  "Type the mean, or the long and short axes.": "평균값이나 장경·단경을 입력합니다.",
  "Sizes are in mm. Please check the value.": "단위는 mm입니다. 값을 확인하세요.",
  "Any targetoid feature assigns LR-M. Nontargetoid features assign LR-M only when LR-5 criteria are not met.":
    "Targetoid feature가 하나라도 있으면 LR-M입니다. Nontargetoid feature는 LR-5 기준을 만족하지 않을 때만 LR-M입니다.",
  "Upgrades by one category, never to LR-5. With features of both kinds there is no adjustment.":
    "한 단계 상향하며, LR-5로는 올리지 않습니다. 양쪽 소견이 모두 있으면 조정하지 않습니다.",
  "Downgrades by one category, LR-5 included. With features of both kinds there is no adjustment.":
    "LR-5를 포함해 한 단계 하향합니다. 양쪽 소견이 모두 있으면 조정하지 않습니다.",
  "Follicle, corpus luteum, or hemorrhagic cyst ≤ 3 cm before menopause. A normal postmenopausal ovary is scored as no adnexal lesion.":
    "폐경 전의 ≤ 3 cm follicle, corpus luteum, hemorrhagic cyst에 해당합니다. 폐경 후 정상 난소는 no adnexal lesion으로 평가합니다.",

  // ── BI-RADS: result ──
  "Choose the BI-RADS category. The calculator does not assign it.":
    "BI-RADS category를 선택하세요. 계산기가 category를 정하지는 않습니다.",
  "The category does not fit the finding type. An examination without a finding cannot be category 3, 4 or 5, and an abnormal finding such as a mass cannot be category 1. Correct one of them.":
    "카테고리와 finding type이 맞지 않습니다. 소견이 없으면 카테고리 3, 4, 5를 고를 수 없고, mass 같은 이상 소견이 있으면 카테고리 1을 고를 수 없습니다. 둘 중 하나를 고치세요.",

  // ── VI-RADS ──
  "VI-RADS covers untreated tumors and tumors after diagnostic TURBT only.":
    "VI-RADS는 치료 전 종양과 diagnostic TURBT만 받은 종양에 적용합니다.",
  "Category 1 is for a tumor <1 cm and category 2 for a tumor >1 cm.":
    "카테고리 1은 <1 cm, 카테고리 2는 >1 cm 종양에 해당합니다.",
  "VI-RADS applies to untreated tumors and to tumors after diagnostic TURBT only.":
    "VI-RADS는 치료 전이거나 diagnostic TURBT만 받은 종양에만 적용합니다.",
  "Category 1 is for a tumor smaller than 1 cm. Check the size and the categories.":
    "카테고리 1은 1 cm보다 작은 종양에 해당합니다. 크기와 카테고리를 확인하세요.",
  "Category 2 is for a tumor larger than 1 cm. Check the size and the categories.":
    "카테고리 2는 1 cm보다 큰 종양에 해당합니다. 크기와 카테고리를 확인하세요.",
  "DWI and DCE differ by two categories. Check the image quality of both.":
    "DWI와 DCE가 두 카테고리 차이 납니다. 두 영상의 화질을 확인하세요.",
  "Reactive change after TURBT can cause overestimation of stage. MRI is best done at least 2 weeks after TURBT.":
    "TURBT 후 반응성 변화 때문에 병기를 높게 볼 수 있습니다. MRI는 TURBT 후 2주 이상 지나서 찍는 것이 좋습니다.",
  "A bladder diverticulum has no muscularis propria, so VI-RADS may not reflect the depth of invasion.":
    "Bladder diverticulum에는 muscularis propria가 없어 VI-RADS가 침범 깊이를 반영하지 못할 수 있습니다.",
  // ── CAD-RADS: help and warnings ──
  "Selects the management table. The code does not depend on it.": "어느 관리 표를 쓸지 정합니다. Code에는 영향을 주지 않습니다.",
  "Grade vessels wider than 1.5 mm, stents and grafts included. With a bypass graft, leave out the native segments proximal to its anastomosis.":
    "직경 1.5 mm를 넘는 혈관을 평가하며 stent와 graft도 포함합니다. Bypass graft가 있으면 anastomosis보다 proximal인 native segment는 제외합니다.",
  "Count calcified and non-calcified plaque, in native vessels and grafts. With more than one method, the most severe P is used.":
    "Native vessel과 graft의 calcified, non-calcified plaque를 모두 평가합니다. 여러 방법을 쓰면 가장 심한 P를 사용합니다.",
  "Needs a visual estimate or SIS beside it, because it misses non-calcified plaque.":
    "Non-calcified plaque를 반영하지 못하므로 visual estimate나 SIS를 함께 입력해야 합니다.",
  "HRP is added when one plaque shows two or more.": "한 plaque에 두 가지 이상 있으면 HRP를 붙입니다.",
  "One feature: HRP is not added.": "한 가지만 있어 HRP를 붙이지 않습니다.",
  "Leave empty if none was done.": "검사를 하지 않았으면 비워 둡니다.",
  "Value 1–2 cm distal to the stenosis. I+ applies to a vessel large enough for PCI.":
    "Stenosis에서 1–2 cm distal의 값입니다. I+는 PCI가 가능한 크기의 vessel에 적용합니다.",
  "Type one number from 0 to 20000, without commas or signs.": "0에서 20000 사이의 숫자 하나를 쉼표나 부호 없이 입력하세요.",
  "Type one whole number from 0 to 16.": "0에서 16 사이의 정수 하나를 입력하세요.",
  "Type one number above 0 and up to 1, such as 0.78.": "0보다 크고 1 이하인 숫자 하나를 입력하세요. 예: 0.78",
  "Choose stable or acute chest pain to see the management considerations.": "Stable 또는 acute chest pain을 고르면 관리 권고가 나옵니다.",
  "With a stenosis of 0%, the category depends on whether there is any plaque. Choose no plaque or a P category.":
    "Stenosis가 0%이면 plaque 유무에 따라 category가 달라집니다. No plaque나 P category를 고르세요.",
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

  // ── Fleischner 2017 ──
  "Enter the most suspicious nodule below. It may not be the largest.": "아래에는 가장 의심스러운 결절을 입력합니다. 가장 큰 결절이 아닐 수도 있습니다.",
  "Older age, heavy smoking, larger size, irregular or spiculated margin and upper lobe location raise the risk.": "고령, 많은 흡연력, 큰 크기, irregular 또는 spiculated margin, upper lobe 위치는 위험도를 높입니다.",
  "The size must be 1 to 30 mm. A larger lesion is a mass, and this guideline does not cover it.":
    "크기는 1–30 mm로 입력하세요. 더 큰 병변은 mass이며, 이 가이드라인의 대상이 아닙니다.",
  "The solid component is larger than the nodule. Check the sizes, or type both axes of the nodule.":
    "Solid component가 결절보다 큽니다. 크기를 확인하거나 결절의 장경과 단경을 모두 입력하세요.",
  "Type the long axis.": "장경을 입력하세요.",
  "Age under 35.": "35세 미만.",
  "Lung cancer screening CT.": "폐암 검진 CT.",
  "Known primary cancer.": "Primary cancer가 있는 환자.",
  "Immunosuppressed patient.": "면역저하 환자.",
  "Suspicious morphology, an upper lobe location, or both may warrant the 12-month CT.": "Suspicious morphology나 upper lobe 위치가 있으면 12개월 후 CT가 필요할 수 있습니다.",
  "The most suspicious nodule guides management. It may not be the largest.": "가장 의심스러운 결절을 기준으로 판단합니다. 가장 큰 결절이 아닐 수도 있습니다.",
  "For selected suspicious nodules, consider CT at 2 and 4 years.": "의심스러운 일부 결절은 2년과 4년에 CT를 고려합니다.",
  "If a solid component or growth develops, consider resection.": "Solid component가 생기거나 커지면 resection을 고려합니다.",
  "A persistent solid component ≥6 mm is highly suspicious. If it grows, PET/CT, biopsy, or resection is recommended.": "지속되는 ≥6 mm solid component는 highly suspicious입니다. 커지면 PET/CT, biopsy 또는 resection을 권고합니다.",
  "Single solid nodule, >8 mm, either risk group.": "단일 solid nodule, >8 mm, 위험도 무관.",
  "Single solid nodule, <6 mm, low risk.": "단일 solid nodule, <6 mm, low risk.",
  "Single solid nodule, <6 mm, high risk.": "단일 solid nodule, <6 mm, high risk.",
  "Single solid nodule, 6–8 mm, low risk.": "단일 solid nodule, 6–8 mm, low risk.",
  "Single solid nodule, 6–8 mm, high risk.": "단일 solid nodule, 6–8 mm, high risk.",
  "Multiple nodules, all <6 mm, most suspicious nodule solid, low risk.": "여러 결절, 모두 <6 mm, 가장 의심스러운 결절은 solid, low risk.",
  "Multiple nodules, all <6 mm, most suspicious nodule solid, high risk.": "여러 결절, 모두 <6 mm, 가장 의심스러운 결절은 solid, high risk.",
  "Multiple nodules, at least one ≥6 mm, most suspicious nodule solid, low risk.": "여러 결절, 하나 이상 ≥6 mm, 가장 의심스러운 결절은 solid, low risk.",
  "Multiple nodules, at least one ≥6 mm, most suspicious nodule solid, high risk.": "여러 결절, 하나 이상 ≥6 mm, 가장 의심스러운 결절은 solid, high risk.",
  "Multiple nodules, most suspicious nodule solid, >8 mm, low risk.": "여러 결절, 가장 의심스러운 결절은 solid, >8 mm, low risk.",
  "Multiple nodules, most suspicious nodule solid, >8 mm, high risk.": "여러 결절, 가장 의심스러운 결절은 solid, >8 mm, high risk.",
  "Single pure ground-glass nodule, <6 mm.": "단일 pure ground-glass nodule, <6 mm.",
  "Single pure ground-glass nodule, ≥6 mm.": "단일 pure ground-glass nodule, ≥6 mm.",
  "Single part-solid nodule, <6 mm.": "단일 part-solid nodule, <6 mm.",
  "Single part-solid nodule, ≥6 mm, solid component <6 mm.": "단일 part-solid nodule, ≥6 mm, solid component <6 mm.",
  "Single part-solid nodule, solid component >8 mm.": "단일 part-solid nodule, solid component >8 mm.",
  "Single part-solid nodule, solid component 6–8 mm, suspicious morphology.": "단일 part-solid nodule, solid component 6–8 mm, suspicious morphology.",
  "Single part-solid nodule, solid component 6–8 mm.": "단일 part-solid nodule, solid component 6–8 mm.",
  "Multiple nodules, at least one ≥6 mm, most suspicious nodule subsolid.": "여러 결절, 하나 이상 ≥6 mm, 가장 의심스러운 결절은 subsolid.",
  "Multiple nodules, all <6 mm, most suspicious nodule subsolid.": "여러 결절, 모두 <6 mm, 가장 의심스러운 결절은 subsolid.",

  // ── C-RADS v2023 ──
  "If this area is the only collapsed segment, select Adequate for the study quality. C0 does not apply to it.": "Collapse된 segment가 이 부위뿐이라면 study quality에서 Adequate를 고릅니다. 이 경우는 C0에 해당하지 않습니다.",
  "If a segment is collapsed because of suspected myochosis coli, select Adequate and enter it as a mass-like diverticular area.": "Myochosis coli가 의심되어 collapse된 segment라면 Adequate를 고르고 mass-like diverticular area에 입력하세요.",
  "For example, a mass that narrows the lumen or extends outside the colon.": "예: lumen을 좁히거나 대장 밖으로 퍼진 mass.",
  "Largest single dimension of the polyp head, without the stalk.": "Stalk을 뺀 polyp head의 가장 긴 지름입니다.",
  "Select Yes only for unequivocal growth. Select No if there was no such polyp. C2 in the 2005 version counts as C2a.": "분명히 커졌을 때만 Yes를 고르세요. 이전에 그런 polyp이 없었으면 No입니다. 2005년판의 C2는 C2a로 봅니다.",
  "Do not count a lipoma. Enter a smaller lesion as a polyp.": "Lipoma는 제외합니다. 더 작은 병변은 polyp으로 입력하세요.",
  "Severe myochosis coli, muscular hypertrophy or stricture. Preserved haustra and smooth mucosa suggest a benign cause.": "심한 myochosis coli, muscular hypertrophy, stricture를 말합니다. Haustra가 유지되고 mucosa가 매끈하면 benign을 시사합니다.",
  "Choose the category of the most important extracolonic finding. The calculator does not assign it.": "가장 중요한 extracolonic 소견의 카테고리를 고르세요. 계산기가 정하지는 않습니다.",
  "Choose the extracolonic category as well.": "Extracolonic category도 고르세요.",
  "Type 6 to 300 mm. For smaller polyps, select “No polyp ≥6 mm”.": "6–300 mm로 입력하세요. 더 작은 polyp만 있으면 “No polyp ≥6 mm”를 고르세요.",
  "Malignant-appearing colonic mass.": "Malignant-appearing colonic mass가 있습니다.",
  "Mass-like diverticular area with high concern for malignancy.": "Mass-like diverticular area에서 malignancy가 강하게 의심됩니다.",
  "Polypoid mass ≥30 mm.": "≥30 mm polypoid mass가 있습니다.",
  "Flat lesion ≥30 mm.": "≥30 mm flat lesion이 있습니다.",
  "Polyp ≥10 mm.": "≥10 mm polyp이 있습니다.",
  "Three or more polyps of 6–9 mm.": "6–9 mm polyp이 세 개 이상입니다.",
  "Growth of a polyp previously categorized as C2a.": "이전에 C2a였던 polyp이 커졌습니다.",
  "Subepithelial lesion ≥10 mm.": "≥10 mm subepithelial lesion이 있습니다.",
  "One polyp of 6–9 mm.": "6–9 mm polyp이 한 개입니다.",
  "Two polyps of 6–9 mm.": "6–9 mm polyp이 두 개입니다.",
  "Mass-like diverticular area, likely benign.": "Benign일 가능성이 높은 mass-like diverticular area입니다.",
  "Mass-like diverticular area, uncertain but probably benign.": "Mass-like diverticular area이며, benign으로 보이지만 확실하지 않습니다.",
  "No polyp ≥6 mm, mass, or mass-like diverticular area.": "≥6 mm polyp, mass, mass-like diverticular area가 없습니다.",
  "Inadequate preparation: lesions ≥10 mm cannot be excluded.": "Preparation이 불충분해 ≥10 mm 병변을 배제할 수 없습니다.",
  "Inadequate insufflation: at least one segment is collapsed on both views.": "Insufflation이 불충분해 두 자세 모두에서 collapse된 segment가 있습니다.",
  "Prior studies are awaited for comparison.": "비교할 이전 검사를 기다리는 중입니다.",
  "The study would otherwise be C0. Inadequate preparation: lesions ≥10 mm cannot be excluded.": "이 소견이 없었다면 C0입니다. Preparation이 불충분해 ≥10 mm 병변을 배제할 수 없습니다.",
  "The study would otherwise be C0. Inadequate insufflation: at least one segment is collapsed on both views.": "이 소견이 없었다면 C0입니다. Insufflation이 불충분해 두 자세 모두에서 collapse된 segment가 있습니다.",
  "The study would otherwise be C0. Prior studies are awaited for comparison.": "이 소견이 없었다면 C0입니다. 비교할 이전 검사를 기다리는 중입니다.",
  "A mass-like diverticular area also meets C2b: Repeat examination in 5 years.": "Mass-like diverticular area는 C2b에도 해당합니다. 이 소견의 권고는 5년 후 재검입니다.",
  "A mass-like diverticular area also meets C2b: Repeat CTC within 3 years.": "Mass-like diverticular area는 C2b에도 해당합니다. 이 소견의 권고는 3년 이내 CTC입니다.",
  "Polypectomy in suitable patients or follow-up in 3 years, depending on patient circumstances.": "환자 상황에 따라 polypectomy를 하거나 3년 후 추적합니다.",
  "Communicate the result to the referring physician.": "의뢰한 의사에게 결과를 직접 알립니다.",
  "Endoscopic biopsy may be indicated, subject to local practice.": "기관의 진료 방식에 따라 endoscopic biopsy를 할 수 있습니다.",

  // ── Bosniak 2019 ──
  "Homogeneous simple fluid (−9 to 20 HU), thin smooth wall, no septa or calcification.": "Homogeneous simple fluid (−9 to 20 HU)이고 wall이 얇고 매끈하며 septa와 calcification이 없습니다.",
  "Homogeneous simple fluid (T2 signal similar to CSF), thin smooth wall, no septa or calcification.": "Homogeneous simple fluid (T2 signal이 CSF와 비슷)이고 wall이 얇고 매끈하며 septa와 calcification이 없습니다.",
  "Calcification, a class II feature of any type.": "Calcification이 있습니다. 형태와 관계없이 class II 소견입니다.",
  "No follow-up needed if MRI confirms class II.": "MRI에서도 class II이면 추적이 필요 없습니다.",
  "Abundant calcification can hide enhancing parts. Consider MRI, which may change the class.": "Calcification이 많아 enhancing part가 가려질 수 있습니다. MRI를 고려하세요. Class가 바뀔 수 있습니다.",
  "Enhancing irregular thickening: convex protrusion ≤3 mm with obtuse margins.": "Enhancing irregular thickening이 있습니다. ≤3 mm convex protrusion이고 obtuse margin입니다.",
  "Enhancing nodule: convex protrusion ≥4 mm with obtuse margins.": "Enhancing nodule이 있습니다. ≥4 mm convex protrusion이고 obtuse margin입니다.",
  "Enhancing nodule: convex protrusion with acute margins.": "Enhancing nodule이 있습니다. Convex protrusion이고 acute margin입니다.",
  "Few thin (≤2 mm) nonenhancing septa.": "Thin (≤2 mm) nonenhancing septa가 몇 개 있습니다.",
  "MRI is recommended. Assign the class from the MRI findings.": "MRI가 권고됩니다. Class는 MRI 소견으로 정하세요.",
  "Heterogeneous nonenhancing mass on CT, incompletely characterized.": "CT에서 heterogeneous nonenhancing mass이며, CT만으로는 충분히 평가되지 않습니다.",
  "Parts of the mass are heterogeneous and nonenhancing on CT. Consider MRI, which may change the class.": "CT에서 heterogeneous nonenhancing 부분이 있습니다. MRI를 고려하세요. Class가 바뀔 수 있습니다.",
  "One to three thin (≤2 mm) enhancing septa.": "Thin (≤2 mm) enhancing septa가 한 개에서 세 개 있습니다.",
  "Imaging at 6 and 12 months, then yearly for a total of 5 years, to assess for morphologic change.": "6개월과 12개월, 이후 매년 영상 검사를 해서 총 5년간 morphologic change를 확인합니다.",
  "Enhancing septum of 3 mm.": "3 mm enhancing septum이 있습니다.",
  "Enhancing septum ≥4 mm.": "≥4 mm enhancing septum이 있습니다.",
  "Four or more enhancing septa.": "Enhancing septa가 네 개 이상입니다.",
  "Enhancing wall of 3 mm.": "Enhancing wall이 3 mm입니다.",
  "Enhancing wall ≥4 mm.": "Enhancing wall이 ≥4 mm입니다.",
  "Homogeneous nonenhancing mass of >20 HU on renal mass protocol CT.": "Renal mass protocol CT에서 >20 HU인 homogeneous nonenhancing mass입니다.",
  "The mass is homogeneous, hyperattenuating and larger than 3 cm. Consider MRI to exclude enhancing parts.": "3 cm보다 큰 homogeneous hyperattenuating mass입니다. Enhancing part가 없는지 확인하도록 MRI를 고려하세요.",
  "Homogeneous low-attenuation mass, too small to characterize.": "Homogeneous low-attenuation mass이며 too small to characterize입니다.",
  "A mass with about 25% or more enhancing tissue, or a necrotic solid mass, is not a cystic mass. The Bosniak classification does not apply.": "Enhancing tissue가 약 25% 이상이거나 necrotic solid mass이면 cystic mass가 아닙니다. Bosniak classification을 적용하지 않습니다.",
  "The Bosniak classification is for cystic masses after infectious, inflammatory and vascular causes are excluded.": "Bosniak classification은 감염, 염증, 혈관 원인을 배제한 cystic mass에 적용합니다.",
  "The Bosniak classification does not apply to a patient with a hereditary renal cancer syndrome.": "Hereditary renal cancer syndrome 환자에게는 Bosniak classification을 적용하지 않습니다.",
  "Nonenhancing septa on MRI.": "MRI에서 nonenhancing septa가 있습니다.",
  "An unusual combination of features may warrant class IIF, at the reader's judgment.": "드문 소견 조합은 판독자 판단에 따라 class IIF로 볼 수 있습니다.",
  "Version 2019 does not define a class for this combination on MRI.": "Version 2019에는 MRI에서 이 조합의 class가 정의되어 있지 않습니다.",
  "Homogeneous mass, markedly T1 hyperintense on MRI.": "MRI에서 markedly T1 hyperintense인 homogeneous mass입니다.",
  "Heterogeneous T1 hyperintensity on unenhanced fat-saturated MRI.": "Unenhanced fat-saturated MRI에서 heterogeneous T1 hyperintensity가 보입니다.",
  "Homogeneous mass of 21 to 30 HU on portal venous phase CT.": "Portal venous phase CT에서 21 to 30 HU인 homogeneous mass입니다.",
  "Consider renal mass protocol CT or MRI.": "Renal mass protocol CT 또는 MRI를 고려하세요.",
  "Version 2019 has no class for this appearance without a renal mass protocol exam.": "Renal mass protocol 검사 없이는 version 2019에서 이 소견의 class가 정해지지 않습니다.",
  "Homogeneous mass of −9 to 20 HU on noncontrast CT.": "Noncontrast CT에서 −9 to 20 HU인 homogeneous mass입니다.",
  "Homogeneous mass of ≥70 HU on noncontrast CT.": "Noncontrast CT에서 ≥70 HU인 homogeneous mass입니다.",
  "Homogeneous mass, markedly T2 hyperintense (similar to CSF) on noncontrast MRI.": "Noncontrast MRI에서 markedly T2 hyperintense (CSF와 비슷)인 homogeneous mass입니다.",
  "Homogeneous mass, markedly T1 hyperintense on noncontrast MRI.": "Noncontrast MRI에서 markedly T1 hyperintense인 homogeneous mass입니다.",
  "Type 3 to 300 mm. Check that the size was not typed in cm.": "3–300 mm로 입력하세요. cm로 입력하지 않았는지 확인하세요.",
  "Below 10 mm, type a whole number. A size such as 4.5 may be in cm.": "10 mm보다 작으면 소수점 없이 입력하세요. 4.5 같은 값은 cm일 수 있습니다.",
  "A mass larger than 15 mm is unlikely to be too small to characterize. Check the size or the attenuation.": "15 mm보다 큰 mass가 too small to characterize일 가능성은 낮습니다. 크기나 attenuation 입력을 확인하세요.",
  "A renal mass protocol has images before and after contrast. Changing the exam clears the findings of every mass.": "Renal mass protocol은 조영 전후 영상이 모두 있는 검사입니다. 검사를 바꾸면 모든 mass의 소견이 지워집니다.",
  "An ill-defined border or a thick solid rim suggests necrosis in a solid mass.": "경계가 불분명하거나 두꺼운 solid rim이 있으면 solid mass의 necrosis를 의심합니다.",
  "Size does not change the class. It is needed for a hyperattenuating mass, because MRI is advised above 3 cm.": "크기는 class를 바꾸지 않습니다. 다만 hyperattenuating mass는 3 cm보다 크면 MRI를 고려하므로 크기가 필요합니다.",
  "Describe the fluid between the septa. Enhancement is clearly visible, or ≥20 HU on CT or ≥15% on MRI.": "Septa 사이의 fluid를 고르세요. Enhancement는 눈으로 분명히 보이거나, CT에서 ≥20 HU 또는 MRI에서 ≥15% 증가한 경우입니다.",
  "Homogeneous here means a thin smooth wall, no septa and no calcification.": "여기서 homogeneous는 wall이 얇고 매끈하며 septa와 calcification이 없다는 뜻입니다.",
  "Measure perpendicular to the wall or septum, without its thickness. If it bulges on both sides, add the two heights.": "Wall이나 septum에 수직으로 재고 그 두께는 뺍니다. 양쪽으로 튀어나왔으면 두 높이를 더합니다.",
  "Do not measure the wall or septa on T2-weighted images.": "T2-weighted image에서는 wall과 septa 두께를 재지 마세요.",
  "MRI is insensitive to calcification. Use a CT if there is one.": "MRI는 calcification에 민감하지 않습니다. CT가 있으면 CT를 참고하세요.",

  // ── PE-RADS v2026 ──
  "No acute PE on a study that can be assessed to the subsegmental arteries.": "Subsegmental artery까지 평가할 수 있는 검사에서 acute PE가 없습니다.",
  "The segmental or subsegmental arteries cannot be fully assessed.": "Segmental 또는 subsegmental artery를 충분히 평가할 수 없습니다.",
  "PE cannot be excluded in the main or lobar arteries.": "Main 또는 lobar artery에서 PE를 배제할 수 없습니다.",
  "The most proximal acute PE is in a subsegmental artery.": "가장 근위부의 acute PE가 subsegmental artery에 있습니다.",
  "The most proximal acute PE is in a segmental artery.": "가장 근위부의 acute PE가 segmental artery에 있습니다.",
  "The most proximal acute PE is in a lobar or interlobar artery.": "가장 근위부의 acute PE가 lobar 또는 interlobar artery에 있습니다.",
  "The most proximal acute PE is in the main, right or left pulmonary artery.": "가장 근위부의 acute PE가 main, right 또는 left pulmonary artery에 있습니다.",
  "Filling defect that is not acute PE.": "Acute PE가 아닌 filling defect가 있습니다.",
  "RV enlargement (RV/LV ratio ≥1.0).": "RV enlargement가 있습니다 (RV/LV ratio ≥1.0).",
  "RV size was not assessed.": "RV 크기를 평가하지 않았습니다.",
  "Definite thrombus in the right atrium or right ventricle.": "Right atrium 또는 right ventricle에 definite thrombus가 있습니다.",
  "Acute PE is unlikely to be the only cause of the RV enlargement.": "Acute PE만으로 RV enlargement가 생겼을 가능성은 낮습니다.",
  "Acute PE may be the cause of the RV enlargement if there is extensive obstructive thrombus.": "Extensive obstructive thrombus가 있으면 acute PE가 RV enlargement의 원인일 수 있습니다.",
  "Acute PE may be the major contributing cause of the RV enlargement.": "Acute PE가 RV enlargement의 주된 원인일 수 있습니다.",
  "Acute PE is likely a major contributing cause of the RV enlargement.": "Acute PE가 RV enlargement의 주요 원인일 가능성이 높습니다.",
  "Acute PE is not the cause of the patient's symptoms. Consider an alternative diagnosis.": "증상의 원인은 acute PE가 아닙니다. 다른 진단을 고려하세요.",
  "Decide the next steps from the clinical assessment.": "다음 단계는 임상 평가에 따라 정합니다.",
  "Anticoagulation, weighed against the bleeding risk.": "Bleeding risk를 함께 고려해 anticoagulation을 검토합니다.",
  "Assess clinical symptoms and VTE risk factors.": "임상 증상과 VTE risk factor를 평가합니다.",
  "Assess clinical symptoms, including signs of RV failure and hemodynamic instability.": "RV failure와 hemodynamic instability 징후를 포함해 임상 증상을 평가합니다.",
  "PE risk stratification with a clinical risk prediction score.": "Clinical risk prediction score로 PE risk stratification을 합니다.",
  "Assess for reperfusion therapy, weighed against the bleeding risk.": "Bleeding risk를 함께 고려해 reperfusion therapy가 필요한지 평가합니다.",
  "PE specialist consultation.": "PE specialist에게 협진을 의뢰합니다.",
  "If the thrombus crosses a patent foramen ovale: cardiac intervention, or surgical or vascular interventional radiology consultation.": "Thrombus가 patent foramen ovale를 지나면 cardiac intervention을 하거나 외과 또는 vascular interventional radiology에 협진을 의뢰합니다.",
  "The thrombus crosses a patent foramen ovale: cardiac intervention, or surgical or vascular interventional radiology consultation.": "Thrombus가 patent foramen ovale를 지납니다. Cardiac intervention을 하거나 외과 또는 vascular interventional radiology에 협진을 의뢰합니다.",
  "In isolated subsegmental PE, consider lower extremity venous imaging to inform the choice between anticoagulation and surveillance.": "Isolated subsegmental PE이면 anticoagulation과 surveillance 중에서 정하는 데 참고하도록 lower extremity venous imaging을 고려합니다.",
  "Consider a dedicated workup for the cause of RV enlargement, such as echocardiography and electrocardiogram.": "RV enlargement의 원인을 찾기 위해 echocardiography와 electrocardiogram 같은 검사를 고려합니다.",
  "Consider dedicated cardiovascular assessment, such as echocardiography and electrocardiogram.": "Echocardiography와 electrocardiogram 같은 심혈관 평가를 고려합니다.",
  "Dedicated cardiovascular assessment is recommended, such as echocardiography and electrocardiogram.": "Echocardiography와 electrocardiogram 같은 심혈관 평가가 권고됩니다.",
  "Consider alternative imaging, or repeat CT or MR angiography.": "다른 영상 검사를 하거나 CT 또는 MR angiography를 다시 하는 것을 고려합니다.",
  "L and N are not used once acute PE is identified. The report still states the image quality.": "Acute PE가 확인되면 L과 N을 쓰지 않습니다. 영상의 질은 판독문에 그대로 적힙니다.",
  "PE-RADS adds RV+ to grades 1–4, 0L and N, not to grade 0. The report still states the RV enlargement.": "PE-RADS에서 RV+는 grade 1–4, 0L, N에 붙이고 grade 0에는 붙이지 않습니다. RV enlargement는 판독문에 그대로 적힙니다.",
  "The PE-RADS table has no advice for RV enlargement without acute PE.": "Acute PE 없이 RV enlargement만 있을 때의 권고는 PE-RADS 표에 없습니다.",
  "Describe where the filling defect is and what it is thought to be.": "Filling defect의 위치와 추정되는 원인을 적어 주세요.",
  "Type both diameters, RV first.": "RV, LV 순서로 두 지름을 모두 입력하세요.",
  "Type 10 to 120 mm for each. Check that the size was not typed in cm.": "각각 10–120 mm로 입력하세요. cm로 입력하지 않았는지 확인하세요.",
  "For a study done to look for PE. Do not grade septic emboli. PE-RADS does not say how to grade a subacute clot (2–12 weeks).": "PE를 보기 위해 시행한 검사에 적용합니다. Septic emboli에는 쓰지 않습니다. Subacute clot (2–12 weeks)을 어떻게 분류하는지는 PE-RADS에 나오지 않습니다.",
  "It changes the category only when no acute PE is identified.": "Acute PE가 보이지 않을 때만 카테고리를 바꿉니다.",
  "A filling defect in a pulmonary artery that is not acute PE. It can be present together with acute PE.": "Acute PE가 아닌 pulmonary artery filling defect입니다. Acute PE와 함께 있을 수 있습니다.",
  "Optional, RV first. Measure from the endocardium to the septum, perpendicular to the septum, on axial or four-chamber images.": "선택 사항이며 RV를 먼저 입력합니다. Axial 또는 four-chamber 영상에서 endocardium부터 septum까지 septum에 수직으로 잽니다.",
  "Filled in from the diameters. With RV hypertrophy and no prior imaging, note that the enlargement may be long-standing.": "지름을 입력하면 자동으로 선택됩니다. RV hypertrophy가 있고 이전 영상이 없으면 오래된 enlargement일 수 있다고 적어 주세요.",
  "Right atrium or right ventricle. Tell it apart from trabeculation and mixing artifact.": "Right atrium 또는 right ventricle의 thrombus입니다. Trabeculation, mixing artifact와 구분하세요.",
  "These do not change the category.": "카테고리를 바꾸지 않는 소견입니다.",
};

/** Rationale sentences that the engines build from the input, such as a size or a list of features. */
const PATTERNS: [RegExp, (...groups: string[]) => string][] = [
  [
    /^(.+) not available or non-diagnostic\. VI-RADS 2018 needs T2W, DWI and DCE\.$/,
    (list) => `${list.replaceAll(" and ", ", ")} 영상이 없거나 판독할 수 없습니다. VI-RADS 2018은 T2W, DWI, DCE가 모두 필요합니다.`,
  ],
  [
    /^VI-RADS 2018 does not clearly define a score for (.+)\. Check the categories\.$/,
    (combination) => `VI-RADS 2018에는 ${combination} 조합의 점수가 분명하게 정의되어 있지 않습니다. 카테고리를 확인하세요.`,
  ],
  [/^TZ, T2W (\d) with DWI (≥?\d) → (PI-RADS \d)\.$/, (t2w, dwi, cat) => `TZ, T2W ${t2w}, DWI ${dwi} → ${cat}.`],
  [/^TZ, T2W (\d) with DWI (≥?\d) → upgraded to (PI-RADS \d)\.$/, (t2w, dwi, cat) => `TZ, T2W ${t2w}, DWI ${dwi} → 상향하여 ${cat}.`],
  [/^(PZ|TZ), no adequate DWI: T2W (\d)(?: with (positive|negative) DCE)? → (PI-RADS \d)\.$/, (zone, t2w, dce, cat) => `${zone}, 적절한 DWI 없음: T2W ${t2w}${dce ? `, DCE ${dce}` : ""} → ${cat}.`],
  [/^Targetoid or nontargetoid malignant feature\(s\): (.+)\.$/, (list) => `Targetoid 또는 nontargetoid malignant feature: ${list}.`],
  [
    /^(\S+) mm observation with (.+?) → (LR-\d) by the CT\/MRI v2018 diagnostic table\.(?: (.+))?$/,
    (size, list, cat, ancillary) =>
      `${size} mm observation, ${list} → CT/MRI v2018 진단표에서 ${cat}.${ancillary ? ` ${koreanRadsText(ancillary)}` : ""}`,
  ],
  [
    /^(.+) (Suspicious ascites and\/or peritoneal nodules present → O-RADS 5\.|Peritoneal, mesenteric, or omental nodularity or irregular thickening → O-RADS MRI 5\.)$/,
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
