import type { RadsRow } from "@/components/rads/workspace/types";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { keepShown } from "@/components/rads/workspace/keepShown";
import {
  CLASSIC_BENIGN_TYPES,
  COLOR_SCORES,
  MENOPAUSAL_OPTIONS,
  MRI_LESION_TYPES,
  MRI_WALL_ENHANCEMENT_RELEVANT,
  US_LESION_TYPES,
  type Menopausal,
  type OradsSystem,
  type Presence,
} from "@/lib/rads/orads";
import type { MriLesionFields, OradsLesion, UsLesionFields } from "../report/types";

// Option lists for descriptors that the engine does not ship as lists.
const LATERALITY = [
  { value: "right", label: "Right" },
  { value: "left", label: "Left" },
  { value: "midline", label: "Midline / cul-de-sac" },
];
const PHYSIOLOGIC = [
  { value: "follicle", label: "Follicle" },
  { value: "corpus_luteum", label: "Corpus luteum" },
];
const INNER_WALL = [
  { value: "smooth", label: "Smooth" },
  { value: "irregular", label: "Irregular (wall/septal projection < 3 mm)" },
];
const CYST_CONTENT = [
  { value: "simple", label: "Simple (anechoic)" },
  { value: "nonsimple", label: "Non-simple (internal echoes / incomplete septations)" },
];
const SOLID_COMPONENT = [
  { value: "none", label: "No solid component" },
  { value: "present", label: "Solid component present (protrudes ≥ 3 mm)" },
];
const OUTER_CONTOUR = [
  { value: "smooth", label: "Smooth" },
  { value: "irregular", label: "Irregular" },
];
const LOCULARITY = [
  { value: "unilocular", label: "Unilocular" },
  { value: "multilocular", label: "Multilocular" },
];
const FLUID = [
  { value: "simple", label: "Simple fluid" },
  { value: "endometriotic", label: "Endometriotic (T2 shading)" },
  { value: "hemorrhagic", label: "Hemorrhagic" },
  { value: "proteinaceous", label: "Proteinaceous / mucinous" },
];
const SHADOWING = [
  { value: "present", label: "Shadowing" },
  { value: "absent", label: "No shadowing" },
];
const WALL_ENHANCEMENT = [
  { value: "absent", label: "No wall enhancement" },
  { value: "present", label: "Smooth wall enhancement" },
];
const FAT_SOLID = [
  { value: "absent", label: "None, or minimal in a Rokitansky nodule" },
  { value: "present", label: "Large volume" },
];
const TUBE_FLUID = [
  { value: "simple", label: "Simple fluid" },
  { value: "nonsimple", label: "Non-simple fluid" },
];
const TUBE_WALL = [
  { value: "thin", label: "Thin, smooth" },
  { value: "thick", label: "Thick, smooth" },
];
const TIC = [
  { value: "low", label: "Low risk" },
  { value: "intermediate", label: "Intermediate risk" },
  { value: "high", label: "High risk" },
  { value: "no_dce", label: "DCE / TIC not available" },
];
const NON_DCE = [
  { value: "le_myometrium", label: "Enhances ≤ myometrium at 30–40 s" },
  { value: "gt_myometrium", label: "Enhances > myometrium at 30–40 s" },
];

const short = <V extends string>(options: readonly { value: V; label: string }[]) =>
  options.map(({ value, label }) => ({ value, label }));

/** Input rows of one lesion, after the menopausal status, which belongs to the patient. */
export function lesionRows(
  l: OradsLesion,
  system: OradsSystem,
  patient: { menopausal: Menopausal; set: (menopausal: Menopausal) => void },
  update: (patch: Partial<Pick<OradsLesion, "laterality" | "sizeCm">>) => void,
  updateUs: (patch: Partial<UsLesionFields>) => void,
  updateMri: (patch: Partial<MriLesionFields>) => void,
  size: SizeCheck,
): RadsRow[] {
  const physiologic = (system === "mri" ? l.mri : l.us).lesionType === "physiologic";
  return [
    {
      kind: "choice", id: "menopausal", label: "Menopausal status", options: MENOPAUSAL_OPTIONS, required: physiologic,
      value: patient.menopausal, onChange: (v) => patient.set(v as Menopausal),
    },
    {
      kind: "choice", id: "laterality", label: "Laterality", options: LATERALITY, value: l.laterality,
      onChange: (laterality) => update({ laterality }),
    },
    {
      kind: "text", id: "size", label: "Size (cm)", placeholder: "largest diameter", value: l.sizeCm, ...size,
      required: system === "us" && sizeDecides(l.us), onChange: (sizeCm) => update({ sizeCm }),
    },
    ...(system === "us" ? usRows(l.us, updateUs) : mriRows(l.mri, updateMri)),
  ];
}

/** The US score of these lesions changes with the size. */
function sizeDecides(u: UsLesionFields): boolean {
  if (u.lesionType === "classic_benign")
    return CLASSIC_BENIGN_TYPES.some((c) => c.value === u.classicBenignType && !c.extraovarian);
  return isCyst(u) && u.solidComponent === "none" && u.innerWall === "smooth" && !(u.lesionType === "multilocular" && u.colorScore === "4");
}

