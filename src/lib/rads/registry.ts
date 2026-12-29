/**
 * RADS metadata registry — single source of truth for cross-page concerns
 * (BreadcrumbList, MedicalWebPage GEO fields, /llms.txt).
 *
 * Pure metadata only — does NOT import the scoring engines in this directory.
 * Citations are structured from the references already shown on each RADS page;
 * no new medical claims are introduced here.
 */

type Citation = {
  "@type": "ScholarlyArticle";
  name: string;
  publication?: string;
  datePublished?: string;
};

/**
 * Groups in which the calculators are listed. The order is fixed: groups and the calculators inside
 * them run from the top of the body to the bottom. Thyroid and breast are groups of their own, because
 * which section reads the thyroid differs between hospitals.
 */
export const RADS_REGIONS = [
  { id: "thyroid", name: { ko: "갑상선", en: "Thyroid" } },
  { id: "breast", name: { ko: "유방", en: "Breast" } },
  { id: "chest", name: { ko: "흉부·심장", en: "Chest & heart" } },
  { id: "abdomen", name: { ko: "복부", en: "Abdomen" } },
  { id: "gu", name: { ko: "비뇨생식기", en: "Genitourinary" } },
] as const;

export type RadsEntry = {
  slug: string;
  /** Short system name, used as the breadcrumb leaf and llms.txt title. */
  name: string;
  /** Group under which every list of calculators shows it. */
  region: (typeof RADS_REGIONS)[number]["id"];
  /** One-line description for /llms.txt. */
  blurb: string;
  /** ISO date the calculator first shipped (from git history). */
  datePublished: string;
  citation: Citation[];
};

/** Shared review dates for all RADS MedicalWebPage schemas (kept in one place). */
export const LAST_REVIEWED = "2026-06-03";
export const DATE_MODIFIED = "2026-12-27";

