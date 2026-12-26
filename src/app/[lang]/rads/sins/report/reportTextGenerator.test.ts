import { describe, expect, it } from "vitest";
import { generateSinsReportText as report } from "./reportTextGenerator";
import { createBlankForm, createSinsLesion, type SinsForm, type SinsLesion } from "./types";

const t10: SinsLesion = { id: "1", level: "T10", pain: "mechanical", bone: "lytic", alignment: "deformity", collapse: "over50", posterolateral: "bilateral" };
const form = (lesions: SinsLesion[], rest: Partial<SinsForm> = {}): SinsForm => ({ ...createBlankForm(), lesions, ...rest });

describe("SINS report text", () => {
  it("states the findings, the points and the recommendation", () => {
    expect(report(form([t10]))).toBe(
      [
        "SPINAL INSTABILITY NEOPLASTIC SCORE (SINS)",
        "",
        "FINDINGS:",
        "T10 (semirigid): Mechanical pain. Lytic lesion. De novo deformity (kyphosis or scoliosis). Vertebral body collapse >50%. Bilateral posterolateral element involvement.",
        "   Location 1 + pain 3 + bone lesion 2 + alignment 2 + vertebral body collapse 3 + posterolateral involvement 3 = 14/18.",
        "",
        "IMPRESSION:",
        "T10 (semirigid): SINS 14/18, instability (13–18). Surgical consultation is recommended.",
      ].join("\n"),
    );
  });

  it("scores each lesion on its own and does not add them up", () => {
    const text = report(form([t10, { ...t10, id: "2", level: "S3", pain: "none", alignment: "normal", collapse: "none", posterolateral: "none" }]));
    expect(text).toContain("1. T10 (semirigid): SINS 14/18");
    expect(text).toContain("2. S3 (rigid): SINS 2/18, stability (0–6).");
    expect(text).not.toContain("16");
  });

  it("names what is missing instead of giving a score or an assumed finding", () => {
    const text = report(form([{ ...t10, pain: "", alignment: "" }]));
    expect(text).toContain("SINS not given. Not entered: pain, alignment.");
    expect(text).not.toMatch(/\/18|alignment\. |Pain-free|consultation/);
  });

  it("keeps an unfinished lesion in the impression beside a finished one", () => {
    const text = report(form([t10, { ...createSinsLesion("2"), bone: "lytic" }]));
    expect(text.split("IMPRESSION:")[1]).toContain("2. Lesion 2: SINS not given.");
  });

  it("prints no findings, comparison or placeholder for an empty form", () => {
    const text = report(createBlankForm());
    expect(text).toContain("Incomplete input. No SINS is given.");
    expect(text).not.toMatch(/FINDINGS|COMPARISON|undefined|null/);
  });

  it("prints the comparison and other findings only when entered, and an edited impression as written", () => {
    const text = report(form([t10], { comparison: "CT 2026-01-02", otherFindings: "Epidural extension.", impressionOverride: "Edited." }));
    expect(text).toContain("COMPARISON: CT 2026-01-02");
    expect(text).toContain("Other findings: Epidural extension.");
    expect(text).toMatch(/IMPRESSION:\nEdited\.$/);
  });
});
