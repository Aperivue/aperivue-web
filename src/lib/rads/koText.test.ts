import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RADS_KO_TEXT, koreanRadsText } from "./koText";
import { RADS_KO_ENGLISH } from "./koTextEnglish";
import {
  ACR_FEATURES,
  KTIRADS_EXTENSION_ADVICE,
  LYMPH_NODE_ADVICE,
  NODULE_LOCATIONS,
  scoreAcrTirads,
  scoreEutirads,
  scoreKtirads,
  type EutiradsComposition,
  type KtiradsComposition,
  type KtiradsEchogenicity,
} from "./tirads";
import {
  LUNG_NODULE_LOCATIONS,
  NODULE_TYPES,
  NO_SUSPICIOUS_FEATURES,
  PRIOR_CATEGORIES,
  SCAN_TYPES,
  SOLID_GREW_OPTIONS,
  SPECIAL_CATEGORIES,
  SUSPICIOUS_FEATURE_OPTIONS,
  scoreLungRads,
  sizeConflict,
} from "./lungrads";
import { readSizes } from "./measure";
import { DCE_OPTIONS, DWI_SCORES, PROSTATE_LEVELS, PROSTATE_SIDES, PROSTATE_ZONES, T2W_PZ_SCORES, T2W_TZ_SCORES, PIRADS_STAGING_ONLY, piradsSizeWarning, scorePirads } from "./pirads";
import * as li from "./lirads";
import * as or from "./orads";
import * as bi from "./birads";
import * as vi from "./virads";
import { VIRADS_LOCATIONS, VIRADS_MORPHOLOGY } from "@/app/[lang]/rads/virads/report/types";
import * as cad from "./cadrads";
import { numberError } from "@/app/[lang]/rads/cadrads/report/types";
import * as fl from "./fleischner";
import { FLEISCHNER_LOCATIONS, FLEISCHNER_SIZE_PROBLEMS } from "@/app/[lang]/rads/fleischner/report/types";
import * as cr from "./crads";
import { BENIGN_COLONIC_FINDINGS, COLON_SEGMENTS, MEASURED_ON, POLYP_SIZE_RANGE } from "@/app/[lang]/rads/crads/report/types";
import * as bo from "./bosniak";
import { BOSNIAK_SIZE_ERRORS } from "@/app/[lang]/rads/bosniak/report/form";
import { KIDNEY_LEVELS, KIDNEY_SIDES } from "@/app/[lang]/rads/bosniak/report/types";
import * as pe from "./perads";
import { PERADS_EXAMS, PERADS_SIGNS, RV_LV_ERRORS } from "@/app/[lang]/rads/perads/report/types";
import { PIRADS_INDICATIONS } from "@/app/[lang]/rads/pirads/report/types";
import { LIRADS_APPLICABLE_CONTEXTS, LIRADS_INDICATIONS } from "@/app/[lang]/rads/lirads/report/types";
import { ORADS_INDICATIONS, ORADS_LATERALITY } from "@/app/[lang]/rads/orads/report/types";
import { BIRADS_INDICATIONS } from "@/app/[lang]/rads/birads/report/types";
import { INDICATIONS, LN_FEATURES } from "@/app/[lang]/rads/tirads/report/types";
import { EU_WHY } from "@/app/[lang]/rads/tirads/sections/noduleRows";
import { LUNG_INDICATIONS } from "@/app/[lang]/rads/lungrads/report/types";

const RADS = "src/app/[lang]/rads";
const used = new Set<string>();
const add = (...texts: (string | undefined)[]) => texts.forEach((s) => s && used.add(s));

// Option lists
add(...Object.values(EU_WHY));
for (const f of ACR_FEATURES) add(...f.options.map((o) => o.label));
for (const o of [
  ...NODULE_LOCATIONS, ...INDICATIONS, ...LN_FEATURES, ...LUNG_NODULE_LOCATIONS,
  ...LUNG_INDICATIONS, ...PRIOR_CATEGORIES, ...SPECIAL_CATEGORIES,
]) add(o.label);
for (const o of [...NODULE_TYPES, ...SCAN_TYPES, ...SUSPICIOUS_FEATURE_OPTIONS]) add(o.label, o.desc);

