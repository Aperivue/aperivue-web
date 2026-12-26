import { describe, it, expect } from "vitest";
import { shownMri, shownUs } from "../sections/lesionRows";
import { generateOradsReportText, generateAutoImpression } from "./reportTextGenerator";
import type { OradsReportState, OradsLesion } from "./types";

function lesion(overrides: Partial<OradsLesion> = {}): OradsLesion {
  return {
    id: "1",
    label: "Lesion 1",
    laterality: "right",
    sizeCm: "6",
    us: {
      lesionType: "unilocular",
      physiologicType: "",
      innerWall: "smooth",
      cystContent: "simple",
      solidComponent: "none",
      papillaryProjections: "",
      outerContour: "",
      shadowing: false,
      colorScore: "",
      classicBenignType: "",
      ascitesNodules: false,
    },
    mri: {
      lesionType: "cystic_no_solid",
      locularity: "unilocular",
      fluid: "simple",
      wallEnhancement: false,
      fatEnhancingSolid: false,
      darkT2Dwi: false,
      tic: "",
      nonDce: "",
      peritonealImplants: false,
    },
    ...overrides,
  };
}

function state(overrides: Partial<OradsReportState> = {}): OradsReportState {
  return {
    system: "us",
    clinicalInfo: { indication: "incidental", customIndication: "", comparison: "", menopausal: "pre" },
    lesions: [lesion()],
    activeLesionId: "1",
    otherFindings: "",
    impressionOverride: null,
    ...overrides,
  };
}

// A scored lesion mirrors what ReportContext computes; build it from the engine.
import { scoreOradsUs, scoreOradsMri, pendingOradsUs, pendingOradsMri, describeOradsUsFeatures, describeOradsMriFeatures } from "@/lib/rads/orads";
import { buildUsInput, buildMriInput, parseCm } from "./ReportContext";
import type { ScoredOradsLesion } from "./types";

function scoreAll(s: OradsReportState): ScoredOradsLesion[] {
  return s.lesions.map((l) => {
    if (s.system === "us") {
      const input = buildUsInput(l, s.clinicalInfo.menopausal);
      return { lesion: l, sizeCmNum: parseCm(l.sizeCm), result: scoreOradsUs(input), pending: pendingOradsUs(input), featureDescription: describeOradsUsFeatures(input) };
    }
    const input = buildMriInput(l, s.clinicalInfo.menopausal);
    return { lesion: l, sizeCmNum: parseCm(l.sizeCm), result: scoreOradsMri(input), pending: pendingOradsMri(input), featureDescription: describeOradsMriFeatures(input) };
  });
}

describe("O-RADS report text", () => {
  it("US header and category appear", () => {
    const s = state();
    const txt = generateOradsReportText(s, scoreAll(s));
    expect(txt).toContain("O-RADS US v2022");
    expect(txt).toContain("O-RADS 2");
    expect(txt).toContain("Premenopausal");
  });

  it("MRI header and category appear", () => {
    const s = state({ system: "mri" });
    const txt = generateOradsReportText(s, scoreAll(s));
    expect(txt).toContain("O-RADS MRI 2022");
    expect(txt).toContain("O-RADS MRI 2");
  });

  it("impression marks the highest-score lesion as driving management", () => {
    const benign = lesion({ id: "1", label: "Lesion 1" });
    const malignant = lesion({
      id: "2",
      label: "Lesion 2",
      sizeCm: "8",
      us: { ...lesion().us, lesionType: "solid", outerContour: "irregular", innerWall: "", cystContent: "", solidComponent: "" },
    });
    const s = state({ lesions: [benign, malignant], activeLesionId: "1" });
    const imp = generateAutoImpression(s, scoreAll(s));
    // Lesion 2 (O-RADS 5) should sort first and be tagged.
    expect(imp).toMatch(/Lesion 2[\s\S]*drives management[\s\S]*O-RADS 5/);
  });

  it("empty lesions yield a graceful impression", () => {
    const empty = lesion({ us: { ...lesion().us, lesionType: "" } });
    const s = state({ lesions: [empty] });
    const imp = generateAutoImpression(s, scoreAll(s));
    expect(imp).toMatch(/No categorizable lesion/);
  });

  it("lists a lesion without a category, and gives no risk figure for O-RADS 1", () => {
    const normal = lesion({ sizeCm: "2" });
    const open = lesion({ id: "2", label: "Lesion 2", us: { ...lesion().us, lesionType: "" } });
    const s = state({ lesions: [normal, open] });
    const txt = generateOradsReportText(s, scoreAll(s));
    expect(txt).toContain("O-RADS 1, Normal Ovary. No follow-up needed.");
    expect(txt).not.toContain("N/A");
    expect(txt).toContain("Lesion 2 (Right adnexa, 6 cm): Category not assigned.");
  });

  it("states no technique or comparison that was not entered", () => {
    for (const s of [state(), state({ system: "mri" })])
      expect(generateOradsReportText(s, scoreAll(s))).not.toMatch(/TECHNIQUE|COMPARISON/);
  });

  it("drops answers to questions that are no longer on the screen", () => {
    const blankUs = { ...lesion().us, lesionType: "" as const, innerWall: "" as const, cystContent: "" as const, solidComponent: "" as const };
    const us = shownUs({ ...lesion().us, lesionType: "solid", outerContour: "smooth", colorScore: "4", shadowing: true, papillaryProjections: "5" }, blankUs);
    expect(us).toMatchObject({ lesionType: "solid", outerContour: "smooth", colorScore: "4", shadowing: false, solidComponent: "", papillaryProjections: "" });
    const blankMri = { ...lesion().mri, lesionType: "" as const, locularity: "" as const, fluid: "" as const };
    const mri = shownMri({ ...blankMri, lesionType: "cystic_no_solid", locularity: "multilocular", fluid: "hemorrhagic", wallEnhancement: true, tic: "high" }, blankMri);
    expect(mri).toMatchObject({ locularity: "multilocular", fluid: "", wallEnhancement: false, tic: "" });
  });

  it("does not claim DCE when the time-intensity curve is not available", () => {
    const mri = { ...lesion().mri, lesionType: "solid_tissue" as const, tic: "no_dce" as const, nonDce: "gt_myometrium" as const };
    const s = state({ system: "mri", lesions: [lesion({ mri })] });
    expect(generateOradsReportText(s, scoreAll(s))).toMatch(/TECHNIQUE: .*no dynamic contrast-enhanced time-intensity curve/);
  });
});
