import type { RadsRow } from "@/components/rads/workspace/types";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { keepShown } from "@/components/rads/workspace/keepShown";
import type { EutiradsComposition, TiradsSystem } from "@/lib/rads/tirads";
import {
  EMPTY_COMPARE_INPUT,
  applicableFindings,
  neededFindings,
  toggleFocus,
  type CompareFocus,
  type CompareInput,
} from "@/lib/rads/tiradsCompare";
import type { ReportNodule } from "../report/types";

export const LOCATIONS = [
  { value: "right_upper", label: "R upper" },
  { value: "right_mid", label: "R mid" },
  { value: "right_lower", label: "R lower" },
  { value: "left_upper", label: "L upper" },
  { value: "left_mid", label: "L mid" },
  { value: "left_lower", label: "L lower" },
  { value: "isthmus", label: "Isthmus" },
  { value: "pyramidal", label: "Pyramidal lobe" },
];

const COMPOSITIONS = [
  { value: "solid", label: "Solid" },
  { value: "almost_solid", label: "Almost completely solid", desc: "cystic < 10%" },
  { value: "predominantly_solid", label: "Predominantly solid", desc: "cystic ≤ 50%" },
  { value: "predominantly_cystic", label: "Predominantly cystic", desc: "cystic > 50%" },
  { value: "almost_cystic", label: "Almost completely cystic" },
  { value: "cyst", label: "Pure cyst" },
  { value: "spongiform", label: "Spongiform" },
];

const ANECHOIC = { value: "anechoic", label: "Anechoic" };
const ECHOGENICITIES = [
  { value: "hyperechoic", label: "Hyperechoic" },
  { value: "isoechoic", label: "Isoechoic" },
  { value: "mild_hypo", label: "Mildly hypoechoic", desc: "brighter than neck muscles" },
  { value: "muscle_level", label: "Similar to neck muscles" },
  { value: "marked_hypo", label: "Darker than neck muscles" },
];

const SHAPES = [
  { value: "oval", label: "Oval, wider-than-tall" },
  { value: "taller", label: "Taller-than-wide" },
  { value: "other_non_oval", label: "Other non-oval shape" },
];

/** ACR shape with 0 points, for a round or other non-oval nodule. */
export const NOT_TALLER = "Not taller-than-wide";

const MARGINS = [
  { value: "smooth", label: "Smooth" },
  { value: "ill_defined", label: "Ill-defined" },
  { value: "irregular", label: "Irregular", desc: "lobulated, spiculated" },
];

const FOCI = [
  { value: "none", label: "None", desc: "or large comet-tail artifacts only" },
  { value: "macro", label: "Macrocalcification" },
  { value: "rim", label: "Rim calcification" },
  { value: "punctate", label: "Punctate echogenic foci" },
];

/** Reason for the EU-TIRADS category. Any high-suspicion feature counts like marked hypoechogenicity. */
export const EU_WHY: Record<EutiradsComposition, string> = {
  cystic: "Pure cyst",
  spongiform: "Spongiform",
  solid_iso_hyper: "Isoechoic or hyperechoic, no high-suspicion feature",
  mildly_hypo: "Hypoechoic tissue, no high-suspicion feature",
  markedly_hypo: "High-suspicion feature: non-oval shape, irregular margin, microcalcification or marked hypoechogenicity",
};