// Every result the engines can return
const cm = [null, 0.3, 0.5, 0.7, 1.0, 1.2, 1.5, 1.8, 2.0, 2.3, 2.5, 3.0];
const bools = [false, true];
for (const size of cm) {
  for (const c of [0, 1, 2, 3]) for (const e of [0, 1, 2, 3]) for (const s of [0, 1])
    for (const m of [0, 2, 3]) for (const f of [0, 1, 2, 3]) {
      const r = scoreAcrTirads([[c], [e], [s], [m], [f]], size);
      add(r?.level, r?.fna, r?.followUp);
    }
  for (const comp of ["solid", "predominantly_solid", "predominantly_cystic", "comet_tail", "cystic", "spongiform"] as KtiradsComposition[])
    for (const echo of ["marked_hypo", "mild_hypo", "isoechoic", "hyperechoic"] as KtiradsEchogenicity[])
      for (const susp of bools) for (const calc of bools) {
        const r = scoreKtirads(comp, echo, { punctateEchogenicFoci: susp, nonparallelOrientation: false, irregularMargin: false }, calc, size);
        add(r?.level, r?.fna, r?.followUp, r?.pattern);
      }
  for (const comp of ["cystic", "spongiform", "solid_iso_hyper", "mildly_hypo", "markedly_hypo"] as EutiradsComposition[])
    for (const high of bools) {
      const r = scoreEutirads(comp, high, size);
      add(r?.level, r?.fna, r?.followUp);
    }
}
for (const special of SPECIAL_CATEGORIES) for (const type of NODULE_TYPES) for (const scan of SCAN_TYPES)
  for (const prior of PRIOR_CATEGORIES) for (const sizeMm of [3, 5, 7, 9, 20, 32]) for (const solid of [3, 5, 7, 9])
    for (const spiculation of bools) {
      const r = scoreLungRads({
        specialCategory: special.value, noduleType: type.value, scanType: scan.value, sizeMm,
        solidComponentMm: solid, priorCategory: prior.value,
        priorSizeMm: null, priorSolidMm: null, solidGrew: "yes", suspicious: { ...NO_SUSPICIOUS_FEATURES, spiculation }, significantFinding: false,
      });
      add(r?.level, r?.recommendation, r?.followUpInterval);
    }

// PI-RADS, LI-RADS, O-RADS and BI-RADS option lists. Abbreviations and bare numbers stay as they are.
const addWords = (...texts: (string | undefined)[]) => add(...texts.filter((s) => s && /[a-z]/.test(s)));
// The score itself is on the button; its definition stands beside it.
for (const o of [...T2W_PZ_SCORES, ...T2W_TZ_SCORES, ...DWI_SCORES]) addWords(o.label.split(" — ")[1]);
for (const o of [
  ...PROSTATE_ZONES, ...PROSTATE_SIDES, ...PROSTATE_LEVELS,
  ...DCE_OPTIONS, ...PIRADS_INDICATIONS,
  ...li.LIRADS_SEGMENTS, ...li.DIAGNOSTIC_QUALITY_OPTIONS, ...li.WASHOUT_OPTIONS, ...li.ANCILLARY_MALIGNANCY_OPTIONS,
  ...li.ANCILLARY_BENIGN_OPTIONS, ...LIRADS_APPLICABLE_CONTEXTS, ...LIRADS_INDICATIONS,
  ...or.US_LESION_TYPES, ...or.MENOPAUSAL_OPTIONS, ...or.COLOR_SCORES, ...or.CLASSIC_BENIGN_TYPES, ...or.MRI_LESION_TYPES,
  ...ORADS_INDICATIONS, ...ORADS_LATERALITY,
  ...bi.LATERALITY_OPTIONS, ...bi.BREAST_LOCATIONS, ...bi.DEPTHS,
  ...BIRADS_INDICATIONS,
]) addWords(o.label);
for (const o of [...li.CONTRAST_AGENTS, ...li.APHE_OPTIONS, ...li.LRM_FEATURE_OPTIONS]) addWords(o.label, o.desc);
for (const o of [...or.US_LESION_TYPES, ...or.MRI_LESION_TYPES, ...DCE_OPTIONS, ...PROSTATE_ZONES]) addWords(o.desc);
for (const mod of ["mammo", "us", "mri"] as const) {
  for (const f of bi.FINDINGS[mod]) addWords(f.label, f.desc);
  for (const f of [...bi.TISSUE_FIELDS[mod], ...bi.FINDINGS[mod].flatMap((x) => x.fields)])
    addWords(f.label, f.hint, ...f.options.flatMap((o) => [o.label, o.desc]));
  for (const c of bi.getCategories(mod)) addWords(c.button, c.level, c.malignancyRisk, c.management);
}
addWords(bi.CATEGORY_CONFLICT, "Choose the BI-RADS category. The calculator does not assign it.");
addWords("Size (mm)"); // built from the unit on the BI-RADS screen

