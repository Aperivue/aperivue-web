import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Reads the built page, so it runs only after `npm run build`, as in CI. */
const page = (lang: string, slug: string) => {
  const html = readFileSync(`.next/server/app/${lang}/rads/${slug}.html`, "utf8");
  // The page data in the scripts repeats the text; only the markup counts.
  return html.replace(/<script[\s\S]*?<\/script>/g, "");
};

/** A row that stands only in the criteria table of its system. */
const TIRADS = {
  acr: "ACR TR5 (Highly Suspicious)",
  ktirads: "K-TIRADS 5 (High Suspicion)",
  eutirads: "EU-TIRADS 5 (High Risk)",
};
const ORADS = { us: "O-RADS US 5", mri: "O-RADS MRI 5" };

const BUILT = existsSync(".next/server/app/ko/rads/tirads.html");

describe.skipIf(!BUILT)("criteria on the built pages of calculators with several systems", () => {
  it.each([
    ["en", "tirads", "acr", TIRADS],
    ["ko", "tirads", "ktirads", TIRADS],
    ["en", "orads", "us", ORADS],
    ["ko", "orads", "us", ORADS],
  ])("%s/%s shows %s and holds the others closed", (lang, slug, shown, rows) => {
    const html = page(lang, slug);
    const closed = (html.match(/<details[\s\S]*?<\/details>/g) ?? []).filter((d) => d.includes("<table"));
    expect(closed).toHaveLength(Object.keys(rows).length - 1);
    for (const d of closed) expect(d).not.toMatch(/^<details[^>]*\sopen/);
    for (const [system, text] of Object.entries(rows)) {
      expect(html.split(`>${text}<`)).toHaveLength(2);
      expect(closed.some((d) => d.includes(`>${text}<`))).toBe(system !== shown);
    }
  });
});
