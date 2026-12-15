import { describe, expect, it } from "vitest";
import { isCurrentSection, retiredToolsPath, siteNav } from "./nav";
import en from "@/app/[lang]/dictionaries/en.json";
import ko from "@/app/[lang]/dictionaries/ko.json";
import lastmod from "@/content/data/lastmod.json";

describe("site menu", () => {
  it("opens the skills and the RADS calculators directly", () => {
    expect(siteNav("en", en.nav)).toEqual([
      { href: "/en/skills", label: "MedSci Skills" },
      { href: "/en/rads", label: "RADS Calculators" },
      { href: "/en/lectures", label: "Lectures" },
      { href: "/en/blog", label: "Blog" },
      { href: "/en/about", label: "About" },
    ]);
    expect(siteNav("ko", ko.nav).map((l) => l.label)).toEqual([
      "MedSci Skills",
      "RADS 계산기",
      "강의",
      "블로그",
      "소개",
    ]);
  });

  it("marks exactly one section as current", () => {
    const current = (path: string) =>
      siteNav("en", en.nav)
        .filter((l) => isCurrentSection(path, l.href))
        .map((l) => l.href);
    expect(current("/en/skills/verify-refs")).toEqual(["/en/skills"]);
    expect(current("/en/rads/tirads")).toEqual(["/en/rads"]);
    expect(current("/en/rads")).toEqual(["/en/rads"]);
    expect(current("/en")).toEqual([]);
  });

  it("sends the retired tools page to the home tools section", () => {
    expect(retiredToolsPath("/products", "ko")).toBe("/ko#tools");
    expect(retiredToolsPath("/products-list", "en")).toBeNull();
    expect(Object.keys(lastmod).filter((p) => p.endsWith("/products"))).toEqual([]);
  });
});
