import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Reads the built page, so it runs only after `npm run build`, as in CI. */
const page = (lang: string) => {
  const html = readFileSync(`.next/server/app/${lang}/rads/tirads.html`, "utf8");
  // The page data in the scripts repeats the text; only the markup counts.
  return html.replace(/<script[\s\S]*?<\/script>/g, "");
};

const TOP_CATEGORY = {
  acr: "ACR TR5 (Highly Suspicious)",
  ktirads: "K-TIRADS 5 (High Suspicion)",
  eutirads: "EU-TIRADS 5 (High Risk)",
};

const BUILT = existsSync(".next/server/app/ko/rads/tirads.html");

describe.skipIf(!BUILT)("criteria on the built TI-RADS page", () => {
  it.each([
    ["en", "acr"],
    ["ko", "ktirads"],
  ] as const)("%s shows %s and holds the other two closed", (lang, shown) => {
    const html = page(lang);
    const closed = (html.match(/<details[\s\S]*?<\/details>/g) ?? []).filter((d) => d.includes("<table"));
    expect(closed).toHaveLength(2);
    for (const d of closed) expect(d).not.toMatch(/^<details[^>]*\sopen/);
    for (const [system, text] of Object.entries(TOP_CATEGORY)) {
      expect(html.split(`>${text}<`)).toHaveLength(2);
      expect(closed.some((d) => d.includes(`>${text}<`))).toBe(system !== shown);
    }
  });
});
