import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import RadsPageHeader from "@/components/rads/RadsPageHeader";
import RadsPageInfo from "@/components/rads/RadsPageInfo";
import CriteriaSection, { type CriteriaContent } from "@/components/rads/CriteriaSection";
import type { LiradsExtension } from "@/lib/rads/liradsPages";
import { buildFaqJsonLd } from "@/lib/rads/pageCopy";
import { DATE_MODIFIED, LAST_REVIEWED, radsBreadcrumbItems } from "@/lib/rads/registry";
import { SITE_AUTHOR, buildAlternates, buildBreadcrumb, ogUrl } from "@/lib/seo";
import LiradsPageNav from "./LiradsPageNav";

export type ExtensionText = {
  title: string;
  description: string;
  keywords: string[];
  heading: string;
  subtitle: string;
  criteria: readonly CriteriaContent[];
  faq: readonly { q: string; a: string }[];
  disclaimer: string;
  source: string;
};

const TEXT = {
  en: { disclaimer: "Disclaimer", source: "Source" },
  ko: { disclaimer: "면책 조항", source: "출처" },
};

export function extensionMetadata(lang: string, page: LiradsExtension, text: ExtensionText): Metadata {
  const { title, description, keywords } = text;
  return { title, description, keywords, alternates: buildAlternates(lang, page.path) };
}

/** Shell of the LI-RADS pages for treatment response and US surveillance. */
export default function ExtensionPage({ lang, page, text, children }: {
  lang: "en" | "ko";
  page: LiradsExtension;
  text: ExtensionText;
  children: React.ReactNode;
}) {
  const t = TEXT[lang];
  return (
    <div className="px-4 py-5 md:px-6 md:py-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: text.title,
          description: text.description,
          url: ogUrl(lang, page.path),
          inLanguage: lang,
          about: { "@type": "MedicalTest", name: page.name },
          author: SITE_AUTHOR,
          reviewedBy: SITE_AUTHOR,
          lastReviewed: page.datePublished > LAST_REVIEWED ? page.datePublished : LAST_REVIEWED,
          datePublished: page.datePublished,
          dateModified: DATE_MODIFIED,
          citation: page.citation,
        }}
      />
      <JsonLd data={buildBreadcrumb(lang, [...radsBreadcrumbItems(lang, "lirads"), { name: page.label, path: page.path }])} />
      <div className="mx-auto max-w-6xl">
        <RadsPageHeader slug="lirads" lang={lang} title={text.heading} subtitle={text.subtitle} covers={page.covers}>
          <LiradsPageNav lang={lang} current={page.path} />
        </RadsPageHeader>
        {children}
        <div className="max-w-4xl">
          {text.criteria.map((content) => (
            <CriteriaSection key={content.heading} content={content} />
          ))}
          <RadsPageInfo
            lang={lang}
            slug="lirads"
            app={{ name: `Aperivue ${page.name} Calculator`, path: page.path }}
            faq={buildFaqJsonLd(text.faq, lang)}
          />
          <footer className="mt-10 space-y-2 border-t border-border pt-5 text-xs leading-relaxed text-foreground/70">
            <p><strong>{t.disclaimer}:</strong> {text.disclaimer}</p>
            <p><strong>{t.source}:</strong> {text.source}</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
