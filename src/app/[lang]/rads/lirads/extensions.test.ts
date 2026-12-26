import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { GET as llms } from "@/app/llms.txt/route";
import { LIRADS_EXTENSIONS } from "@/lib/rads/liradsPages";
import { rowError } from "@/lib/rads/liradsExtRows";
import { lesionRows, shownExam as shownTraExam, shownLesion } from "./treatment-response/sections/lesionRows";
import { createTraLesion, initialTraState, type TraLesion } from "./treatment-response/report/types";
import { examRows, shownExam } from "./us-surveillance/sections/examRows";
import { initialUsState, type UsReportState } from "./us-surveillance/report/types";

describe("LI-RADS page listing", () => {
  it.each(Object.values(LIRADS_EXTENSIONS))("$path is in the sitemap in both languages and is indexed", ({ path }) => {
    const urls = sitemap().map((e) => e.url);
    for (const lang of ["en", "ko"]) expect(urls).toContain(`https://aperivue.com/${lang}${path}`);
    expect(readFileSync(`src/app/[lang]${path}/page.tsx`, "utf8")).not.toContain("robots");
  });
  it("is in /llms.txt", async () => {
    const text = await llms().text();
    for (const { path } of Object.values(LIRADS_EXTENSIONS)) expect(text).toContain(`/en${path})`);
  });
});

const noop = () => {};
const traRows = (l: Partial<TraLesion>, modality: "" | "ct" | "mri_eca" = "mri_eca") =>
  lesionRows({ ...initialTraState(), modality }, { ...createTraLesion("1"), ...l }, noop, noop);
const ids = (rows: { id: string }[]) => rows.map((r) => r.id);

describe("treatment response rows", () => {
  it("requires the change only after radiation", () => {
    const change = (treatment: "rfa" | "tare") =>
      traRows({ treatment, enhancement: "present" }).find((r) => r.id === "change")?.required;
    expect(change("tare")).toBe(true);
    expect(change("rfa")).toBe(false);
  });

  it("asks for ancillary features only where they can change the category", () => {
    expect(ids(traRows({ treatment: "rfa", enhancement: "uncertain" }))).toContain("diffusionRestriction");
    expect(ids(traRows({ treatment: "rfa", enhancement: "uncertain" }, "ct"))).not.toContain("diffusionRestriction");
    expect(ids(traRows({ treatment: "rfa", enhancement: "present" }))).not.toContain("diffusionRestriction");
    expect(ids(traRows({ treatment: "sbrt", enhancement: "present", change: "stable" }))).toContain("t2Hyperintensity");
    expect(ids(traRows({ treatment: "sbrt", enhancement: "present", change: "new" }))).not.toContain("t2Hyperintensity");
  });

  it("shows nothing but the reason once the algorithm does not apply", () => {
    expect(ids(traRows({ exclusion: "outside_zone", treatment: "rfa" }))).toEqual(["exclusion", "segment"]);
  });

  it("clears the ancillary answers when the other algorithm is chosen", () => {
    let patch: Partial<TraLesion> = {};
    const rows = lesionRows(initialTraState(), { ...createTraLesion("1"), treatment: "rfa" }, (p) => { patch = p; }, noop);
    const treatment = rows.find((r) => r.id === "treatment");
    if (treatment?.kind === "choice") treatment.onChange("sbrt");
    expect(patch).toMatchObject({ treatment: "sbrt", diffusionRestriction: "", applyUpgrade: false });
    if (treatment?.kind === "choice") treatment.onChange("mwa");
    expect(patch).toEqual({ treatment: "mwa" });
  });
});

describe("treatment response answers", () => {
  it("drops the change and the upgrade once their rows are gone", () => {
    const state = { ...initialTraState(), modality: "mri_eca" as const };
    const lesion = { ...createTraLesion("1"), treatment: "tare" as const, enhancement: "uncertain" as const, change: "increased" as const };
    expect(shownLesion(state, lesion).change).toBe("");
    const upgraded = { ...createTraLesion("1"), treatment: "rfa" as const, enhancement: "uncertain" as const, diffusionRestriction: "present" as const, applyUpgrade: true };
    expect(shownLesion(state, upgraded)).toBe(upgraded);
    expect(shownLesion({ ...state, modality: "ct" }, upgraded)).toMatchObject({ applyUpgrade: false, diffusionRestriction: "" });
    expect(shownLesion({ ...state, exclusion: "not_multiphase" }, upgraded)).toBe(upgraded);
  });

  it("changes nothing when only the active lesion does", () => {
    const state = initialTraState();
    expect(shownTraExam({ ...state, activeLesionId: "2" }).lesions).toBe(state.lesions);
  });

  it("keeps a reason for the whole exam apart from one for the lesion", () => {
    const calls: unknown[] = [];
    const row = lesionRows(initialTraState(), createTraLesion("1"), noop, (...args) => calls.push(args)).find((r) => r.id === "exclusion");
    if (row?.kind === "choice") { row.onChange("not_high_risk"); row.onChange("outside_zone"); }
    expect(calls).toEqual([[{ exclusion: "not_high_risk" }, { exclusion: "" }], [{ exclusion: "" }, { exclusion: "outside_zone" }]]);
  });
});

