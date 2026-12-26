import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as tra from "./liradsTra";
import * as us from "./liradsUs";
import { koreanLiradsExtText } from "./liradsExtKo";
import { koreanRadsText } from "./koText";

const texts = new Set<string>([us.US_AFP_DEFINITION]);
const add = (...xs: (string | null | undefined)[]) => xs.forEach((x) => x && texts.add(x));

const options: { label: string; desc?: string; reason?: string }[] = [
  ...tra.TRA_TREATMENTS.map((o) => ({ label: o.short })), ...tra.TRA_EXCLUSIONS, ...tra.TRA_MODALITIES, ...tra.MASSLIKE_OPTIONS, ...tra.CHANGE_OPTIONS,
  ...us.US_POPULATIONS, ...us.US_OBSERVATIONS, ...us.US_FOLLOW_UPS, ...us.US_VIS_SCORES, ...us.US_VIS_C_CONTEXTS, ...us.US_AFP_OPTIONS,
];
for (const o of options) add(o.label, o.desc, o.reason);

for (const treatment of ["rfa", "sbrt"] as const) for (const { value: enhancement } of tra.MASSLIKE_OPTIONS)
  for (const { value: change } of tra.CHANGE_OPTIONS) for (const feature of ["absent", "new_or_increased"] as const) {
    const r = tra.scoreTra({
      treatment, enhancement, change, exclusion: "", combinedSystemic: true, modality: "mri_eca",
      diffusionRestriction: feature, t2Hyperintensity: "", applyUpgrade: true,
    });
    if (r?.kind === "category") add(r.rationale, r.management, r.note);
  }
for (const population of ["high_risk", "not_high_risk"] as const) for (const { value: observation } of us.US_OBSERVATIONS)
  for (const sizeMm of [8, 15]) for (const newThrombus of [false, true]) for (const { value: followUp } of us.US_FOLLOW_UPS)
    for (const vis of ["A", "C"] as const) for (const visCContext of ["", ...us.US_VIS_C_CONTEXTS.map((o) => o.value)] as us.UsVisCContext[])
      for (const { value: afp } of us.US_AFP_OPTIONS) {
        const r = us.scoreUsSurveillance({ population, observation, sizeMm, newThrombus, followUp, vis, visCContext, afp });
        if (r?.kind === "category") add(r.rationale, r.management, r.level);
        else add(r?.reason);
      }

// Text written in the rows and in the components: a capital letter or "+ " first, or a full sentence
const PAGES = "src/app/[lang]/rads/lirads";
for (const file of [
  "treatment-response/sections/lesionRows.ts", "treatment-response/TreatmentResponseCalculator.tsx",
  "us-surveillance/sections/examRows.ts", "us-surveillance/UsSurveillanceCalculator.tsx",
]) {
  const src = readFileSync(`${PAGES}/${file}`, "utf8").replace(/^(import|\} from) .*$/gm, "");
  for (const m of src.matchAll(/"((?:[A-Z]|\+ |e\.g\.)[^"\n]*)"/g)) if (!m[1].endsWith(" ")) add(m[1]);
}
add("Sizes are in mm. Please check the value.", "Not known");

const TERMS = /^(CT|AFP|MRI, .*|VIS-[ABC]|[A-Z][A-Z-]+|cTACE|Negative|Subthreshold|Positive|Observation|Visualization|Segment|Parenchymal distortion|Cryoablation|Modality|Masslike enhancement|Diffusion restriction|Mild-moderate T2 hyperintensity|C)$/;
const count = (s: string, re: RegExp) => (s.match(re) ?? []).sort();
// Counting words are spelled out in English and may be figures or words in Korean, so only figures are compared.
const figures = (s: string) => count(s.replace(/3 to 6/g, "3–6"), /\d+/g);

describe("Korean text of the LI-RADS extensions", () => {
  it.each([...texts])("covers: %s", (en) => {
    const ko = koreanRadsText(koreanLiradsExtText(en));
    if (!TERMS.test(en)) expect(ko).toMatch(/[가-힣]/);
    expect(ko).not.toContain("Upgraded");
    expect(count(ko, /[≤≥<>]/g)).toEqual(count(en, /[≤≥<>]/g));
    expect(figures(ko)).toEqual(figures(en));
  });
});
