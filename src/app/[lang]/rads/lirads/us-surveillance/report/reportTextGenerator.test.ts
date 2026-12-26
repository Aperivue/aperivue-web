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
});
