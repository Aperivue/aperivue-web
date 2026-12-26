import { describe, expect, it } from "vitest";
import { generateUsImpression, generateUsReport } from "./reportTextGenerator";
import { initialUsState, type UsReportState } from "./types";

const state = (s: Partial<UsReportState>): UsReportState => ({ ...initialUsState(), ...s });

describe("LI-RADS US surveillance report", () => {
  it("reports category, visualization score and recommendation", () => {
    const text = generateUsReport(state({
      liverDisease: "HBV cirrhosis", observation: "not_benign", segment: "VI", sizeMm: "8", description: "hypoechoic nodule",
      followUp: "first", vis: "B", visReason: "moderate shadowing", afp: "negative", afpValue: "4.2",
    }));
    for (const part of [
      "HISTORY: HBV cirrhosis", "AFP: 4.2 ng/mL, not positive",
      "Visualization: VIS-B, moderate limitations (moderate shadowing).",
      "Liver observation: Observation, not definitely benign, Segment VI, 8 mm, hypoechoic nodule.",
      "1. US category: US-2 Subthreshold.", "3. Recommendation: Repeat US in 3 to 6 months",
    ]) expect(text).toContain(part);
    expect(text).not.toContain("review AFP");
  });

  it("leaves unselected fields out and asks for AFP review when AFP is not known", () => {
    const text = generateUsReport(state({ observation: "none", vis: "A" }));
    expect(text).not.toMatch(/undefined|null|NaN|HISTORY|COMPARISON|^AFP/m);
    expect(text).toContain("Referring clinician to review AFP");
  });

  it("does not ask for AFP review in a US-3 exam", () => {
    const text = generateUsImpression(state({ newThrombus: true }));
    expect(text).toContain("US-3 Positive. New thrombus");
    expect(text).toContain("Visualization score: not assigned.");
    expect(text).not.toContain("review AFP");
  });

  it("drops the follow-up line once the observation reaches 10 mm", () => {
    expect(generateUsReport(state({ observation: "not_benign", sizeMm: "12", followUp: "two_stable", vis: "A" }))).not.toContain("Follow-up:");
  });

  it("handles incomplete and excluded exams", () => {
    expect(generateUsImpression(state({}))).toContain("findings incomplete");
    expect(generateUsImpression(state({ population: "not_high_risk", observation: "none" }))).toContain("not assigned");
  });

  it("takes an AFP value of 20 ng/mL or more as positive, whatever is chosen", () => {
    for (const afp of ["", "negative"] as const) {
      const text = generateUsReport(state({ observation: "none", vis: "A", afp, afpValue: "20" }));
      expect(text).toContain("AFP: 20 ng/mL, positive");
      expect(text).toContain("Diagnostic multiphase CT or MRI because of positive AFP");
    }
    expect(generateUsReport(state({ observation: "none", vis: "A", afpValue: "1,200" }))).toContain("AFP: 1,200 ng/mL, positive");
    const low = generateUsReport(state({ observation: "none", vis: "A", afpValue: "<2.0" }));
    expect(low).toContain("AFP: < 2.0 ng/mL\n");
    expect(low).toContain("review AFP");
  });

  it("does not print hidden findings for a patient outside the population", () => {
    const text = generateUsReport(state({
      population: "not_high_risk", observation: "not_benign", sizeMm: "12", newThrombus: true, vis: "B", afpValue: "40", otherFindings: "Gallstones.",
    }));
    expect(text).not.toMatch(/AFP|12 mm|thrombus|VIS-|Classification/);
    expect(text).toContain("Other findings: Gallstones.");
  });

  it("does not call an area below 10 mm distortion", () => {
    const text = generateUsReport(state({ observation: "distortion", sizeMm: "8", vis: "A" }));
    expect(text).toContain("Observation, not definitely benign, 8 mm");
    expect(text).not.toContain("distortion");
    expect(generateUsReport(state({ observation: "distortion", sizeMm: "12", vis: "A" }))).toContain("Area of parenchymal distortion, 12 mm");
  });
});
