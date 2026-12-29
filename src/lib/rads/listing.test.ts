import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RADS_LISTING, radsListing } from "./listing";
import { RADS_REGISTRY } from "./registry";

describe("RADS listing", () => {
  it.each(RADS_REGISTRY.map((r) => r.slug))("has an entry and a figure for %s", (slug) => {
    expect(RADS_LISTING[slug]).toBeDefined();
    expect(existsSync(`public/organs/${slug}.svg`)).toBe(true);
  });

  it("puts K-TIRADS first on the Korean pages only", () => {
    expect(radsListing("tirads", "ko").version).toMatch(/^K-TIRADS/);
    expect(radsListing("tirads", "ko").scale.ordered).toEqual(["2", "3", "4", "5"]);
    expect(radsListing("tirads", "en")).toBe(RADS_LISTING.tirads);
    expect(radsListing("lungrads", "ko")).toEqual(RADS_LISTING.lungrads);
  });
});
