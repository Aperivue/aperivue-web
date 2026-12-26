import type { RadsEntry } from "./registry";
import type { RadsListing } from "./listing";

export type LiradsPage = {
  path: string;
  /** Label in the row that links the LI-RADS pages, the same in both languages. */
  label: string;
  covers: Pick<RadsListing, "organ" | "version">;
};

export type LiradsExtension = LiradsPage & {
  /** Name in the breadcrumb, structured data and /llms.txt. */
  name: string;
  blurb: string;
  datePublished: string;
  citation: RadsEntry["citation"];
};

const acr = (name: string): RadsEntry["citation"][number] => ({
  "@type": "ScholarlyArticle",
  name,
  publication: "American College of Radiology",
  datePublished: "2024",
});

/** LI-RADS calculators beside the CT/MRI diagnostic one. Read by the RADS index, the sitemap and /llms.txt. */
export const LIRADS_EXTENSIONS = {
  treatmentResponse: {
    path: "/rads/lirads/treatment-response",
    label: "Treatment response",
    covers: { organ: { ko: "간 CT·MRI", en: "Liver CT/MRI" }, version: "TRA v2024" },
    name: "LI-RADS Treatment Response",
    blurb:
      "CT/MRI treatment response categories after locoregional treatment or resection, with the nonradiation and radiation algorithms (v2024).",
    datePublished: "2026-12-26",
    citation: [acr("LI-RADS CT/MRI Nonradiation TRA v2024 Core"), acr("LI-RADS CT/MRI Radiation TRA v2024 Core")],
  },
  usSurveillance: {
    path: "/rads/lirads/us-surveillance",
    label: "US surveillance",
    covers: { organ: { ko: "간 초음파", en: "Liver US" }, version: "US Surveillance v2024" },
    name: "LI-RADS US Surveillance",
    blurb: "US category, visualization score and follow-up for HCC surveillance ultrasound (v2024).",
    datePublished: "2026-12-26",
    citation: [acr("LI-RADS US Surveillance v2024 Core")],
  },
} satisfies Record<string, LiradsExtension>;

/** The LI-RADS pages in the order they are linked. */
export const LIRADS_PAGES: { path: string; label: string }[] = [
  { path: "/rads/lirads", label: "CT/MRI diagnosis" },
  ...Object.values(LIRADS_EXTENSIONS),
];
