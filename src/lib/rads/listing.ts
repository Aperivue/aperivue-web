/** What each calculator covers and the version it scores, shown on the home page and the RADS index. */
export const RADS_LISTING: Record<string, { organ: { ko: string; en: string }; version: string }> = {
  tirads: { organ: { ko: "갑상선 초음파", en: "Thyroid US" }, version: "ACR 2017, K-TIRADS 2021, EU 2017" },
  lungrads: { organ: { ko: "폐암 검진 CT", en: "Lung screening CT" }, version: "v2026" },
  birads: { organ: { ko: "유방 영상", en: "Breast imaging" }, version: "5th ed. (2013)" },
  lirads: { organ: { ko: "간 CT·MRI", en: "Liver CT/MRI" }, version: "v2018" },
  pirads: { organ: { ko: "전립선 MRI", en: "Prostate MRI" }, version: "v2.1" },
  orads: { organ: { ko: "난소·부속기", en: "Ovary/adnexa" }, version: "US v2022, MRI 2022" },
};
