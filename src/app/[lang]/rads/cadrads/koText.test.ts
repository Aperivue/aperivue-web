import { expect, it } from "vitest";
import * as cad from "@/lib/rads/cadrads";
import { CADRADS_KO, CADRADS_KO_ENGLISH } from "./koText";

const used = new Set<string>();
const add = (...s: (string | undefined)[]) => s.forEach((x) => x && used.add(x));

for (const o of [
  ...cad.PRESENTATIONS, ...cad.STENOSES, ...cad.PLAQUE_VISUALS, ...cad.HRP_FEATURES, ...cad.ISCHEMIA_TESTS, ...cad.CTP_RESULTS, ...cad.ISCHEMIA_MISMATCHES,
]) add(o.label, o.desc);

const bools = [false, true];
for (const presentation of ["stable", "acute"] as const) for (const { value: stenosis } of cad.STENOSES)
  for (const nonDiagnosticSegment of ["no", "yes"] as const) for (const leftMain of ["no", "yes"] as const) for (const threeVessel of ["no", "yes"] as const)
    for (const over90 of bools) for (const high of bools) for (const exception of bools) for (const { value: plaqueVisual } of cad.PLAQUE_VISUALS)
      for (const test of [["", null, ""], ["nondiagnostic", null, ""], ["ctffr", 0.7, ""], ["ctffr", 0.78, ""], ["ctffr", 0.9, ""], ["ctp", null, "none"], ["ctp", null, "reversible"], ["ctp", null, "borderline"]] as const) {
        const r = cad.scoreCadrads({
          ...cad.EMPTY_CADRADS_INPUT, presentation, stenosis, nonDiagnosticSegment, leftMain, threeVessel, over90, exception, plaqueVisual,
          hrp: { positiveRemodeling: high, lowAttenuation: high, spottyCalcification: false, napkinRing: false },
          ischemiaTest: test[0], ctffr: test[1], ctp: test[2],
        });
        if (r) add(r.management!.interpretation, ...r.management!.investigation, ...r.management!.treatment, ...r.notes);
      }

it("covers every string of the engine and option lists, with no entry left over", () => {
  const known = [...Object.keys(CADRADS_KO), ...CADRADS_KO_ENGLISH];
  expect([...used].filter((s) => !known.includes(s))).toEqual([]);
  expect(known.filter((s) => !used.has(s))).toEqual([]);
  expect(new Set(known).size).toBe(known.length);
});

it("keeps the numbers and comparators of the English text", () => {
  const marks = (s: string) => (s.match(/\d+(?:\.\d+)?|[≤≥<>]/g) ?? []).sort();
  for (const [en, ko] of Object.entries(CADRADS_KO)) expect(marks(ko), en).toEqual(marks(en));
});
