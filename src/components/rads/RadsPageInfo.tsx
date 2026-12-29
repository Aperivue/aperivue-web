import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE_AUTHOR, ogUrl } from "@/lib/seo";
import { RADS_BY_SLUG } from "@/lib/rads/registry";
import { guideSlug } from "@/lib/rads/pageCopy";
import { radsNotice } from "@/lib/rads/notice";

type Faq = {
  mainEntity: readonly { name: string; acceptedAnswer: { text: string } }[];
};

const TEXT = {
  en: {
    faq: "Frequently asked questions",
    guide: (name?: string) => (name ? `Read the ${name} guide` : "Read the guide to the RADS systems"),
    author: "Made by Yoojin Nam, M.D., radiologist",
    caution: "Note",
    notice: "Copyright and sources",
    reference: "Reference",
    sources: "Original sources",
  },
  ko: {
    faq: "자주 묻는 질문",
    guide: (name?: string) => (name ? `${name} 사용 안내 읽기` : "RADS 체계 안내 읽기"),
    author: "제작: 영상의학과 의사 남유진",
    caution: "유의 사항",
    notice: "저작권 및 출처 고지",
    reference: "참고문헌",
    sources: "원문",
  },
};

/**
 * Closing block of a RADS page: the FAQ, the guide link, the author and the copyright notice, all visible.
 * The FAQ is read from the JSON-LD object, so the page and its structured data cannot differ.
 */
export default function RadsPageInfo({
  lang,
  slug,
  faq,
  app,
  caution,
  reference,
}: {
  lang: string;
  slug?: string;
  faq: Faq;
  /** Name and path of the tool, for a page that is not the main page of its calculator. */
  app?: { name: string; path: string };
  /** What the reader has to know about this system. The general disclaimer is in RadsFooter, once for every page. */
  caution?: string;
  /** Citation of the publications that the calculator follows. */
  reference?: string;
}) {
  const t = lang === "ko" ? TEXT.ko : TEXT.en;
  const notice = radsNotice(lang, slug);
  const name = slug ? RADS_BY_SLUG[slug].name : undefined;

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: app?.name ?? (name ? `Aperivue ${name} Calculator` : "Aperivue RADS"),
    url: ogUrl(lang, app?.path ?? (slug ? `/rads/${slug}` : "/rads")),
    applicationCategory: "MedicalApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: SITE_AUTHOR,
  };

  return (
    <section className="mt-12 border-t-2 border-foreground/80 pt-5">
      <JsonLd data={faq} />
      <JsonLd data={webAppJsonLd} />
      <h2 className="text-lg font-semibold tracking-tight">{t.faq}</h2>
      <dl className="mt-4 space-y-4">
        {faq.mainEntity.map((item) => (
          <div key={item.name}>
            <dt className="text-sm font-semibold">{item.name}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground/70">{item.acceptedAnswer.text}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 text-sm">
        <Link href={`/${lang}/blog/${guideSlug(slug)}`} className="font-medium text-primary hover:underline">
          {t.guide(name)}
        </Link>
        <Link href={`/${lang}/about`} className="text-foreground/70 hover:text-primary hover:underline">
          {t.author}
        </Link>
      </div>
      <div className="mt-5 space-y-2 border-t border-border pt-4 text-xs leading-relaxed text-foreground/70">
        {caution && (
          <p>
            <strong>{t.caution}:</strong> {caution}
          </p>
        )}
        <p>
          <strong>{t.notice}:</strong> {notice.text}
        </p>
        {reference && (
          <p>
            <strong>{t.reference}:</strong> {reference}
          </p>
        )}
        <p>
          <strong>{t.sources}:</strong>{" "}
          {notice.sources.map((source, i) => (
            <span key={source.href}>
              {i > 0 && ", "}
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                {source.label}
              </a>
              {source.copyright && ` (${source.copyright})`}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
