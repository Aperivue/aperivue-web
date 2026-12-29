import { describe, expect, it } from "vitest";
import { RADS_NOTICE, radsNotice } from "./notice";
import { RADS_REGISTRY } from "./registry";

describe("RADS notice", () => {
  it.each(RADS_REGISTRY.map((r) => r.slug))("names the bodies, marks and sources for %s", (slug) => {
    const entry = RADS_NOTICE[slug];
    expect(entry).toBeDefined();
    expect(entry.bodies.length).toBeGreaterThan(0);
    expect(entry.sources.length).toBeGreaterThan(0);
    for (const { href } of entry.sources) expect(href).toMatch(/^https:\/\//);
    for (const lang of ["en", "ko"]) {
      const { text } = radsNotice(lang, slug);
      for (const body of entry.bodies) expect(text).toContain(body);
      for (const { mark } of entry.marks) expect(text).toContain(mark);
    }
  });

  it.each(["en", "ko"])("says who holds the copyright and never that permission was given (%s)", (lang) => {
    for (const slug of [undefined, ...RADS_REGISTRY.map((r) => r.slug)]) {
      const { text } = radsNotice(lang, slug);
      expect(text).toMatch(lang === "ko" ? /저작권은 각 저자와 발행 기관에 있습니다/ : /Copyright in the originals remains/);
      expect(text).not.toMatch(/with permission|permission of|licensed|허가를 받아|허락을 받/i);
    }
  });

  it("names each body once on the index and lists every source", () => {
    const { text, sources } = radsNotice("en");
    expect(text.split("European Thyroid Association")).toHaveLength(2);
    expect(sources).toHaveLength(Object.values(RADS_NOTICE).flatMap((entry) => entry.sources).length);
  });
});