// Every result of the PI-RADS, LI-RADS and O-RADS engines. Rationales can be built from the input,
// so they are checked through koreanRadsText below; the fixed ones also count as used entries.
const rationales = new Set<string>();
const addResult = (rationale: string | undefined, ...fixed: (string | undefined)[]) => {
  if (rationale) rationales.add(rationale);
  addWords(...fixed);
};
const scores = [null, 1, 2, 3, 4, 5];
for (const zone of ["pz", "tz"] as const) for (const t2w of scores) for (const dwi of [...scores, "X" as const])
  for (const dce of ["", "negative", "positive", "unavailable"] as const) {
    const r = scorePirads({ zone, t2w, dwi, dce });
    addResult(r?.rationale, r?.risk, r?.clinicalNote);
  }

const flags = <K extends string>(options: { key: K }[], on?: K) =>
  Object.fromEntries(options.map((o) => [o.key, o.key === on])) as Record<K, boolean>;
const lrmChoices = [undefined, ...li.LRM_FEATURE_OPTIONS.map((o) => o.key)];
for (const contrastAgent of ["eca", "hba"] as const) for (const diagnosticQuality of ["adequate", "nondiagnostic"] as const)
  for (const tumorInVein of bools) for (const benignity of ["", "definite", "probable"] as const)
    for (const aphe of ["none", "rim", "nonrim"] as const) for (const sizeMm of [8, 12.5, 25])
      for (const washout of ["none", "pvp", "delayed"] as const) for (const enhancingCapsule of bools)
        for (const thresholdGrowth of bools) for (const lrm of lrmChoices) for (const mal of bools) for (const ben of bools) {
          const r = li.scoreLirads({
            modality: "mri", contrastAgent, diagnosticQuality, tumorInVein, benignity, aphe, sizeMm, washout, enhancingCapsule, thresholdGrowth,
            lrm: flags(li.LRM_FEATURE_OPTIONS, lrm),
            ancillaryMalignancy: flags(li.ANCILLARY_MALIGNANCY_OPTIONS, mal ? "restrictedDiffusion" : undefined),
            ancillaryBenign: flags(li.ANCILLARY_BENIGN_OPTIONS, ben ? "sizeReduction" : undefined),
          });
          addResult(r?.rationale, r?.management);
        }

for (const lesionType of ["", ...or.US_LESION_TYPES.map((o) => o.value)] as or.UsLesionType[]) for (const menopausal of ["", "pre", "post"] as const)
  for (const cystContent of ["simple", "nonsimple"] as const) for (const sizeCm of [2.5, 5, 6, 12]) for (const physiologicType of ["follicle", "corpus_luteum"] as const) for (const innerWall of ["smooth", "irregular"] as const)
    for (const solidComponent of ["none", "present"] as const) for (const papillaryProjections of [1, 5]) for (const shadowing of ["", "present", "absent"] as const)
      for (const colorScore of [1, 2, 3, 4] as const) for (const { value: classicBenignType } of or.CLASSIC_BENIGN_TYPES) for (const ascitesNodules of bools) {
        const input: or.OradsUsInput = {
          lesionType, menopausal, sizeCm, physiologicType, innerWall, cystContent, solidComponent, papillaryProjections,
          outerContour: innerWall, shadowing, colorScore, classicBenignType, ascitesNodules,
        };
        const r = or.scoreOradsUs(input);
        if (!r) addWords(or.pendingOradsUs(input));
        addResult(r?.rationale, r?.riskCategory, r?.management, r?.note);
      }
