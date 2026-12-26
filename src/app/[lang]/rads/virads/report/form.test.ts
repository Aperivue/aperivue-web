import { describe, expect, it } from "vitest";
import { createBlank, scoreLesion, viradsReducer as reduce } from "./form";
import type { ViradsLesion } from "./types";

const filled: Partial<ViradsLesion> = { location: "dome", morphology: "sessile", size: "32 x 18", t2w: "4", dwi: "4", dce: "4" };
const start = () => reduce(reduce(createBlank(), { type: "SET_EXAM", payload: { setting: "untreated" } }), { type: "UPDATE_LESION", id: "1", payload: filled });

describe("VI-RADS form", () => {
  it("scores a tumor from the text in the size field", () => {
    const { lesions, setting } = start();
    expect(scoreLesion(lesions[0], setting)).toMatchObject({ sizesMm: [32, 18], result: { score: 4 } });
  });

  it.each(["3.2 cm", "0.8", "1,200", "-9", "<10"])("gives no score while the size is %s", (size) => {
    const { lesions, setting } = start();
    expect(scoreLesion({ ...lesions[0], size }, setting)).toMatchObject({ sizesMm: [], result: null });
  });

  it("drops the categories when the bladder was treated, and keeps the description", () => {
    const { lesions } = reduce(start(), { type: "SET_EXAM", payload: { setting: "treated" } });
    expect(lesions[0]).toMatchObject({ t2w: "", dwi: "", dce: "", location: "dome", size: "32 x 18" });
  });

  it("adds, copies without location and size, and removes tumors", () => {
    const copied = reduce(start(), { type: "DUPLICATE_LESION", id: "1" });
    expect(copied.lesions[1]).toMatchObject({ id: "2", label: "Tumor 2", location: "", size: "", t2w: "4" });
    expect(copied.activeLesionId).toBe("2");
    const removed = reduce(copied, { type: "REMOVE_LESION", id: "2" });
    expect(removed).toMatchObject({ activeLesionId: "1", setting: "untreated" });
    expect(reduce(removed, { type: "REMOVE_LESION", id: "1" }).lesions).toEqual(createBlank().lesions);
  });
});