export const RADS_REGISTRY: RadsEntry[] = [
  {
    slug: "tirads",
    name: "TI-RADS",
    region: "thyroid",
    blurb:
      "Thyroid ultrasound structured reporting with ACR TI-RADS, K-TIRADS, and EU-TIRADS scoring (multi-nodule, FNA criteria).",
    datePublished: "2026-04-05",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "ACR Thyroid Imaging, Reporting and Data System (TI-RADS): White Paper of the ACR TI-RADS Committee",
        publication: "Journal of the American College of Radiology",
        datePublished: "2017",
      },
      {
        "@type": "ScholarlyArticle",
        name: "2021 Korean Thyroid Imaging Reporting and Data System and Imaging-Based Management of Thyroid Nodules (K-TIRADS)",
        publication: "Korean Journal of Radiology",
        datePublished: "2021",
      },
      {
        "@type": "ScholarlyArticle",
        name: "European Thyroid Association Guidelines for Ultrasound Malignancy Risk Stratification of Thyroid Nodules in Adults: the EU-TIRADS",
        publication: "European Thyroid Journal",
        datePublished: "2017",
      },
    ],
  },
  {
    slug: "birads",
    name: "BI-RADS",
    region: "breast",
    blurb:
      "Breast imaging structured reporting with BI-RADS v2025 assessment categories for mammography, ultrasound, and MRI.",
    datePublished: "2026-04-10",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "ACR BI-RADS v2025 Manual",
        publication: "American College of Radiology",
        datePublished: "2025",
      },
    ],
  },
  {
    slug: "lungrads",
    name: "Lung-RADS",
    region: "chest",
    blurb:
      "Lung cancer screening CT report generator with Lung-RADS v2026 (solid, part-solid, ground-glass nodules, S modifier).",
    datePublished: "2026-04-06",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "Lung CT Screening Reporting & Data System (Lung-RADS) version 2026",
        publication: "American College of Radiology",
        datePublished: "2026",
      },
    ],
  },
  {
    slug: "fleischner",
    name: "Fleischner",
    region: "chest",
    blurb:
      "Follow-up of incidental pulmonary nodules on CT with the Fleischner Society 2017 guideline (solid, ground-glass and part-solid; single or multiple).",
    datePublished: "2026-12-26",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "Guidelines for Management of Incidental Pulmonary Nodules Detected on CT Images: From the Fleischner Society 2017",
        publication: "Radiology",
        datePublished: "2017",
      },
    ],
  },
  {
    slug: "perads",
    name: "PE-RADS",
    region: "chest",
    blurb:
      "Acute pulmonary embolism on CT and MR angiography with PE-RADS v2026: grades 0 to 4 and N, with the L, E, RV+ and T+ modifiers.",
    datePublished: "2026-12-27",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "Pulmonary Embolism Reporting and Data System (PE-RADS) v2026 for the Diagnosis of Acute Pulmonary Embolism on CT and MR Angiography",
        publication: "Radiology",
        datePublished: "2026",
      },
    ],
  },
  {
    slug: "cadrads",
    name: "CAD-RADS",
    region: "chest",
    blurb:
      "Coronary CT angiography reporting with CAD-RADS 2.0 (stenosis category, plaque burden P1-P4, modifiers, management for stable and acute chest pain).",
    datePublished: "2026-12-26",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "CAD-RADS 2.0 - 2022 Coronary Artery Disease - Reporting and Data System",
        publication: "Radiology: Cardiothoracic Imaging",
        datePublished: "2022",
      },
    ],
  },
  {
    slug: "lirads",
    name: "LI-RADS",
    region: "abdomen",
    blurb:
      "Liver imaging reporting for CT and MRI with the LI-RADS v2018 diagnostic algorithm (LR-M, LR-TIV, ancillary features).",
    datePublished: "2026-06-03",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "Liver Imaging Reporting and Data System (LI-RADS) Version 2018",
        publication: "Radiology",
        datePublished: "2018",
      },
    ],
  },
  {
    slug: "crads",
    name: "C-RADS",
    region: "abdomen",
    blurb:
      "CT colonography structured reporting with C-RADS v2023 (colonic categories C0 to C4 with C2a and C2b, extracolonic categories E1/E2 to E4).",
    datePublished: "2026-12-26",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "CT Colonography Reporting and Data System (C-RADS): Version 2023 Update",
        publication: "Radiology",
        datePublished: "2024",
      },
    ],
  },
  {
    slug: "bosniak",
    name: "Bosniak",
    region: "gu",
    blurb:
      "Bosniak classification of cystic renal masses, version 2019, on CT and MRI (classes I, II, IIF, III and IV).",
    datePublished: "2026-12-26",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "Bosniak Classification of Cystic Renal Masses, Version 2019: An Update Proposal and Needs Assessment",
        publication: "Radiology",
        datePublished: "2019",
      },
    ],
  },
  {
    slug: "virads",
    name: "VI-RADS",
    region: "gu",
    blurb:
      "Bladder MRI reporting with VI-RADS 2018 (T2W, DWI and DCE categories, risk of muscle invasion, several tumors).",
    datePublished: "2026-12-26",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "Multiparametric Magnetic Resonance Imaging for Bladder Cancer: Development of VI-RADS (Vesical Imaging-Reporting And Data System)",
        publication: "European Urology",
        datePublished: "2018",
      },
    ],
  },
  {
    slug: "pirads",
    name: "PI-RADS",
    region: "gu",
    blurb:
      "Prostate multiparametric MRI reporting with PI-RADS v2.1 (zone-aware scoring, DCE resolution).",
    datePublished: "2026-06-03",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "Prostate Imaging Reporting and Data System Version 2.1: 2019 Update of PI-RADS Version 2",
        publication: "European Urology",
        datePublished: "2019",
      },
    ],
  },
  {
    slug: "orads",
    name: "O-RADS",
    region: "gu",
    blurb:
      "Ovarian-adnexal reporting with O-RADS US v2022 and MRI 2022 (lexicon-based risk stratification, color score, time-intensity curve).",
    datePublished: "2026-06-03",
    citation: [
      {
        "@type": "ScholarlyArticle",
        name: "O-RADS US v2022: An Update from the ACR O-RADS US Committee",
        publication: "Radiology",
        datePublished: "2023",
      },
      {
        "@type": "ScholarlyArticle",
        name: "O-RADS MRI Risk Stratification System: Guide for Assessing Adnexal Lesions from the ACR O-RADS Committee",
        publication: "Radiology",
        datePublished: "2022",
      },
    ],
  },
];

export const RADS_BY_SLUG: Record<string, RadsEntry> = Object.fromEntries(
  RADS_REGISTRY.map((r) => [r.slug, r]),
);

/** The calculators by region, in the order of every list on the site. */
export const RADS_BY_REGION = RADS_REGIONS.map((region) => ({
  ...region,
  entries: RADS_REGISTRY.filter((r) => r.region === region.id),
}));

/** Localized breadcrumb items (Home › RADS › <name>) for a RADS calculator page. */
export function radsBreadcrumbItems(
  lang: string,
  slug: string,
): { name: string; path: string }[] {
  const entry = RADS_BY_SLUG[slug];
  const home = lang === "ko" ? "홈" : "Home";
  return [
    { name: home, path: "" },
    { name: "RADS", path: "/rads" },
    { name: entry?.name ?? slug, path: `/rads/${slug}` },
  ];
}
