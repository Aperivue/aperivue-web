import { describe, expect, it } from "vitest";
import { editForm, studyRows } from "../sections/studyRows";
import { generatePeradsImpression, generatePeradsReportText as text } from "./reportTextGenerator";
import { createBlankForm, readRvLv, RV_LV_ERRORS, rvLvError, type PeradsForm } from "./types";

const run = (...patches: Partial<PeradsForm>[]) => patches.reduce<PeradsForm>(editForm, createBlankForm());
const clear: Partial<PeradsForm> = { location: "none", quality: "optimal", exception: "none", rv: "no", thrombus: "no" };

describe("PE-RADS report text", () => {
  it("states the findings, the category and the considerations", () => {
    const s = run({ ...clear, location: "central" }, { clotDetails: "Right pulmonary artery, extending into the lower lobe" }, { rvLv: "42 38" }, { signs: ["septum"] });
    expect(text(s)).toBe([
      "CT PULMONARY ANGIOGRAPHY: PE-RADS v2026",
      "",
      "FINDINGS:",
      "Image quality: Optimal. The pulmonary arteries can be assessed to the subsegmental level.",
      "Pulmonary arteries: Acute PE, most proximal in the main, right or left pulmonary artery. Right pulmonary artery, extending into the lower lobe.",
      "No other filling defect in the pulmonary arteries.",
      "Right ventricle: enlarged, RV 42 mm, LV 38 mm, RV/LV ratio 1.10.",
      "Right heart: no definite thrombus identified.",
      "Other signs: Septal flattening or bowing.",
      "",
      "IMPRESSION:",
      "1. PE-RADS 4/RV+: Acute central PE. RV enlargement (RV/LV ratio ≥1.0). Acute PE is likely a major contributing cause of the RV enlargement.",
      "2. Management considerations: Anticoagulation, weighed against the bleeding risk. Assess clinical symptoms, including signs of RV failure and hemodynamic instability. PE risk stratification with a clinical risk prediction score. Assess for reperfusion therapy, weighed against the bleeding risk. PE specialist consultation. Dedicated cardiovascular assessment is recommended, such as echocardiography and electrocardiogram.",
    ].join("\n"));
  });

  it("prints nothing that was not entered", () => {
    expect(text(createBlankForm())).toBe("CT PULMONARY ANGIOGRAPHY: PE-RADS v2026\n\nIMPRESSION:\nIncomplete input. No PE-RADS category is given.");
    expect(text(run({ ...clear, rv: "" }))).not.toMatch(/ventricle|RV|undefined|null|NaN|Other|COMPARISON/);
  });

  it("names the exception with its type and place", () => {
    const s = run({ ...clear, exception: "chronic" }, { exceptionDetails: "Webs in the right lower lobe arteries." });
    expect(generatePeradsImpression(s)).toContain(
      "PE-RADS 0/E: No acute PE. Filling defect that is not acute PE, presumed type: chronic thromboembolism. Webs in the right lower lobe arteries.",
    );
    expect(generatePeradsImpression(run({ ...clear, exception: "other" }))).not.toMatch(/presumed type/);
  });

  it("keeps the image quality and an enlarged RV that the category leaves out", () => {
    expect(text(run({ ...clear, location: "segmental", quality: "limited" }))).toMatch(/Image quality: Limited[\s\S]*PE-RADS 2:/);
    expect(generatePeradsImpression(run({ ...clear, rv: "yes" }))).toContain("PE-RADS 0: No acute PE. RV enlargement (RV/LV ratio ≥1.0).");
    expect(generatePeradsImpression(run({ ...clear, quality: "nondiagnostic" }))).toContain("PE-RADS N: Nondiagnostic study. PE cannot be excluded");
  });

  it("uses the exam and an edited impression as they stand", () => {
    expect(text(run({ exam: "mr", impressionOverride: "Edited." }))).toMatch(/^MR PULMONARY ANGIOGRAPHY[\s\S]*IMPRESSION:\nEdited\.$/);
  });
});

describe("PE-RADS form", () => {
  it("sets the ratio from the diameters, RV first", () => {
    expect(run({ rvLv: "42 38" }).rv).toBe("yes");
    expect(run({ rvLv: "38 38" }).rv).toBe("yes");
    expect(run({ rvLv: "37.9 x 38" }).rv).toBe("no");
  });
  it("lets the later entry win, so that they never disagree", () => {
    expect(run({ rvLv: "42 38" }, { rv: "no" })).toMatchObject({ rv: "no", rvLv: "" });
    expect(run({ rvLv: "42 38" }, { rv: "yes" })).toMatchObject({ rv: "yes", rvLv: "42 38" });
    expect(run({ rv: "yes" }, { rvLv: "4" }).rv).toBe("");
    expect(run({ rvLv: "42 38" }, { rvLv: "" }).rv).toBe("");
  });
  it.each([["42", RV_LV_ERRORS.both], ["4.2 3.8", RV_LV_ERRORS.range], ["420 38", RV_LV_ERRORS.range]])("refuses %s", (value, error) => {
    expect(rvLvError(value)).toBe(error);
    expect(run({ rvLv: value }).rv).toBe("");
  });
  it.each(["42,38", "4.2 cm 3.8 cm", "42 38 30", "<42 38"])("refuses %s", (value) => expect(rvLvError(value)).toBeTruthy());
  it("reads an empty field without an error", () => expect(readRvLv(" ")).toEqual({ error: undefined }));

  it("clears answers whose row has gone", () => {
    const s = run({ ...clear, location: "lobar", exception: "air", thrombus: "yes" }, { clotDetails: "a", exceptionDetails: "b", crossesPfo: "yes" });
    expect(s).toMatchObject({ clotDetails: "a", exceptionDetails: "b", crossesPfo: "yes" });
    expect(editForm(s, { location: "none", exception: "none", thrombus: "no" })).toMatchObject({ clotDetails: "", exceptionDetails: "", crossesPfo: "" });
  });
  it("asks only for what can change the category", () => {
    const needed = (s: PeradsForm) => studyRows(s, () => {}).filter((r) => r.required && r.kind !== "multi" && r.value === "").map((r) => r.id);
    expect(needed(createBlankForm())).toEqual(["location", "exception", "rv", "thrombus"]);
    expect(needed(run({ location: "none" }))).toEqual(["quality", "exception", "thrombus"]);
    expect(needed(run({ location: "none", quality: "limited" }))).toEqual(["exception", "rv", "thrombus"]);
  });
});
