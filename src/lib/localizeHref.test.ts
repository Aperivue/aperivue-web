import { describe, expect, it } from "vitest";
import { localizeHref } from "./localizeHref";

describe("localizeHref", () => {
  it.each([
    ["/rads/tirads", "ko", "/ko/rads/tirads"],
    ["/rads/tirads", "en", "/en/rads/tirads"],
    ["/", "ko", "/ko"],
    ["/#tools", "ko", "/ko#tools"],
    ["/about#contact", "ko", "/ko/about#contact"],
    ["/rads?from=blog", "en", "/en/rads?from=blog"],
  ] as const)("adds the language: %s (%s)", (href, lang, expected) => {
    expect(localizeHref(href, lang)).toBe(expected);
  });

  it("treats a language as a whole path segment", () => {
    expect(localizeHref("/energy", "ko")).toBe("/ko/energy");
    expect(localizeHref("/korea", "en")).toBe("/en/korea");
  });

  it("looks for a file extension in the path only", () => {
    expect(localizeHref("/rads?v=2.1", "ko")).toBe("/ko/rads?v=2.1");
    expect(localizeHref("/rads#v2.1", "ko")).toBe("/ko/rads#v2.1");
  });

  it.each([
    "/ko",
    "/ko/rads",
    "/en",
    "/en/rads/tirads",
    "/en#tools",
    "/ko?from=blog",
    "https://aperivue.com/rads",
    "//example.com/rads",
    "mailto:someone@example.com",
    "#disclaimer",
    "rads/tirads",
    "/images/figure.png",
    "/files/slides.pdf?download=1",
    "",
  ])("leaves %j unchanged in either language", (href) => {
    expect(localizeHref(href, "ko")).toBe(href);
    expect(localizeHref(href, "en")).toBe(href);
  });
});