for (const lesionType of ["", ...or.MRI_LESION_TYPES.map((o) => o.value)] as or.MriLesionType[]) for (const menopausal of ["", "pre", "post"] as const) for (const flag of ["present", "absent"] as const)
  for (const locularity of ["unilocular", "multilocular"] as const) for (const fluid of ["simple", "endometriotic", "hemorrhagic", "proteinaceous"] as const)
    for (const tic of ["low", "intermediate", "high", "no_dce"] as const) for (const nonDce of ["le_myometrium", "gt_myometrium"] as const)
      for (const peritonealImplants of bools) for (const sizeCm of [null, 2.5, 6]) for (const tubeFluid of ["simple", "nonsimple"] as const) {
        const input: or.OradsMriInput = {
          lesionType, menopausal, sizeCm, locularity, fluid, wallEnhancement: flag, tubeFluid, tubeWall: flag === "present" ? "thick" : "thin", cystWall: flag === "present" ? "thick" : "thin", fatEnhancingSolid: flag, darkT2Dwi: flag === "present", tic, nonDce, peritonealImplants,
        };
        const r = or.scoreOradsMri(input);
        if (!r) addWords(or.pendingOradsMri(input));
        addResult(r?.rationale, r?.riskCategory, r?.management, r?.note);
      }
for (const r of rationales) {
  if (r in RADS_KO_TEXT) add(r);
  for (const part of r.split(/(?<=\.) (?=Ancillary|Suspicious|Peritoneal)/)) if (part in RADS_KO_TEXT) add(part);
}

// VI-RADS: option lists and every result
for (const o of [...vi.VIRADS_SETTINGS, ...VIRADS_LOCATIONS, ...VIRADS_MORPHOLOGY]) add(o.label);
for (const o of [...vi.T2W_CATEGORIES, ...vi.DWI_CATEGORIES, ...vi.DCE_CATEGORIES]) addWords(o.label, o.desc);
const sequence = ["1", "2", "3", "4", "5", "unavailable"] as const;
for (const { value: setting } of vi.VIRADS_SETTINGS) for (const t2w of sequence) for (const dwi of sequence) for (const dce of sequence)
  for (const sizeMm of [null, 5, 25]) {
    const r = vi.scoreVirads({ setting, t2w, dwi, dce, sizeMm, diverticulum: true });
    add(r?.risk, ...(r?.notes ?? []));
    if (r?.rationale) {
      rationales.add(r.rationale);
      if (r.rationale in RADS_KO_TEXT) add(r.rationale);
    }
  }

// CAD-RADS: option lists, field errors and every result of the engine
for (const o of [
  ...cad.PRESENTATIONS, ...cad.STENOSES, ...cad.PLAQUE_VISUALS, ...cad.HRP_FEATURES, ...cad.ISCHEMIA_TESTS, ...cad.CTP_RESULTS, ...cad.ISCHEMIA_MISMATCHES,
]) addWords(o.label, o.desc);
for (const field of ["cac", "sis", "ctffr"] as const) add(numberError(field, "-1"));
add("Choose stable or acute chest pain to see the management considerations.");
add("With a stenosis of 0%, the category depends on whether there is any plaque. Choose no plaque or a P category.");
const CAD_TESTS = [["", null, ""], ["nondiagnostic", null, ""], ["ctffr", 0.7, ""], ["ctffr", 0.78, ""], ["ctffr", 0.9, ""], ["ctp", null, "none"], ["ctp", null, "fixed"], ["ctp", null, "reversible"], ["ctp", null, "borderline"]] as const;
for (const presentation of ["stable", "acute"] as const) for (const { value: stenosis } of cad.STENOSES)
  for (const nonDiagnosticSegment of ["no", "yes"] as const) for (const leftMain of ["no", "yes"] as const) for (const threeVessel of ["no", "yes"] as const)
    for (const high of bools) for (const exception of bools) for (const { value: plaqueVisual } of cad.PLAQUE_VISUALS) for (const [ischemiaTest, ctffr, ctp] of CAD_TESTS)
      for (const extra of [{}, { cac: 50 }, { cac: 1200 }, { sis: 0 }, { sis: 2 }, { ischemiaMismatch: "indeterminate" }] as const) {
        const input: cad.CadradsInput = {
          ...cad.EMPTY_CADRADS_INPUT, presentation, stenosis, nonDiagnosticSegment, leftMain, threeVessel, exception, plaqueVisual, ischemiaTest, ctffr, ctp,
          hrp: { positiveRemodeling: high, lowAttenuation: high, spottyCalcification: false, napkinRing: false }, ...extra,
        };
        const r = cad.scoreCadrads(input);
        add(...cad.cadradsConflicts(input));
        if (r?.management) add(r.management.interpretation, ...r.management.investigation, ...r.management.treatment, ...r.notes, ...r.checks);
      }

