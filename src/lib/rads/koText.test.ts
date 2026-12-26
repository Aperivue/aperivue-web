import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RADS_KO_TEXT } from "./koText";
import {
  ACR_FEATURES,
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
  SPECIAL_CATEGORIES,
  SUSPICIOUS_FEATURE_OPTIONS,
  scoreLungRads,
} from "./lungrads";
import { INDICATIONS, LN_FEATURES } from "@/app/[lang]/rads/tirads/report/types";
import { LUNG_INDICATIONS } from "@/app/[lang]/rads/lungrads/report/types";

const RADS = "src/app/[lang]/rads";
const used = new Set<string>();
const add = (...texts: (string | undefined)[]) => texts.forEach((s) => s && used.add(s));

// Option lists
for (const f of ACR_FEATURES) add(f.name, f.description, ...f.options.map((o) => o.label));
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
  for (const comp of ["solid", "predominantly_solid", "predominantly_cystic", "cystic", "spongiform"] as KtiradsComposition[])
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
        suspicious: { ...NO_SUSPICIOUS_FEATURES, spiculation }, significantFinding: false,
      });
      add(r?.level, r?.recommendation, r?.followUpInterval);
    }

// Text written in the components
const files = ["tirads", "lungrads"].flatMap((slug) => [
  ...readdirSync(`${RADS}/${slug}/sections`).map((f) => `${RADS}/${slug}/sections/${f}`),
  ...readdirSync(`${RADS}/${slug}`).filter((f) => f.endsWith(".tsx") && f !== "page.tsx").map((f) => `${RADS}/${slug}/${f}`),
]);
const unquote = (s: string) => s.replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
for (const file of files) {
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(/\bt\(\s*(?:"([^"]+)"|'([^']+)')/g)) add(m[1] ?? m[2]);
  if (file.endsWith("NoduleDetailPanel.tsx"))
    for (const m of src.matchAll(/return "([^"]+)"/g)) add(m[1]);
  if (file.endsWith("ControlledCalculators.tsx"))
    for (const m of src.matchAll(/\b(?:legend=|desc=|label: |desc: |text=|text=\{composition \? |results\." : )"([^"]+)"/g)) add(unquote(m[1]));
}

const numbers = (s: string) => (s.match(/\d+(?:\.\d+)?/g) ?? []).sort();
const comparators = (s: string) => (s.match(/[≤≥<>]/g) ?? []).sort();

describe("Korean calculator text", () => {
  it("covers every string on the TI-RADS and Lung-RADS screens", () => {
    expect([...used].filter((s) => !(s in RADS_KO_TEXT))).toEqual([]);
  });

  it("has no entry that is no longer used", () => {
    expect(Object.keys(RADS_KO_TEXT).filter((s) => !used.has(s))).toEqual([]);
  });

  it("keeps the comparators and numbers of the English text", () => {
    for (const [en, ko] of Object.entries(RADS_KO_TEXT)) {
      expect(comparators(ko), en).toEqual(comparators(en));
      expect(numbers(ko), en).toEqual(numbers(en));
    }
  });
});