/** Input rows of one nodule. `size` tells how the typed size was read. */
export function noduleRows(
  nodule: ReportNodule,
  system: TiradsSystem,
  update: (patch: Partial<ReportNodule>) => void,
  size: SizeCheck,
): RadsRow[] {
  const f = applicableFindings(nodule.findings);
  const set = (patch: Partial<CompareInput>) => update({ findings: { ...f, ...patch } });
  /** "" from a row means that the option was cleared. */
  const pick = (key: "composition" | "echogenicity" | "shape" | "margin") => (value: string) =>
    set({ [key]: value || null });

  const needs = neededFindings(f);
  const cystic = ["almost_cystic", "predominantly_cystic", "predominantly_solid"].includes(f.composition ?? "");
  const usesK = system === "ktirads";
  const acr = system === "acr";
  // K-TIRADS assigns these two without the other findings.
  const settled = usesK && (f.entirelyCalcified || f.intracysticCometTail);

  const rows: RadsRow[] = [
    {
      kind: "choice", id: "location", label: "Location", options: LOCATIONS, value: nodule.location,
      onChange: (v) => update({ location: v as ReportNodule["location"] }),
    },
    {
      kind: "text", id: "size", label: "Size (cm)", placeholder: "e.g. 1.6 or 1.6 1.2 1.1", value: nodule.size,
      onChange: (text) => update({ size: text }), ...size,
    },
    {
      kind: "choice", id: "composition", label: "Composition", options: COMPOSITIONS, required: true,
      value: f.composition ?? "", onChange: pick("composition"),
      hint: f.composition ? undefined
        : acr ? "If calcification hides the composition, choose solid."
        : usesK ? "Without a discrete nodule, extensive punctate echogenic foci in the parenchyma or a diffusely infiltrative lesion counts as K-TIRADS 4. Describe it under Other Findings."
        : undefined,
      toggles: [
        ...(cystic
          ? [{
              id: "cometTail", label: "Intracystic echogenic foci with comet-tail (K-TIRADS)", checked: !!f.intracysticCometTail,
              onChange: () => set({ intracysticCometTail: !f.intracysticCometTail, entirelyCalcified: false }),
            }]
          : []),
        ...(f.composition && f.composition !== "cyst" && (usesK || f.entirelyCalcified || f.foci.includes("macro"))
          ? [{
              id: "calcified", label: "Entirely calcified nodule (K-TIRADS)", checked: !!f.entirelyCalcified,
              onChange: () => set({ entirelyCalcified: !f.entirelyCalcified, intracysticCometTail: false }),
            }]
          : []),
      ],
    },
  ];
  if (settled || (f.composition && !needs.echo)) return rows;

  rows.push({
    kind: "choice", id: "echogenicity", label: "Echogenicity",
    options: acr && f.composition === "almost_cystic" ? [ANECHOIC, ...ECHOGENICITIES] : ECHOGENICITIES,
    required: true, value: f.echogenicity ?? "", onChange: pick("echogenicity"),
    hint: cystic
      ? "Rate the solid part."
      : acr && !f.echogenicity ? "If calcification hides it, choose isoechoic." : undefined,
    toggles: needs.mixedEcho
      ? [{
          id: "mixedEcho", label: "Some hypoechoic tissue (EU-TIRADS)", checked: f.someHypoechoicTissue,
          onChange: () => set({ someHypoechoicTissue: !f.someHypoechoicTissue }),
        }]
      : [],
  });
  if (f.composition && f.echogenicity && !needs.features) return rows;
  // ACR and EU-TIRADS need nothing more for a spongiform nodule.
  if (f.composition === "spongiform" && !usesK) return rows;

  rows.push(
    { kind: "choice", id: "shape", label: "Shape", options: SHAPES, required: true, value: f.shape ?? "", onChange: pick("shape") },
    {
      kind: "choice", id: "margin", label: "Margin", options: MARGINS, required: !f.extrathyroidal || !acr,
      value: f.margin ?? "", onChange: pick("margin"),
      hint: acr && !f.margin ? "If the margin cannot be determined, choose ill-defined." : undefined,
      toggles: [{
        id: "extrathyroidal", label: "Extra-thyroidal extension", checked: !!f.extrathyroidal,
        onChange: () => set({ extrathyroidal: !f.extrathyroidal }),
      }],
    },
    {
      kind: "multi", id: "foci", label: "Echogenic foci", options: FOCI, required: true, values: f.foci,
      onToggle: (v) => set({ foci: toggleFocus(f.foci, v as CompareFocus) }),
    },
  );
  return rows;
}

/** The findings without answers to questions that are not on the screen. */
export function shownFindings(nodule: ReportNodule, system: TiradsSystem): CompareInput {
  return keepShown(
    applicableFindings(nodule.findings),
    { ...EMPTY_COMPARE_INPUT, extrathyroidal: false, entirelyCalcified: false, intracysticCometTail: false },
    (findings) => noduleRows({ ...nodule, findings }, system, () => {}, {}),
    {
      echogenicity: ["echogenicity"], mixedEcho: ["someHypoechoicTissue"], shape: ["shape"], margin: ["margin"],
      extrathyroidal: ["extrathyroidal"], foci: ["foci"], cometTail: ["intracysticCometTail"], calcified: ["entirelyCalcified"],
    },
  );
}