/** The US findings without answers to questions that are not on the screen. */
export const shownUs = (us: UsLesionFields, blank: UsLesionFields) =>
  keepShown(us, blank, (u) => usRows(u, () => {}), {
    physiologic: ["physiologicType"], classic: ["classicBenignType"], solid: ["solidComponent"], papillary: ["papillaryProjections"],
    wall: ["innerWall"], content: ["cystContent"], contour: ["outerContour"], color: ["colorScore"], shadowing: ["shadowing"],
  });

export const shownMri = (mri: MriLesionFields, blank: MriLesionFields) =>
  keepShown(mri, blank, (m) => mriRows(m, () => {}), {
    locularity: ["locularity"], fluid: ["fluid"], wallEnhancement: ["wallEnhancement"], fatEnhancingSolid: ["fatEnhancingSolid"],
    tubeFluid: ["tubeFluid"], tubeWall: ["tubeWall"], cystWall: ["cystWall"],
    darkT2Dwi: ["darkT2Dwi"], tic: ["tic"], nonDce: ["nonDce"],
  });

/** A count is digits only: "3-4" or "<4" could be read on either side of the cutoff. */
export const countError = (text: string) => (/^\s*\d*\s*$/.test(text) ? undefined : "Type one whole number.");

const isCyst = (u: UsLesionFields) => ["unilocular", "bilocular", "multilocular"].includes(u.lesionType);

function usRows(u: UsLesionFields, update: (patch: Partial<UsLesionFields>) => void): RadsRow[] {
  const rows: RadsRow[] = [
    {
      kind: "choice", id: "type", label: "Lesion type", options: short(US_LESION_TYPES), required: !u.ascitesNodules, value: u.lesionType,
      hint: US_LESION_TYPES.find((o) => o.value === u.lesionType)?.desc,
      onChange: (v) => update({ lesionType: v as UsLesionFields["lesionType"] }),
    },
  ];
  if (u.lesionType === "physiologic") {
    rows.push({
      kind: "choice", id: "physiologic", label: "Physiologic type", options: PHYSIOLOGIC, required: true, value: u.physiologicType,
      onChange: (v) => update({ physiologicType: v as UsLesionFields["physiologicType"] }),
    });
  }
  if (u.lesionType === "classic_benign") {
    rows.push({
      kind: "choice", id: "classic", label: "Classic benign lesion", options: short(CLASSIC_BENIGN_TYPES), required: true,
      value: u.classicBenignType, onChange: (v) => update({ classicBenignType: v as UsLesionFields["classicBenignType"] }),
    });
  }
  const cyst = isCyst(u);
  if (cyst) {
    rows.push({
      kind: "choice", id: "solid", label: "Solid component", options: SOLID_COMPONENT, required: true, value: u.solidComponent,
      onChange: (v) => update({ solidComponent: v as UsLesionFields["solidComponent"] }),
    });
  }
  if (u.lesionType === "unilocular" && u.solidComponent === "present") {
    rows.push({
      kind: "text", id: "papillary", error: countError(u.papillaryProjections), label: "Papillary projections (count)", placeholder: "e.g. 2", required: true,
      value: u.papillaryProjections,
      hint: "≥ 4 papillary projections → O-RADS 5; fewer (or a non-pp solid component) → O-RADS 4.",
      onChange: (papillaryProjections) => update({ papillaryProjections }),
    });
  }
  if (cyst && u.solidComponent === "none") {
    rows.push({
      kind: "choice", id: "wall", label: "Inner wall / septation(s)", options: INNER_WALL, required: true, value: u.innerWall,
      onChange: (v) => update({ innerWall: v as UsLesionFields["innerWall"] }),
    });
  }
  if (u.lesionType === "unilocular" && u.solidComponent === "none") {
    rows.push({
      kind: "choice", id: "content", label: "Cyst content", options: CYST_CONTENT, value: u.cystContent,
      onChange: (v) => update({ cystContent: v as UsLesionFields["cystContent"] }),
    });
  }
  if (u.lesionType === "solid") {
    rows.push({
      kind: "choice", id: "contour", label: "Outer contour", options: OUTER_CONTOUR, required: true, value: u.outerContour,
      onChange: (v) => update({ outerContour: v as UsLesionFields["outerContour"] }),
    });
  }
  const showColor =
    (cyst && u.solidComponent === "present" && u.lesionType !== "unilocular") ||
    (u.lesionType === "multilocular" && u.solidComponent === "none" && u.innerWall === "smooth") ||
    (u.lesionType === "solid" && u.outerContour === "smooth");
  if (showColor) {
    rows.push({
      kind: "choice", id: "color", label: "Color score (vascularity)", required: true, value: u.colorScore,
      options: COLOR_SCORES.map((o) => ({ value: String(o.value), label: o.label })),
      onChange: (colorScore) => update({ colorScore }),
    });
  }
  if (u.lesionType === "solid" && u.outerContour === "smooth" && (u.colorScore === "2" || u.colorScore === "3")) {
    rows.push({
      kind: "choice", id: "shadowing", label: "Shadowing (diffuse/broad)", options: SHADOWING, required: true, value: u.shadowing,
      onChange: (v) => update({ shadowing: v as Presence }),
    });
  }
  rows.push(peritoneum("Ascites and/or peritoneal nodules (not otherwise explained)", u.ascitesNodules,
    (ascitesNodules) => update({ ascitesNodules })));
  return rows;
}