// Fleischner 2017: option lists and every result
for (const o of [...fl.APPLICABILITY_OPTIONS, ...fl.NODULE_COUNTS, ...fl.FLEISCHNER_NODULE_TYPES, ...FLEISCHNER_LOCATIONS]) add(o.label);
for (const o of fl.FLEISCHNER_RISKS) add(o.label, o.desc);
for (const { value: applicability } of fl.APPLICABILITY_OPTIONS) for (const { value: count } of fl.NODULE_COUNTS)
  for (const { value: type } of fl.FLEISCHNER_NODULE_TYPES) for (const { value: risk } of fl.FLEISCHNER_RISKS)
    for (const sizeMm of [4, 7, 12]) for (const solidMm of [3, 7, 10]) for (const otherSixMm of ["yes", "no"] as const)
      for (const suspicious of ["yes", "no"] as const) {
        const r = fl.scoreFleischner({ applicability, count, type, sizeMm, longMm: null, solidMm, risk, otherSixMm, suspicious });
        add(r?.action, r?.recommendation, r?.rationale, r?.note);
      }

for (const text of Object.values(FLEISCHNER_SIZE_PROBLEMS)) add(text);

// C-RADS: option lists and every result
for (const o of [...BENIGN_COLONIC_FINDINGS, ...COLON_SEGMENTS, ...MEASURED_ON, ...cr.CRADS_POLYPS, ...cr.CRADS_POLYP_COUNTS]) addWords(o.label);
for (const o of [...cr.CRADS_QUALITIES, ...cr.CRADS_MORPHOLOGIES, ...cr.CRADS_DIVERTICULAR, ...cr.CRADS_EXTRACOLONIC]) addWords(o.label, o.desc);
const yesNo = ["yes", "no"] as const;
for (const { value: quality } of cr.CRADS_QUALITIES) for (const malignantMass of yesNo) for (const { value: diverticular } of cr.CRADS_DIVERTICULAR)
  for (const { value: polyps } of cr.CRADS_POLYPS) for (const polypMm of [7, 12, 35]) for (const { value: polypCount } of cr.CRADS_POLYP_COUNTS)
    for (const { value: morphology } of cr.CRADS_MORPHOLOGIES) for (const grownC2a of yesNo) for (const subepithelial of yesNo)
      for (const { value: extracolonic } of cr.CRADS_EXTRACOLONIC) {
        const { colonic, extracolonic: e } = cr.scoreCrads({
          quality, malignantMass, diverticular, polyps, polypMm, polypCount, morphology, grownC2a, subepithelial, extracolonic,
        });
        add(colonic?.meaning, colonic?.management, ...(colonic?.rationale ?? []), ...(colonic?.notes ?? []), e ? `${e.meaning}.` : undefined, e?.management);
      }
add(POLYP_SIZE_RANGE, "Choose the extracolonic category as well.");

