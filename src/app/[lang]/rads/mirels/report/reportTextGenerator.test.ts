import { describe, expect, it } from "vitest";
import { generateMirelsReportText as report } from "./reportTextGenerator";
import { createBlankForm, createMirelsLesion, type MirelsLesion } from "./types";

const femur: MirelsLesion = { id: "1", side: "left", site: "femur_peritrochanteric", pain: "functional", nature: "lytic", size: "middle" };
const text = (...lesions: MirelsLesion[]) => report({ ...createBlankForm(), lesions });

describe("Mirels report text", () => {
  it("states the findings, the points and the recommendation", () => {
    expect(text(femur)).toBe(
      [
        "MIRELS SCORE, LONG BONE METASTASIS",
        "",
        "FINDINGS:",
        "Left femur, peritrochanteric: Lytic lesion. Involves 1/3–2/3 of the cortex. Functional pain.",
        "   Site 3 + pain 3 + lesion 3 + size 2 = 11/12.",
        "",
        "IMPRESSION:",
        "Left femur, peritrochanteric: Mirels score 11/12 (≥9). Prophylactic fixation is recommended.",
      ].join("\n"),
    );
  });

  it("does not print the form wording for a femoral lesion elsewhere", () => {
    expect(text({ ...femur, site: "femur_other" })).toContain("Left femur, not peritrochanteric:");
  });

  it("prints a side only when it was entered", () => {
    expect(text({ ...femur, side: "", site: "humerus" })).toContain("\nHumerus: Lytic lesion.");
  });

  it("gives no score for a painless lesion and says why", () => {
    const report = text({ ...femur, pain: "none" });
    expect(report).toContain("Mirels score not given. The published table has no entry for a painless lesion.");
    expect(report).not.toMatch(/\/12|fixation/);
  });

  it("names what is missing", () => {
    expect(text({ ...femur, size: "", pain: "" })).toContain("Mirels score not given. Not entered: pain, size.");
  });

  it("numbers several lesions and scores each one", () => {
    const report = text(femur, { ...femur, id: "2", side: "right", site: "humerus", pain: "mild", nature: "blastic" });
    expect(report).toContain("1. Left femur, peritrochanteric: Mirels score 11/12");
    expect(report).toContain("2. Right humerus: Mirels score 5/12 (≤7). Radiotherapy and observation.");
  });

  it("prints no findings for an empty form or for a side alone", () => {
    for (const lesion of [createMirelsLesion("1"), { ...createMirelsLesion("1"), side: "left" } as const])
      expect(text(lesion)).toBe("MIRELS SCORE, LONG BONE METASTASIS\n\nIMPRESSION:\nIncomplete input. No Mirels score is given.");
  });
});
