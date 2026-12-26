import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lesionRows } from "./treatment-response/sections/lesionRows";
import { createTraLesion, initialTraState, type TraLesion } from "./treatment-response/report/types";
import { examRows } from "./us-surveillance/sections/examRows";
import { initialUsState, type UsReportState } from "./us-surveillance/report/types";

// Delete this block when ACR's permission is in and the pages are released.
describe("LI-RADS pages without permission yet", () => {
  it.each(["treatment-response", "us-surveillance"])("%s is not listed anywhere and is not indexed", (page) => {
    for (const file of [
      "src/app/sitemap.ts", "src/lib/rads/registry.ts", "src/lib/rads/listing.ts", "src/lib/rads/manifest.ts",
      "src/app/llms.txt/route.ts", "src/app/[lang]/rads/page.tsx", "src/app/[lang]/rads/lirads/page.tsx",
    ]) expect(readFileSync(file, "utf8"), file).not.toContain(page);
    expect(readFileSync(`src/app/[lang]/rads/lirads/${page}/page.tsx`, "utf8")).toContain("robots: UNRELEASED_ROBOTS");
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
    expect(ids(traRows({ exclusion: "outside_zone", treatment: "rfa" }))).toEqual(["exclusion"]);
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
});
