import { afterEach, describe, expect, it, vi } from "vitest";
import { addRecent, knownRecent, recentCss, recentScript } from "./recent";
import { RADS_BY_REGION, RADS_REGISTRY } from "./registry";

const slugs = RADS_REGISTRY.map((r) => r.slug);

/** What the head script writes on <html> for a stored text. */
function fromScript(stored: string | null): string {
  let value = "";
  vi.stubGlobal("localStorage", { getItem: () => stored });
  vi.stubGlobal("document", { documentElement: { setAttribute: (_: string, v: string) => (value = v) } });
  new Function(recentScript(slugs))();
  return value;
}

afterEach(() => vi.unstubAllGlobals());

describe("recent calculators", () => {
  it("keeps the last three, newest first, each once", () => {
    expect(addRecent(null, "perads")).toBe("perads");
    expect(addRecent("perads lungrads", "perads")).toBe("perads lungrads");
    expect(addRecent("perads lungrads tirads", "lungrads")).toBe("lungrads perads tirads");
    expect(addRecent("perads lungrads tirads", "orads")).toBe("orads perads lungrads");
  });

  it.each([
    [null, ""],
    ["", ""],
    ["gone <b>", ""],
    ["gone perads tirads", "perads tirads"],
  ])("shows only known calculators for %j, in the head script as after a page change", (stored, shown) => {
    expect(knownRecent(stored, slugs)).toBe(shown);
    expect(fromScript(stored)).toBe(shown);
  });

  it("has a display rule for every calculator", () => {
    for (const slug of slugs) expect(recentCss(slugs)).toContain(`[data-recent="${slug}"]`);
  });
});

describe("calculators by region", () => {
  it("lists every calculator once, in registry order", () => {
    expect(RADS_BY_REGION.flatMap((r) => r.entries)).toEqual(RADS_REGISTRY);
    for (const region of RADS_BY_REGION) expect(region.entries.length).toBeGreaterThan(0);
  });
});