function mriRows(m: MriLesionFields, update: (patch: Partial<MriLesionFields>) => void): RadsRow[] {
  const toggles =
    m.lesionType === "solid_tissue"
      ? [{
          id: "darkT2Dwi", label: "Solid tissue homogeneously dark on T2 AND high-b DWI (fibrous)", checked: m.darkT2Dwi,
          onChange: () => update({ darkT2Dwi: !m.darkT2Dwi }),
        }]
      : [];
  const rows: RadsRow[] = [
    {
      kind: "choice", id: "type", label: "Lesion type", options: short(MRI_LESION_TYPES), required: !m.peritonealImplants, value: m.lesionType,
      hint: m.lesionType === "physiologic"
        ? "Follicle, corpus luteum, or hemorrhagic cyst ≤ 3 cm before menopause. A normal postmenopausal ovary is scored as no adnexal lesion."
        : MRI_LESION_TYPES.find((o) => o.value === m.lesionType)?.desc,
      toggles, onChange: (v) => update({ lesionType: v as MriLesionFields["lesionType"] }),
    },
  ];
  if (m.lesionType === "cystic_no_solid") {
    rows.push({
      kind: "choice", id: "locularity", label: "Locularity", options: LOCULARITY, required: true, value: m.locularity,
      onChange: (v) => update({ locularity: v as MriLesionFields["locularity"] }),
    });
    if (m.locularity === "unilocular") {
      rows.push({
        kind: "choice", id: "fluid", label: "Fluid content", options: FLUID, required: true, value: m.fluid,
        onChange: (v) => update({ fluid: v as MriLesionFields["fluid"] }),
      });
      if (MRI_WALL_ENHANCEMENT_RELEVANT.includes(m.fluid)) {
        rows.push({
          kind: "choice", id: "wallEnhancement", label: "Wall enhancement", options: WALL_ENHANCEMENT, required: true, value: m.wallEnhancement,
          onChange: (v) => update({ wallEnhancement: v as Presence }),
        });
      }
    }
  }
  if (m.lesionType === "fallopian_tube") {
    rows.push({
      kind: "choice", id: "tubeFluid", label: "Fluid content", options: TUBE_FLUID, required: true, value: m.tubeFluid,
      onChange: (v) => update({ tubeFluid: v as MriLesionFields["tubeFluid"] }),
    }, {
      kind: "choice", id: "tubeWall", label: "Wall / endosalpingeal folds", options: TUBE_WALL, required: true, value: m.tubeWall,
      onChange: (v) => update({ tubeWall: v as MriLesionFields["tubeWall"] }),
    });
  }
  if (m.lesionType === "paraovarian") {
    rows.push({
      kind: "choice", id: "cystWall", label: "Cyst wall", options: TUBE_WALL, required: true, value: m.cystWall,
      onChange: (v) => update({ cystWall: v as MriLesionFields["cystWall"] }),
    });
  }
  if (m.lesionType === "fat") {
    rows.push({
      kind: "choice", id: "fatEnhancingSolid", label: "Enhancing solid tissue", options: FAT_SOLID, required: true, value: m.fatEnhancingSolid,
      onChange: (v) => update({ fatEnhancingSolid: v as Presence }),
    });
  }
  if (m.lesionType === "solid_tissue" && !m.darkT2Dwi) {
    rows.push({
      kind: "choice", id: "tic", label: "Time-intensity curve", options: TIC, required: true, value: m.tic,
      onChange: (v) => update({ tic: v as MriLesionFields["tic"] }),
    });
    if (m.tic === "no_dce") {
      rows.push({
        kind: "choice", id: "nonDce", label: "Enhancement vs myometrium (no DCE)", options: NON_DCE, required: true, value: m.nonDce,
        onChange: (v) => update({ nonDce: v as MriLesionFields["nonDce"] }),
      });
    }
  }
  rows.push(peritoneum("Peritoneal / mesenteric / omental nodularity or irregular thickening", m.peritonealImplants,
    (peritonealImplants) => update({ peritonealImplants })));
  return rows;
}

function peritoneum(label: string, checked: boolean, set: (checked: boolean) => void): RadsRow {
  return {
    kind: "multi", id: "peritoneum", label: "Peritoneum", options: [{ value: "present", label }],
    values: checked ? ["present"] : [], onToggle: () => set(!checked),
  };
}
