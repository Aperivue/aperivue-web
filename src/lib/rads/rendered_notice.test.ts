import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Reads the built HTML, because the disclaimer comes from the layout and the notice from the page:
 * only the finished page shows whether one of them is missing or printed twice.
 * Runs only after `npm run build`.
 */
const APP = resolve(__dirname, "../../../.next/server/app");
const LABELS = {
  en: { disclaimer: "Disclaimer:", notice: "Copyright and sources:" },
  ko: { disclaimer: "면책 조항:", notice: "저작권 및 출처 고지:" },
};

const pages = (["en", "ko"] as const).flatMap((lang) => {
  const dir = resolve(APP, lang);
  if (!existsSync(resolve(dir, "rads.html"))) return [];
  const calculators = (readdirSync(resolve(dir, "rads"), { recursive: true }) as string[])
    .filter((file) => file.endsWith(".html"))
    .map((file) => `rads/${file}`);
  return ["rads.html", ...calculators].map((file) => ({ lang, file, path: resolve(dir, file) }));
});

const visibleText = (html: string) =>
  html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, "");

describe.skipIf(pages.length === 0)("rendered RADS notices (built HTML)", () => {
  it.each(pages)("$lang/$file shows the disclaimer and the copyright notice once each", ({ lang, path }) => {
    const text = visibleText(readFileSync(path, "utf8"));
    expect(text.split(/Disclaimer:|면책 조항:/)).toHaveLength(2);
    expect(text).toContain(LABELS[lang].disclaimer);
    expect(text.split(LABELS[lang].notice)).toHaveLength(2);
  });
});