describe("US surveillance rows", () => {
  const rows = (s: Partial<UsReportState>) => examRows({ ...initialUsState(), ...s }, noop);
  it("asks for follow-up below 10 mm and for the VIS-C context with VIS-C only", () => {
    expect(ids(rows({ observation: "not_benign", sizeMm: "9" }))).toContain("followUp");
    expect(ids(rows({ observation: "not_benign", sizeMm: "10" }))).not.toContain("followUp");
    expect(ids(rows({ vis: "C" }))).toContain("visC");
    expect(ids(rows({ vis: "B" }))).not.toContain("visC");
  });

  it("does not require an observation once a new thrombus is entered", () => {
    expect(rows({ newThrombus: true }).find((r) => r.id === "observation")?.required).toBe(false);
  });

  it("warns about a size that looks typed in cm", () => {
    const size = rows({ observation: "not_benign", sizeMm: "1.5" }).find((r) => r.id === "size");
    expect(size?.kind === "text" && size.note).toContain("mm");
  });

  it("does not carry the size and description of a nodule over to a benign observation", () => {
    let patch: Partial<UsReportState> = {};
    const from = { ...initialUsState(), observation: "not_benign" as const, sizeMm: "8", description: "solid nodule" };
    const choose = (value: string) => {
      const row = examRows(from, (p) => { patch = p; }).find((r) => r.id === "observation");
      if (row?.kind === "choice") row.onChange(value);
    };
    choose("benign_only");
    expect(patch).toMatchObject({ observation: "benign_only", sizeMm: "", description: "" });
    choose("distortion");
    expect(patch).toEqual({ observation: "distortion", followUp: "" });
  });

  it("shows a high AFP value as positive and says when it cannot be read", () => {
    const row = (afpValue: string, id: string) => rows({ afpValue, afp: "negative" }).find((r) => r.id === id);
    expect(row("20", "afp")).toMatchObject({ value: "positive" });
    const note = (v: string) => { const r = row(v, "afpValue"); return r?.kind === "text" ? r.error ?? r.note : undefined; };
    expect(note("20")).toContain("counts as positive");
    expect(note("20 IU/mL")).toContain("Not read");
    expect(note("4.2")).toBeUndefined();
  });

  it("refuses sizes that could be read wrongly", () => {
    for (const sizeMm of ["1.2 cm", "<10", "-15", "1,200"]) {
      expect(rowError(rows({ observation: "not_benign", sizeMm })), sizeMm).toBeDefined();
      expect(rowError(traRows({ treatment: "rfa", enhancement: "present", sizeMm })), sizeMm).toBeDefined();
    }
    expect(rowError(rows({ observation: "not_benign", sizeMm: "8 x 6" }))).toBeUndefined();
    expect(rowError(rows({ observation: "none", sizeMm: "1.2 cm" }))).toBeUndefined();
  });

  it("forgets a follow-up answer once the size reaches 10 mm", () => {
    const at = (s: UsReportState, sizeMm: string) => shownExam({ ...s, sizeMm });
    const first = { ...initialUsState(), observation: "not_benign" as const, sizeMm: "8", followUp: "two_stable" as const };
    expect(shownExam(first).followUp).toBe("two_stable");
    expect(at(at(first, "15"), "7").followUp).toBe("");
  });

  it("asks for the follow-up of a small distortion, and starts it anew when the observation changes", () => {
    expect(ids(rows({ observation: "distortion", sizeMm: "8" }))).toContain("followUp");
    expect(ids(rows({ observation: "distortion", sizeMm: "12" }))).not.toContain("followUp");
  });

  it("stores no AFP answer behind a value that decides", () => {
    const patches: Partial<UsReportState>[] = [];
    const press = (s: Partial<UsReportState>, id: string, value: string) => {
      const row = examRows({ ...initialUsState(), ...s }, (p) => patches.push(p)).find((r) => r.id === id);
      if (row && row.kind !== "multi") row.onChange(value);
    };
    press({ afpValue: "25" }, "afp", "negative");
    expect(patches).toEqual([]);
    press({ afp: "negative" }, "afpValue", "25");
    expect(patches).toEqual([{ afpValue: "25", afp: "" }]);
  });
});
