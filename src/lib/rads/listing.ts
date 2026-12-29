export type RadsListing = {
  organ: { ko: string; en: string };
  version: string;
  /** Categories the calculator returns: in rising order, then those outside that order. */
  scale: { ordered: string[]; other: string[] };
  /** What the Korean pages show instead, where they put another guideline first. */
  ko?: Pick<RadsListing, "version" | "scale">;
};

/** What each calculator covers, for the home page and the RADS index. The organ icon is /organs/{slug}.svg. */
export const RADS_LISTING: Record<string, RadsListing> = {
  tirads: {
    organ: { ko: "갑상선 초음파", en: "Thyroid US" },
    version: "ACR 2017, K-TIRADS 2021, EU 2017",
    scale: { ordered: ["TR1", "TR2", "TR3", "TR4", "TR5"], other: [] },
    // K-TIRADS 1 means no nodule, so the calculator never returns it.
    ko: { version: "K-TIRADS 2021, ACR 2017, EU 2017", scale: { ordered: ["2", "3", "4", "5"], other: [] } },
  },
  lungrads: {
    organ: { ko: "폐암 검진 CT", en: "Lung screening CT" },
    version: "v2026",
    scale: { ordered: ["1", "2", "3", "4A", "4B", "4X"], other: ["0"] },
  },
  birads: {
    organ: { ko: "유방 영상", en: "Breast imaging" },
    version: "v2025",
    scale: { ordered: ["1", "2", "3", "4A", "4B", "4C", "5"], other: ["0", "6"] },
  },
  lirads: {
    organ: { ko: "간 CT·MRI", en: "Liver CT/MRI" },
    version: "v2018",
    scale: { ordered: ["LR-1", "LR-2", "LR-3", "LR-4", "LR-5"], other: ["M", "TIV", "NC"] },
  },
  pirads: {
    organ: { ko: "전립선 MRI", en: "Prostate MRI" },
    version: "v2.1",
    scale: { ordered: ["1", "2", "3", "4", "5"], other: [] },
  },
  orads: {
    organ: { ko: "난소·adnexa", en: "Ovary/adnexa" },
    version: "US v2022, MRI 2022",
    scale: { ordered: ["1", "2", "3", "4", "5"], other: ["0"] },
  },
  virads: {
    organ: { ko: "방광 MRI", en: "Bladder MRI" },
    version: "2018",
    scale: { ordered: ["1", "2", "3", "4", "5"], other: [] },
  },
  cadrads: {
    organ: { ko: "Coronary CT angiography", en: "Coronary CT angiography" },
    version: "2.0 (2022)",
    scale: { ordered: ["0", "1", "2", "3", "4A", "4B", "5"], other: ["N"] },
  },
  fleischner: {
    organ: { ko: "우연히 발견된 폐결절 CT", en: "Incidental lung nodule CT" },
    version: "2017",
    scale: { ordered: ["<6 mm", "6–8 mm", ">8 mm"], other: [] },
  },
  crads: {
    organ: { ko: "CT colonography", en: "CT colonography" },
    version: "v2023",
    scale: { ordered: ["C1", "C2a", "C2b", "C3", "C4"], other: ["C0"] },
  },
  bosniak: {
    organ: { ko: "신장 cystic mass CT·MRI", en: "Cystic renal mass CT/MRI" },
    version: "v2019",
    scale: { ordered: ["I", "II", "IIF", "III", "IV"], other: [] },
  },
  perads: {
    organ: { ko: "폐색전증 CT·MR angiography", en: "Pulmonary embolism CT/MR angiography" },
    version: "v2026",
    scale: { ordered: ["0", "1", "2", "3", "4"], other: ["0L", "N"] },
  },
};

/** The listing as the pages of one language show it. */
export function radsListing(slug: string, lang: "en" | "ko"): RadsListing {
  const listing = RADS_LISTING[slug];
  return lang === "ko" ? { ...listing, ...listing.ko } : listing;
}
