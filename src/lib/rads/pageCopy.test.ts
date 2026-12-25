import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RADS_REGISTRY } from "./registry";
import { RADS_KO_META, guideSlug } from "./pageCopy";
import { radsManifest } from "./manifest";

const slugs = RADS_REGISTRY.map((r) => r.slug);

describe("RADS page copy", () => {
  it("has a Korean title that names the system, for the portal and every calculator", () => {
    expect(Object.keys(RADS_KO_META).sort()).toEqual(["index", ...slugs].sort());
    for (const { slug, name } of RADS_REGISTRY) {
      expect(RADS_KO_META[slug].title).toContain(`${name} 계산기`);
      expect(RADS_KO_META[slug].description).toMatch(/[가-힣]/);
    }
  });

  it("links to guides that exist in both languages", () => {
    for (const slug of [undefined, ...slugs])
      for (const lang of ["en", "ko"])
        expect(existsSync(`src/content/blog/${guideSlug(slug)}.${lang}.mdx`)).toBe(true);
  });
});

describe("RADS manifest", () => {
  it.each(["en", "ko"])("stays inside /%s/rads and uses icons that exist", (lang) => {
    const m = radsManifest(lang);
    expect(m.scope).toBe(`/${lang}/rads`);
    expect(m.start_url).toBe(`/${lang}/rads`);
    expect(m.shortcuts?.map((s) => s.url)).toEqual(slugs.map((s) => `/${lang}/rads/${s}`));
    for (const icon of m.icons ?? []) expect(existsSync(`public${icon.src}`)).toBe(true);
  });
});
