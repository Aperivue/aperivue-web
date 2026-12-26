import { expect, it } from "vitest";
import * as cad from "@/lib/rads/cadrads";
import { CADRADS_KO_NOTES } from "./koText";

const used = new Set<string>();
const bools = [false, true];
for (const presentation of ["stable", "acute"] as const) for (const { value: stenosis } of cad.STENOSES)
  for (const nonDiagnosticSegment of ["no", "yes"] as const) for (const leftMain of ["no", "yes"] as const) for (const threeVessel of ["no", "yes"] as const)
    for (const over90 of bools) for (const high of bools) for (const exception of bools) for (const { value: plaqueVisual } of cad.PLAQUE_VISUALS)
      for (const test of [["", null, ""], ["nondiagnostic", null, ""], ["ctffr", 0.7, ""], ["ctffr", 0.78, ""], ["ctffr", 0.9, ""], ["ctp", null, "none"], ["ctp", null, "fixed"], ["ctp", null, "reversible"], ["ctp", null, "borderline"]] as const) {
        const input: cad.CadradsInput = {
          ...cad.EMPTY_CADRADS_INPUT, presentation, stenosis, nonDiagnosticSegment, leftMain, threeVessel, over90, exception, plaqueVisual,
          hrp: { positiveRemodeling: high, lowAttenuation: high, spottyCalcification: false, napkinRing: false },
          ischemiaTest: test[0], ctffr: test[1], ctp: test[2],
        };
        for (const extra of [{}, { cac: 50 }, { cac: 1200 }, { sis: 0 }, { sis: 2 }, { ischemiaMismatch: "indeterminate" }] as const) {
          const r = cad.scoreCadrads({ ...input, ...extra });
          for (const text of [...(r?.notes ?? []), ...(r?.checks ?? []), ...cad.cadradsConflicts({ ...input, ...extra })]) used.add(text);
        }
      }

it("translates every note, check and conflict of the engine, with no entry left over", () => {
  expect([...used].sort()).toEqual(Object.keys(CADRADS_KO_NOTES).sort());
});

it("keeps the numbers and comparators of the English text", () => {
  const marks = (s: string) => (s.match(/\d+(?:\.\d+)?|[≤≥<>]/g) ?? []).sort();
  for (const [en, ko] of Object.entries(CADRADS_KO_NOTES)) expect(marks(ko), en).toEqual(marks(en));
});
