import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { JsonLd } from "@/components/JsonLd";
import { buildAlternates, buildBreadcrumb, DEFAULT_OG_IMAGES, ogUrl } from "@/lib/seo";
import { PAPER_CHECK, SAMPLE_REPORT_URL } from "./content";

const PATH = "/skills/paper-check";
const LINK = "text-sm font-medium text-primary hover:underline";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = PAPER_CHECK[lang === "ko" ? "ko" : "en"];
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: buildAlternates(lang, PATH),
    openGraph: {
      title: t.metaTitle,
      description: t.metaDescription,
      url: ogUrl(lang, PATH),
      images: DEFAULT_OG_IMAGES,
    },
  };
}

export default async function PaperCheckPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = PAPER_CHECK[lang as "ko" | "en"];

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 break-keep px-6 py-16">
      <JsonLd
        data={buildBreadcrumb(lang, [
          { name: "MedSci Skills", path: "/skills" },
          { name: t.h1, path: PATH },
        ])}
      />
      <h1 className="text-3xl font-semibold leading-snug tracking-tight md:text-4xl">{t.h1}</h1>
      <p className="mt-4 leading-relaxed text-foreground/80">{t.lead}</p>
      <a
        href="#start"
        className="mt-8 inline-block rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
      >
        {t.startCta}
      </a>

      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.checksTitle}</h2>
        <dl className="mt-6 divide-y divide-border border-b border-t-2 border-b-border border-t-foreground/80">
          {t.checks.map(({ title, body }) => (
            <div key={title} className="grid gap-2 py-4 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
              <dt className="font-semibold">{title}</dt>
              <dd className="leading-relaxed text-foreground/80">{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.sampleTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/70">{t.sampleDesc}</p>
        <table className="mt-6 w-full border-b border-t-2 border-b-border border-t-foreground/80 text-left text-sm">
          <thead>
            <tr>
              {t.sampleHead.map((h) => (
                <th key={h} scope="col" className="py-3 pr-4 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.sampleRows.map(([item, status, why]) => (
              <tr key={item} className="border-t border-border align-top">
                <td className="py-3 pr-4">{item}</td>
                <td className="whitespace-nowrap py-3 pr-4 font-medium text-primary">{status}</td>
                <td className="py-3 leading-relaxed text-foreground/80">{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <a
          href={SAMPLE_REPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-4 inline-block ${LINK}`}
        >
          {t.sampleLink} &rarr;
        </a>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.needTitle}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-foreground/80">
          {t.needs.map((need) => (
            <li key={need}>{need}</li>
          ))}
        </ul>
      </section>

      <section id="start" className="mt-16 scroll-mt-24">
        <h2 className="text-xl font-semibold">{t.stepsTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/70">{t.stepsDesc}</p>
        <ol className="mt-6 divide-y divide-border border-b border-t-2 border-b-border border-t-foreground/80">
          {t.steps.map(({ title, body, copy, link }, i) => (
            <li key={title} className="flex gap-4 py-5">
              <span className="w-6 shrink-0 font-mono text-lg leading-7 text-primary">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold leading-7">{title}</h3>
                <p className="mt-1 leading-relaxed text-foreground/80">{body}</p>
                {copy && (
                  <p className="mt-3 select-all border border-border bg-muted p-4 text-sm leading-relaxed">
                    {copy}
                  </p>
                )}
                {link && (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-3 inline-block ${LINK}`}
                  >
                    {link.label} &rarr;
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm leading-relaxed text-foreground/70">{t.stepsNote}</p>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.moreTitle}</h2>
        <p className="mt-4 leading-relaxed text-foreground/80">{t.moreBody}</p>
        <p className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
          <Link href={`/${lang}/skills/guide/install`} className={LINK}>
            {t.moreLinks.install} &rarr;
          </Link>
          <Link href={`/${lang}/skills/guide/skills`} className={LINK}>
            {t.moreLinks.skills} &rarr;
          </Link>
          <Link href={`/${lang}/skills#example`} className={LINK}>
            {t.moreLinks.example} &rarr;
          </Link>
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.careTitle}</h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {t.cares.map(({ title, body, link }) => (
            <div key={title}>
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-foreground/80">
                {body}
                {link && (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-2 block ${LINK}`}
                  >
                    {link.label} &rarr;
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