// Bosniak 2019: option lists and every result
for (const o of [
  ...KIDNEY_SIDES, ...KIDNEY_LEVELS, ...bo.BOSNIAK_EXAMS, ...bo.BOSNIAK_WALLS, ...bo.BOSNIAK_SEPTA_COUNTS, ...bo.BOSNIAK_SEPTA_THICKNESS,
]) addWords(o.label);
for (const o of [
  ...bo.BOSNIAK_APPLICABILITY, ...Object.values(bo.BOSNIAK_CONTENTS).flat(), ...bo.BOSNIAK_PROTRUSIONS,
  ...Object.values(bo.BOSNIAK_NONENHANCING_SEPTA).flat(), ...Object.values(bo.BOSNIAK_CALCIFICATIONS).flat(),
]) addWords(o.label, o.desc);
for (const { value: exam } of bo.BOSNIAK_EXAMS) {
  const kind = exam.startsWith("mri") ? "mri" : "ct";
  for (const { value: applicability } of bo.BOSNIAK_APPLICABILITY) for (const { value: contents } of bo.BOSNIAK_CONTENTS[exam])
    for (const { value: wall } of bo.BOSNIAK_WALLS) for (const { value: enhancingSepta } of bo.BOSNIAK_SEPTA_COUNTS)
      for (const { value: septaThickness } of bo.BOSNIAK_SEPTA_THICKNESS) for (const { value: nonenhancingSepta } of bo.BOSNIAK_NONENHANCING_SEPTA[kind])
        for (const { value: protrusion } of bo.BOSNIAK_PROTRUSIONS) for (const { value: calcification } of bo.BOSNIAK_CALCIFICATIONS[kind]) {
          const r = bo.scoreBosniak({
            exam, applicability, sizeMm: 40, contents, wall, enhancingSepta, septaThickness, nonenhancingSepta, protrusion, calcification,
          });
          add(r?.meaning, r?.management, ...(r?.rationale ?? []), ...(r?.notes ?? []));
        }
}
add(...Object.values(BOSNIAK_SIZE_ERRORS), "No follow-up needed.");

// PE-RADS: option lists and every result
for (const o of [...PERADS_EXAMS, ...PERADS_SIGNS, ...pe.PERADS_EXCEPTIONS]) addWords(o.label);
for (const o of [...pe.PERADS_LOCATIONS, ...pe.PERADS_QUALITIES, ...pe.PERADS_RV, ...pe.PERADS_THROMBUS]) addWords(o.label, o.desc);
for (const { value: location } of pe.PERADS_LOCATIONS) for (const { value: quality } of pe.PERADS_QUALITIES) for (const { value: exception } of pe.PERADS_EXCEPTIONS)
  for (const { value: rv } of pe.PERADS_RV) for (const { value: thrombus } of pe.PERADS_THROMBUS) for (const crossesPfo of ["", "yes", "no"] as const) {
    const r = pe.scorePerads({ location, quality, exception, rv, thrombus, crossesPfo });
    add(r?.meaning, ...(r?.rationale ?? []), ...(r?.management ?? []), ...(r?.investigations ?? []), ...(r?.notes ?? []));
  }
add(...Object.values(RV_LV_ERRORS));

// Text written in the components
add("One line", "Impression", "Full report", "Copied", "Copy failed", "Copy", "Copy one line", "Copy impression", "Copy full report", "Still needed:", "pt", "+ Add", "Why this category");
add("The report text appears here.", "The findings changed after you edited the impression.", "Sizes are in mm. Please check the value.");
for (const unit of ["mm", "cm"] as const) for (const max of [1, 2, 3])
  for (const text of ["0.9", "1,2", "5 mm", "5 cm", "<5", "0", "1 2 3 4"]) add(readSizes(text, unit, max).error);
for (const scanType of ["stable", "slow_growing", "growing"] as const) for (const now of [4, 8]) for (const before of [4, 5, 8]) for (const priorSolidMm of [null, 3, 9])
  add(sizeConflict({ noduleType: priorSolidMm ? "part_solid" : "solid", scanType, sizeMm: now, priorSizeMm: before, solidComponentMm: 3, priorSolidMm, solidGrew: "" }));
