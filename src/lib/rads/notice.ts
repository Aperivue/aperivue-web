/**
 * Who owns each reporting system, the mark as its owner writes it, and where the source is published.
 * A new calculator adds one entry here; RadsPageInfo then shows the notice on its page and on the index.
 * Say only what the owner's own page supports, and never suggest that permission was given.
 */
export type RadsNoticeEntry = {
  /** Bodies that publish the systems on the page. The page is not an official tool of any of them. */
  bodies: string[];
  /** Trademarks that a body claims on its own pages, with the symbol it uses. */
  marks: { mark: string; owner: string }[];
  /** `copyright` is the line printed on the original. Leave it out unless you read it there. */
  sources: { label: string; href: string; copyright?: string }[];
};

const ACR = "American College of Radiology (ACR)";
const ACR_RADS = "https://www.acr.org/clinical-resources/reporting-and-data-systems";

export const RADS_NOTICE: Record<string, RadsNoticeEntry> = {
  tirads: {
    bodies: [ACR, "Korean Society of Thyroid Radiology (KSThR)", "European Thyroid Association (ETA)"],
    marks: [{ mark: "TI-RADS™", owner: ACR }],
    sources: [
      { label: "ACR TI-RADS", href: `${ACR_RADS}/ti-rads` },
      { label: "K-TIRADS 2021", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8628155/", copyright: "© 2021 The Korean Society of Radiology, CC BY-NC 4.0" },
      { label: "EU-TIRADS 2017", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5652895/", copyright: "© 2017 S. Karger AG, Basel" },
    ],
  },
  lungrads: {
    bodies: [ACR],
    marks: [{ mark: "Lung-RADS®", owner: ACR }],
    sources: [{ label: "ACR Lung-RADS", href: `${ACR_RADS}/lung-rads` }],
  },
  birads: {
    bodies: [ACR],
    marks: [{ mark: "BI-RADS®", owner: ACR }],
    sources: [{ label: "ACR BI-RADS", href: `${ACR_RADS}/bi-rads` }],
  },
  lirads: {
    bodies: [ACR],
    marks: [{ mark: "LI-RADS®", owner: ACR }],
    sources: [{ label: "ACR LI-RADS", href: `${ACR_RADS}/li-rads` }],
  },
  pirads: {
    bodies: [ACR, "European Society of Urogenital Radiology (ESUR)", "AdMeTech Foundation"],
    marks: [{ mark: "PI-RADS®", owner: ACR }],
    sources: [{ label: "ACR PI-RADS", href: `${ACR_RADS}/pi-rads` }],
  },
  orads: {
    bodies: [ACR],
    marks: [{ mark: "O-RADS™", owner: ACR }],
    sources: [{ label: "ACR O-RADS", href: `${ACR_RADS}/o-rads` }],
  },
  virads: {
    bodies: [ACR],
    marks: [{ mark: "VI-RADS™", owner: ACR }],
    sources: [
      { label: "ACR VI-RADS", href: "https://www.acr.org/clinical-resources/clinical-tools-and-reference/reporting-and-data-systems/vi-rads" },
      { label: "VI-RADS 2018 (Panebianco et al.)", href: "https://doi.org/10.1016/j.eururo.2018.04.029" },
    ],
  },
  cadrads: {
    bodies: [
      "Society of Cardiovascular Computed Tomography (SCCT)",
      "American College of Cardiology (ACC)",
      ACR,
      "North America Society of Cardiovascular Imaging (NASCI)",
    ],
    marks: [],
    sources: [{ label: "CAD-RADS 2.0 (2022)", href: "https://doi.org/10.1148/ryct.220183", copyright: "© 2022 Society of Cardiovascular Computed Tomography" }],
  },
  fleischner: {
    bodies: ["Fleischner Society"],
    marks: [],
    sources: [
      { label: "Fleischner Society 2017", href: "https://doi.org/10.1148/radiol.2017161659" },
      { label: "Fleischner Society, measuring nodules 2017", href: "https://doi.org/10.1148/radiol.2017162894" },
    ],
  },
  crads: {
    bodies: [ACR],
    marks: [{ mark: "C-RADS®", owner: ACR }],
    sources: [
      { label: "ACR C-RADS", href: `${ACR_RADS}/c-rads` },
      { label: "C-RADS v2023 update", href: "https://doi.org/10.1148/radiol.232007" },
    ],
  },
  // Not a society's reporting system: a proposal by its authors, published by the RSNA and endorsed by the SAR.
  bosniak: {
    bodies: ["Radiological Society of North America (RSNA)", "Society of Abdominal Radiology (SAR)"],
    marks: [],
    sources: [
      { label: "Bosniak v2019 (Silverman et al.)", href: "https://doi.org/10.1148/radiol.2019182646", copyright: "© RSNA, 2019" },
      { label: "Bosniak v2019 pictorial guide (Schieda et al.)", href: "https://doi.org/10.1148/rg.2021200160" },
    ],
  },
  perads: {
    bodies: [ACR],
    marks: [{ mark: "PE-RADS™", owner: ACR }],
    sources: [
      { label: "ACR PE-RADS", href: "https://www.acr.org/clinical-resources/clinical-tools-and-reference/reporting-and-data-systems/pe-rads" },
      { label: "PE-RADS v2026 (Koweek et al.)", href: "https://doi.org/10.1148/radiol.252721" },
    ],
  },
};

/** Citations for the two pages that score a nodule in all three systems. */
export const TIRADS_REFERENCE =
  "K-TIRADS — Ha EJ, et al. Korean J Radiol. 2021;22(12):2094-2123. ACR TI-RADS — Tessler FN, et al. J Am Coll Radiol. 2017;14(5):587-595. EU-TIRADS — Russ G, et al. Eur Thyroid J. 2017;6(5):225-237.";

const unique = (values: string[]) => [...new Set(values)];

/** The notice for one calculator, or for all of them on the index page. */
export function radsNotice(lang: string, slug?: string) {
  const entries = slug ? [RADS_NOTICE[slug]].filter(Boolean) : Object.values(RADS_NOTICE);
  const bodies = unique(entries.flatMap((entry) => entry.bodies));
  const marks = entries.flatMap((entry) => entry.marks);
  const owners = unique(marks.map((item) => item.owner));
  const ko = lang === "ko";

  const copyright = ko
    ? "분류 기준의 출처는 아래와 같으며, 원문의 저작권은 각 저자와 발행 기관에 있습니다."
    : "The criteria come from the sources below. Copyright in the originals remains with their authors and publishers.";
  const independent = ko
    ? "Aperivue가 독자적으로 만든 도구입니다."
    : "This is an independent tool made by Aperivue.";
  const [body] = bodies;
  let unofficial = "";
  if (bodies.length === 1) {
    unofficial = ko
      ? `${body}의 공식 도구가 아니며, 승인이나 공식적인 지지를 받지 않았습니다.`
      : `It is not an official tool of the ${body} and is not endorsed by it.`;
  } else if (bodies.length > 1) {
    unofficial = ko
      ? `다음 기관의 공식 도구가 아니며, 승인이나 공식적인 지지를 받지 않았습니다: ${bodies.join(", ")}.`
      : `It is not an official tool of, and is not endorsed by, any of the following: ${bodies.join(", ")}.`;
  }
  const trademarks = owners.map((owner) => {
    const names = marks.filter((item) => item.owner === owner).map((item) => item.mark);
    if (ko) return `${names.join(", ")}는 ${owner}의 상표입니다.`;
    return `${names.join(", ")} ${names.length > 1 ? "are trademarks" : "is a trademark"} of the ${owner}.`;
  });
  const others = ko
    ? "그 밖의 명칭과 상표는 각 권리자에게 있습니다."
    : "Other names and marks belong to their respective owners.";

  return {
    text: [copyright, independent, unofficial, ...trademarks, others].filter(Boolean).join(" "),
    sources: entries.flatMap((entry) => entry.sources),
  };
}
