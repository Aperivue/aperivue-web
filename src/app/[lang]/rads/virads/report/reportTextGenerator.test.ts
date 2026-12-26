import { describe, expect, it } from "vitest";
import { scoreVirads, type ViradsSetting } from "@/lib/rads/virads";
import { generateViradsReportText } from "./reportTextGenerator";
import type { ViradsLesion, ViradsReportState } from "./types";

const lesion = (id: string, o: Partial<ViradsLesion> = {}): ViradsLesion => ({
  id, label: `Tumor ${id}`, location: "", morphology: "", size: "", t2w: "", dwi: "", dce: "", ...o,
});

function report(lesions: (ViradsLesion & { mm?: number[] })[], o: Partial<ViradsReportState> = {}): string {
  const setting: ViradsSetting = o.setting ?? "untreated";
  const state: ViradsReportState = {
    setting, comparison: "", lesions, activeLesionId: "1", otherFindings: "", impressionOverride: null, ...o,
  };
  return generateViradsReportText(state, lesions.map((l) => {
    const sizesMm = l.mm ?? [];
    return {
      lesion: l, sizesMm,
      result: scoreVirads({
        setting, t2w: l.t2w, dwi: l.dwi, dce: l.dce,
        sizeMm: sizesMm.length > 0 ? Math.max(...sizesMm) : null, diverticulum: l.location === "diverticulum",
      }),
    };
  }));
}

const invasive = { ...lesion("1", { location: "left_wall", morphology: "sessile", t2w: "4", dwi: "4", dce: "3" }), mm: [32, 18] };
const small = { ...lesion("2", { location: "dome", morphology: "stalk", t2w: "1", dwi: "1", dce: "1" }), mm: [7] };

describe("VI-RADS report text", () => {
  it("states the tumor, the three categories, the score and its meaning", () => {
    expect(report([invasive])).toBe([
      "BLADDER MRI: VI-RADS 2018",
      "TREATMENT STATUS: Untreated.",
      "",
      "FINDINGS:",
      "Tumor 1: left wall, sessile or broad-based, 32 x 18 mm.",
      "   Categories: T2W 4, DWI 4, DCE 3.",
      "   VI-RADS 4.",
      "",
      "IMPRESSION:",
      "1. Tumor 1 (left wall, 32 x 18 mm): VI-RADS 4. Muscle invasion is likely.",
    ].join("\n"));
  });

  it("puts the highest score first in the impression", () => {
    const text = report([small, invasive]);
    expect(text).toContain("1. Tumor 1 (left wall, 32 x 18 mm), highest score: VI-RADS 4.");
    expect(text).toContain("2. Tumor 2 (dome, 7 mm): VI-RADS 1. Muscle invasion is highly unlikely.");
  });

  it("does not single out one of two tumors with the same score", () => {
    expect(report([invasive, { ...invasive, id: "2", label: "Tumor 2" }])).not.toContain("highest score");
  });

  it("prints nothing that was not entered", () => {
    const text = report([lesion("1")], { setting: "" });
    expect(text).toBe("BLADDER MRI: VI-RADS 2018\n\nIMPRESSION:\nIncomplete input. No VI-RADS score is given.");
  });

  it("leaves out a tumor that was added but not described", () => {
    expect(report([invasive, lesion("2")])).not.toContain("Tumor 2");
  });

  it("gives no score for incomplete, contradictory or missing sequences and says why", () => {
    expect(report([lesion("1", { t2w: "4", dwi: "4" })])).toContain("1. Tumor 1: Incomplete input.");
    const missing = report([lesion("1", { t2w: "4", dwi: "4", dce: "unavailable" })]);
    expect(missing).toContain("Categories: T2W 4, DWI 4, DCE not available or non-diagnostic.");
    expect(missing).toContain("Tumor 1: No VI-RADS score. DCE not available or non-diagnostic.");
    const contradictory = report([lesion("1", { t2w: "1", dwi: "4", dce: "4" })]);
    expect(contradictory).toContain("does not clearly define a score for T2W 1, DWI 4, DCE 4.");
    for (const text of [missing, contradictory]) expect(text).not.toMatch(/VI-RADS [1-5]\b|likely/);
  });

  it("keeps advice to the reader at the screen out of the report", () => {
    const text = report([lesion("1", { t2w: "3", dwi: "4", dce: "2" }), lesion("2", { t2w: "2", dwi: "4", dce: "4" })]);
    expect(text).toContain("DWI and DCE differ by two categories.");
    expect(text).not.toContain("Check");
  });

  it("does not score a treated bladder and says so once", () => {
    const text = report([invasive, small], { setting: "treated" });
    expect(text.match(/No VI-RADS score/g)).toHaveLength(1);
    expect(text).not.toMatch(/VI-RADS [1-5]\b/);
    expect(text).toContain("Tumor 2: dome");
  });

  it("adds the notes for TURBT and a diverticulum", () => {
    const text = report([{ ...invasive, location: "diverticulum" }], { setting: "after_turbt" });
    expect(text).toContain("at least 2 weeks after TURBT");
    expect(text).toContain("no muscularis propria");
  });

  it("keeps an edited impression and the free text", () => {
    const text = report([invasive], { impressionOverride: "Edited.", otherFindings: " No enlarged nodes. ", comparison: "CT 2026-01-02" });
    expect(text).toContain("COMPARISON: CT 2026-01-02");
    expect(text).toContain("Other findings: No enlarged nodes.");
    expect(text).toMatch(/IMPRESSION:\nEdited\.$/);
  });
});
