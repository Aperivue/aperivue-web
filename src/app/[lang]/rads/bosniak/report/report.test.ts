import { describe, expect, it } from "vitest";
import { massRows } from "../sections/massRows";
import { bosniakReducer as reduce, createBlank, scoreMass, sizeError, type BosniakAction } from "./form";
import { generateBosniakImpression, generateBosniakReportText } from "./reportTextGenerator";
import type { BosniakMass, BosniakReportState } from "./types";

const run = (...actions: BosniakAction[]) => actions.reduce(reduce, createBlank());
const set = (payload: Partial<BosniakMass>, id = "1"): BosniakAction => ({ type: "UPDATE_MASS", id, payload });
const protocolCt: BosniakAction = { type: "SET_EXAM", exam: "ct_protocol" };
const cystic: Partial<BosniakMass> = { applicability: "cystic" };
const plain: Partial<BosniakMass> = {
  contents: "simple", wall: "thin", enhancingSepta: "none", nonenhancingSepta: "none", protrusion: "none", calcification: "none",
};
const scored = (s: BosniakReportState) => s.masses.map((m) => scoreMass(m, s.exam));
const text = (s: BosniakReportState) => generateBosniakReportText(s, scored(s));

describe("Bosniak report text", () => {
  it("states the findings, the class, its meaning and the follow-up", () => {
    const s = run(protocolCt, set(cystic), set({ ...plain, side: "right", level: "upper", size: "32 x 28", enhancingSepta: "many" }), set({ septaThickness: "thin" }));
    expect(text(s)).toBe([
      "CYSTIC RENAL MASS: BOSNIAK CLASSIFICATION, VERSION 2019",
      "EXAM: Renal mass protocol CT.",
      "",
      "FINDINGS:",
      "Mass 1: right kidney, upper pole, 32 x 28 mm.",
      "   Contents: homogeneous simple fluid. Thin smooth wall (≤2 mm). Four or more enhancing septa, thickest ≤2 mm. No enhancing nodule or irregular thickening. No calcification.",
      "   Bosniak IIF.",
      "",
      "IMPRESSION:",
      "1. Mass 1 (right kidney, upper pole, 32 x 28 mm): Bosniak IIF cystic renal mass. Most Bosniak IIF masses are benign. Four or more enhancing septa.",
      "   Imaging at 6 and 12 months, then yearly for a total of 5 years, to assess for morphologic change.",
    ].join("\n"));
  });

  it("prints nothing that was not entered", () => {
    expect(text(createBlank())).toBe("CYSTIC RENAL MASS: BOSNIAK CLASSIFICATION, VERSION 2019\n\nIMPRESSION:\nIncomplete input. No Bosniak class is given.");
    const nodule = text(run(protocolCt, set(cystic), set({ protrusion: "nodule_acute" })));
    expect(nodule).toContain("Bosniak IV cystic renal mass");
    expect(nodule).not.toMatch(/septa\b.*mm thick|Calcification|undefined|null|NaN|wall \(/);
  });

  it("orders the masses by importance, with an unsettled mass above the benign ones", () => {
    const s = run(
      protocolCt, set(cystic), set(plain), { type: "ADD_MASS" }, set(cystic, "2"), set({ ...plain, contents: "heterogeneous" }, "2"),
      { type: "ADD_MASS" }, set(cystic, "3"), set({ ...plain, wall: "thick" }, "3"), { type: "ADD_MASS" }, set({ applicability: "solid" }, "4"),
    );
    expect(generateBosniakImpression(scored(s)).match(/Mass \d/g)).toEqual(["Mass 4", "Mass 3", "Mass 2", "Mass 1"]);
  });

  it("keeps the caution notes in the impression of a single mass", () => {
    const s = run(protocolCt, set(cystic), set({ ...plain, calcification: "obscuring" }));
    expect(generateBosniakImpression(scored(s))).toMatch(/Bosniak II renal mass\. Likely benign\.[\s\S]*Consider MRI/);
  });

  it("gives no class and says why", () => {
    expect(text(run(protocolCt, set(cystic), set({ ...plain, contents: "heterogeneous" })))).toMatch(/No Bosniak class\. Heterogeneous nonenhancing mass on CT.*\n {3}MRI is recommended/);
    expect(text(run(protocolCt, set({ applicability: "syndrome" })))).toMatch(/No Bosniak class\..*hereditary/);
  });

  it("uses an edited impression as it stands", () => {
    expect(text(run({ type: "SET_TEXT", payload: { impressionOverride: "Edited." } }))).toMatch(/IMPRESSION:\nEdited\.$/);
  });
});

describe("Bosniak form", () => {
  it("clears answers whose row has gone", () => {
    const s = run(protocolCt, set(cystic), set({ ...plain, enhancingSepta: "few" }), set({ septaThickness: "thick" }), set({ enhancingSepta: "none" }));
    expect(s.masses[0].septaThickness).toBe("");
    expect(reduce(s, set({ contents: "too_small" })).masses[0]).toMatchObject({ wall: "", protrusion: "", contents: "too_small" });
    expect(reduce(s, set({ applicability: "solid" })).masses[0]).toMatchObject({ contents: "", wall: "" });
  });

  it("clears the findings of every mass when the exam changes, and keeps their place and size", () => {
    const s = run(protocolCt, set(cystic), set({ ...plain, side: "left", size: "24" }), { type: "SET_EXAM", exam: "mri_protocol" });
    expect(s.masses[0]).toMatchObject({ contents: "", wall: "", calcification: "", side: "left", size: "24", applicability: "cystic" });
  });

  it.each(["2.4 cm", "4.5", "0.8", "2", "<20", "1,200", "301"])("refuses the size %s", (size) => {
    const s = run(protocolCt, set(cystic), set({ ...plain, size }));
    expect(sizeError(s.masses[0])).toBeTruthy();
    expect(scored(s)[0].result).toBeNull();
  });
  it.each(["", "24", "24.5 x 9.5", "6"])("accepts the size %s", (size) => expect(sizeError({ size, contents: "" })).toBeUndefined());
  it("questions a large mass that is called too small to characterize", () => {
    expect(sizeError({ size: "16", contents: "too_small" })).toMatch(/15 mm/);
  });

  it("asks only for what can still change the result", () => {
    const needed = (s: BosniakReportState) => massRows(s.masses[0], s.exam, {}).filter((r) => r.required && r.kind !== "multi" && r.value === "").map((r) => r.id);
    expect(needed(run(protocolCt, set(cystic), set({ wall: "thick" })))).toEqual(["protrusion"]);
    expect(needed(run(protocolCt, set(cystic), set({ protrusion: "nodule_acute" })))).toEqual([]);
    expect(needed(run(protocolCt, set(cystic), set({ ...plain, contents: "hyperattenuating" })))).toEqual(["size"]);
  });

  it("copies the findings without the place and size", () => {
    const s = run(protocolCt, set(cystic), set({ ...plain, side: "left", size: "24" }), { type: "DUPLICATE_MASS", id: "1" });
    expect(s.masses[1]).toMatchObject({ id: "2", label: "Mass 2", side: "", size: "", contents: "simple" });
    expect(reduce(s, { type: "REMOVE_MASS", id: "2" }).activeMassId).toBe("1");
  });
});