add(sizeConflict({ noduleType: "part_solid", scanType: "growing", sizeMm: 12, priorSizeMm: 9, solidComponentMm: 5, priorSolidMm: 5, solidGrew: "yes" }));
add("Passed a size threshold (Note 3)", KTIRADS_EXTENSION_ADVICE, LYMPH_NODE_ADVICE.ktirads.nodule, LYMPH_NODE_ADVICE.eutirads.nodule, PIRADS_STAGING_ONLY);
for (const o of SOLID_GREW_OPTIONS) add(o.label);
for (const dwi of [4, 5]) add(piradsSizeWarning({ zone: "pz", t2w: null, dwi }, dwi === 4 ? 20 : 10, false));
add("Grew less than 2 mm, past a size threshold (Note 3)");
add("LI-RADS does not apply to this patient, so no category is given.");
add("Sizes are in cm. Please check the value.");
const slugs = ["tirads", "lungrads", "pirads", "lirads", "orads", "birads", "virads", "cadrads", "fleischner", "crads", "bosniak", "perads"];
const WORKSPACE = "src/components/rads/workspace";
const files = readdirSync(WORKSPACE).map((f) => `${WORKSPACE}/${f}`).concat(slugs.flatMap((slug) => [
  ...readdirSync(`${RADS}/${slug}/sections`).map((f) => `${RADS}/${slug}/sections/${f}`),
  ...readdirSync(`${RADS}/${slug}`).filter((f) => f.endsWith(".tsx") && f !== "page.tsx").map((f) => `${RADS}/${slug}/${f}`),
]));
for (const file of files) {
  const src = readFileSync(file, "utf8");
  // Row definitions hold ids and display text; the text has a capital letter first or a space in it.
  if (file.endsWith("Rows.ts"))
    for (const m of src.matchAll(/"([^"\n]*)"/g)) if (/^[A-Z]| /.test(m[1])) addWords(m[1]);
  for (const m of src.matchAll(/\bt\(\s*(?:"([^"]+)"|'([^']+)')/g)) add(m[1] ?? m[2]);
  // Literals handed to a component that translates them, such as the rows of the workspace
  for (const m of src.matchAll(/\b(?:label|addLabel|title|placeholder|desc|hint|sub|whyLabel|pending)(?:=|: )"([^"]+)"/g)) addWords(m[1]);
  if (file.endsWith("NoduleDetailPanel.tsx"))
    for (const m of src.matchAll(/return "([^"]+)"/g)) add(m[1]);
}

const numbers = (s: string) => (s.match(/\d+(?:\.\d+)?/g) ?? []).sort();
const comparators = (s: string) => (s.match(/[≤≥<>]/g) ?? []).sort();

describe("Korean calculator text", () => {
  it("covers every string on the calculator screens", () => {
    expect([...used].filter((s) => !(s in RADS_KO_TEXT) && !RADS_KO_ENGLISH.includes(s))).toEqual([]);
  });

  it("has no entry that is no longer used", () => {
    expect([...Object.keys(RADS_KO_TEXT), ...RADS_KO_ENGLISH].filter((s) => !used.has(s))).toEqual([]);
  });

  it("lists a string once, as Korean or as English", () => {
    expect(RADS_KO_ENGLISH.filter((s) => s in RADS_KO_TEXT)).toEqual([]);
    expect(new Set(RADS_KO_ENGLISH).size).toBe(RADS_KO_ENGLISH.length);
  });

  it("keeps the comparators and numbers of the English text", () => {
    for (const [en, ko] of Object.entries(RADS_KO_TEXT)) {
      expect(comparators(ko), en).toEqual(comparators(en));
      expect(numbers(ko), en).toEqual(numbers(en));
    }
  });

  it("translates every rationale the engines build, with the same numbers and categories", () => {
    expect(rationales.size).toBeGreaterThan(200);
    for (const en of rationales) {
      const ko = koreanRadsText(en);
      expect(ko, en).toMatch(/[가-힣]|^(PZ|TZ), /);
      expect(ko, en).not.toMatch(/\b(with|and|without|regardless|present|upgraded|downgraded)\b/);
      expect(comparators(ko), en).toEqual(comparators(en));
      expect(numbers(ko), en).toEqual(numbers(en));
    }
  });
});
