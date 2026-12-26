import type { Metadata } from "next";
import Link from "next/link";
import RadsPageHeader from "@/components/rads/RadsPageHeader";
import CriteriaSection, { type CriteriaContent } from "@/components/rads/CriteriaSection";
import type { RadsListing } from "@/lib/rads/listing";

/**
 * Shell of the LI-RADS pages that are not released yet: treatment response and US surveillance.
 *
 * They wait for ACR's written permission. Until then they stay out of the calculator row, the RADS
 * index, the sitemap, /llms.txt and the LI-RADS page, carry no structured data, and are not indexed.
 * The pull request that added them lists the steps of the release.
 */
export const UNRELEASED_ROBOTS: Metadata["robots"] = { index: false, follow: false };

export type ExtensionText = {
  heading: string;
  subtitle: string;
  criteria: readonly CriteriaContent[];
  disclaimer: string;
  source: string;
};

const TEXT = {
  en: { draft: "Draft for review. Not released.", back: "LI-RADS CT/MRI diagnostic calculator", disclaimer: "Disclaimer", source: "Source" },
  ko: { draft: "검토용 초안이며 아직 공개하지 않았습니다.", back: "LI-RADS CT/MRI 진단 계산기", disclaimer: "면책 조항", source: "출처" },
};

export default function ExtensionPage({ lang, covers, text, children }: {
  lang: "en" | "ko";
  covers: Pick<RadsListing, "organ" | "version">;
  text: ExtensionText;
  children: React.ReactNode;
}) {
  const t = TEXT[lang];
  return (
    <div className="px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto max-w-6xl">
        <p className="mb-4 border-l-4 border-foreground/80 pl-3 text-sm font-medium">{t.draft}</p>
        <RadsPageHeader slug="lirads" lang={lang} title={text.heading} subtitle={text.subtitle} covers={covers} />
        {children}
        <div className="max-w-4xl">
        {text.criteria.map((content) => (
          <CriteriaSection key={content.heading} content={content} />
        ))}
        <p className="mt-8 text-sm">
          <Link href={`/${lang}/rads/lirads`} className="font-medium text-primary hover:underline">
            {t.back} &rarr;
          </Link>
        </p>
        <footer className="mt-10 space-y-2 border-t border-border pt-5 text-xs leading-relaxed text-foreground/70">
          <p><strong>{t.disclaimer}:</strong> {text.disclaimer}</p>
          <p><strong>{t.source}:</strong> {text.source}</p>
        </footer>
        </div>
      </div>
    </div>
  );
}
