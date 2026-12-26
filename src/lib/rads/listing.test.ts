import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RADS_LISTING } from "./listing";
import { RADS_REGISTRY } from "./registry";

describe("RADS listing", () => {
  it.each(RADS_REGISTRY.map((r) => r.slug))("has an entry and a figure for %s", (slug) => {
    expect(RADS_LISTING[slug]).toBeDefined();
    expect(existsSync(`public/figures/${slug}.svg`)).toBe(true);
  });
});
