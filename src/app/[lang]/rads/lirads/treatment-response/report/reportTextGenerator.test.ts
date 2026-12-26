import { describe, expect, it } from "vitest";
import { generateTraImpression, generateTraReport, scoreTraLesion, traLine } from "./reportTextGenerator";
import { createTraLesion, initialTraState, type TraLesion, type TraReportState } from "./types";

const state = (lesions: Partial<TraLesion>[], rest: Partial<TraReportState> = {}): TraReportState => ({
  ...initialTraState(), ...rest, lesions: lesions.map((l, i) => ({ ...createTraLesion(String(i + 1)), ...l })),
});

describe("LI-RADS TRA report", () => {
  it("reports pretreatment category, treatment, size, change and category", () => {
    const text = generateTraReport(state(
      [{ segment: "VIII", pretreatmentCategory: "LR-5", pretreatmentSizeMm: "24", treatment: "tare", treatmentDate: "2026-08",
        enhancement: "present", change: "decreased", sizeMm: "15", diffusionRestriction: "absent" }],
      { modality: "mri_eca", comparison: "MRI 2026-09-01" },
    ));
    for (const part of [
      "LI-RADS CT/MRI Radiation TRA v2024", "MODALITY: MRI, extracellular agent", "COMPARISON: MRI 2026-09-01",
      "1. Lesion 1 (Segment VIII):", "Pretreatment: LR-5, 24 mm.",
      "Treatment: Transarterial radioembolization (TARE), 2026-08.",
      "Masslike enhancement, largest component 15 mm, decreased in size since prior.", "No diffusion restriction.",
      "Category: LR-TR Nonprogressing (radiation algorithm).",
      "1. Lesion 1 (Segment VIII): LR-TR Nonprogressing, 15 mm. Continue monitoring in about 3 months.",
    ]) expect(text).toContain(part);
    expect(text).not.toContain("T2 hyperintensity");
  });

  it("leaves unselected fields out", () => {
    const text = generateTraReport(state([{ treatment: "rfa", enhancement: "none" }]));
    expect(text).not.toMatch(/undefined|null|NaN|MODALITY|COMPARISON|Pretreatment|not specified/i);
    expect(text).toContain("LR-TR Nonviable");
  });

  it("does not report a size, a change or MRI features that no longer apply", () => {
    const text = generateTraReport(state(
      [{ treatment: "rfa", enhancement: "none", sizeMm: "12", change: "stable", diffusionRestriction: "present" }], { modality: "mri_hba" }));
    expect(text).not.toMatch(/12 mm|stable|iffusion/);
    const ct = generateTraReport(state([{ treatment: "rfa", enhancement: "uncertain", diffusionRestriction: "present" }], { modality: "ct" }));
    expect(ct).not.toMatch(/iffusion/);
  });

  it("states the cause of a nonevaluable exam", () => {
    expect(generateTraReport(state([{ treatment: "mwa", enhancement: "not_assessable", limitation: "Motion artifact." }])))
      .toContain("Limitation: Motion artifact.\n");
  });

  it("says when the optional upgrade was applied", () => {
    const text = generateTraReport(state([{ treatment: "ctace", enhancement: "uncertain", t2Hyperintensity: "present", applyUpgrade: true }], { modality: "mri_eca" }));
    expect(text).toContain("Upgraded to LR-TR Viable");
    expect(text).toContain("Mild-moderate T2 hyperintensity present.");
  });

  it("numbers several lesions, incomplete and excluded ones included, and states the systemic caution once", () => {
    const s = state([
      { treatment: "rfa", enhancement: "present", sizeMm: "11" }, { treatment: "sbrt", enhancement: "present" },
      { exclusion: "outside_zone" }, { treatment: "tae", enhancement: "none" },
    ], { combinedSystemic: true });
    const lines = generateTraImpression(s).split("\n");
    expect(lines).toHaveLength(5);
    expect(lines[1]).toContain("findings incomplete");
    expect(lines[2]).toContain("algorithm not applied");
    expect(lines[4]).toContain("caution");
    expect(generateTraReport(s)).toContain("LI-RADS CT/MRI TRA v2024");
  });

  it("prints only the reason for a lesion outside the algorithm", () => {
    const text = generateTraReport(state(
      [{ exclusion: "systemic_only", treatment: "tare", treatmentDate: "2026-08", pretreatmentCategory: "Biopsy-proven HCC", enhancement: "present", sizeMm: "15" }],
      { combinedSystemic: true }));
    expect(text).not.toMatch(/TARE|2026-08|Biopsy|15 mm|SYSTEMIC|Radiation TRA|Treated lesion/);
    expect(text).toContain("algorithm not applied");
  });

  it("names a treatment of another kind without calling it unknown", () => {
    expect(generateTraReport(state([{ treatment: "radiation_other", enhancement: "none" }]))).toContain("Treatment: Other radiation-based treatment.");
  });

  it("does not report a change of uncertain enhancement after radiation", () => {
    expect(generateTraReport(state([{ treatment: "tare", enhancement: "uncertain", change: "increased" }]))).not.toContain("increased");
  });

  it("states systemic therapy without inventing a locoregional treatment", () => {
    const s = state([{ treatment: "resection", enhancement: "none" }], { combinedSystemic: true });
    expect(generateTraReport(s)).toContain("SYSTEMIC THERAPY: Yes");
    expect(generateTraReport(s)).not.toContain("locoregional");
    expect(traLine(scoreTraLesion(s, s.lesions[0]))).toContain("caution");
  });

  it("applies a reason that concerns the patient or the exam to every lesion", () => {
    for (const exclusion of ["not_high_risk", "not_multiphase"] as const) {
      const text = generateTraReport(state([{ treatment: "rfa", enhancement: "present" }, {}], { exclusion, otherFindings: "Ascites." }));
      expect(text).not.toMatch(/LR-TR|RFA|Lesion|Classification/);
      expect(text.match(/not applied/g)).toHaveLength(1);
      expect(text).toContain("Ascites.");
    }
  });
});
