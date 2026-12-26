import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";
import { notFound } from "next/navigation";
import { buildAlternates, SKILL_COUNT } from "@/lib/seo";
import { RADS_REGISTRY } from "@/lib/rads/registry";
import { RADS_LISTING } from "@/lib/rads/listing";
import ThyroidFigure from "@/components/rads/ThyroidFigure";
import { getAllPosts } from "@/lib/blog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  // title/description/openGraph inherit from the root layout; only canonical + hreflang here.
  return { alternates: buildAlternates(lang, "") };
}

/** One case as the TI-RADS calculator scores and reports it (ACR TI-RADS 2017). */
const EXAMPLE = {
  findings: [
    ["Composition", "Solid or almost completely solid", 2],
    ["Echogenicity", "Hypoechoic", 2],
    ["Shape", "Wider-than-tall", 0],
    ["Margin", "Lobulated or irregular", 2],
    ["Echogenic foci", "None or large comet-tail artifacts", 0],
  ],
  category: "TR4",
  advice: "FNA recommended",
  impression:
    "1. Nodule 1 (Right lobe — mid, 1.6 cm): TR4 (Moderately Suspicious). FNA recommended",
} as const;

/** Point ranges of ACR TI-RADS 2017, as in scoreAcrTirads. */
const ACR_POINTS = [
  ["TR1", "0"],
  ["TR2", "2"],
  ["TR3", "3"],
  ["TR4", "4–6"],
  ["TR5", "≥7"],
];

function ReportExample({
  lang,
  title,
  caseLabel,
  points,
}: {
  lang: "en" | "ko";
  title: string;
  caseLabel: string;
  points: string;
}) {
  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-2 border-foreground/80 py-2.5">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-foreground/70">{caseLabel}</span>
      </figcaption>
      <ThyroidFigure lang={lang} />
      <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-[1.25fr_1fr]">
        <dl className="border-t border-foreground/40 text-[13px]">
          {EXAMPLE.findings.map(([feature, finding, score]) => (
            <div key={feature} className="flex gap-3 border-b border-border py-1.5">
              <dt className="w-24 shrink-0 text-foreground/70">{feature}</dt>
              <dd className="flex flex-1 justify-between gap-3">
                <span>{finding}</span>
                <span className="font-mono">{score}</span>
              </dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <strong className="text-4xl font-semibold leading-none tracking-tight text-primary">{EXAMPLE.category}</strong>
            <span className="text-[13px] text-foreground/80">
              {points}, {EXAMPLE.advice}
            </span>
          </p>
          <ol className="mt-4 flex gap-1 font-mono text-[11px] leading-none">
            {ACR_POINTS.map(([category, range]) => {
              const current = category === EXAMPLE.category;
              return (
                <li key={category} className={`flex-1 ${current ? "font-semibold text-primary" : "text-foreground/70"}`}>
                  <span aria-hidden className={`mb-1.5 block h-1.5 ${current ? "bg-primary" : "bg-border"}`} />
                  {category}
                  <span className="mt-1 block">{range}</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-foreground/80">
            IMPRESSION:
            <br />
            {EXAMPLE.impression}
          </p>
        </div>
      </div>
    </figure>
  );
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang as Locale)).home;
  const loc = lang === "ko" ? "ko" : "en";
  const posts = getAllPosts(lang).slice(0, 3);

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="py-12 md:py-14">
        <div className="mx-auto grid max-w-6xl px-6 items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <div>
            <h1 className="text-4xl font-semibold leading-[1.25] tracking-tight md:text-5xl">
              {t.hero}{" "}
              <span className="block">
                {t.heroHighlight}
              </span>
            </h1>
            <p className="mt-6 max-w-lg break-keep text-lg leading-relaxed text-foreground/80">
              {t.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${lang}/rads`}
                className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                {t.ctaRads}
              </Link>
              <Link
                href={`/${lang}/skills`}
                className="rounded-md border border-foreground/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-muted"
              >
                {t.ctaSkills}
              </Link>
            </div>
          </div>
          <ReportExample
            lang={loc}
            title={t.exampleTitle}
            caseLabel={t.exampleCase}
            points={t.examplePoints}
          />
        </div>
      </section>

      {/* RADS calculators */}
      <section id="tools" className="scroll-mt-16 border-t border-border bg-muted py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-3xl font-semibold tracking-tight">{t.toolsTitle}</h2>
            <Link
              href={`/${lang}/rads`}
              className="text-sm font-medium text-primary hover:underline"
            >
              {t.radsAll} &rarr;
            </Link>
          </div>
          <p className="mt-3 max-w-2xl break-keep text-foreground/80">{t.toolsSub}</p>
          <div className="mt-8 grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-3">
            {RADS_REGISTRY.map((r) => (
              <Link
                key={r.slug}
                href={`/${lang}/rads/${r.slug}`}
                className="group flex flex-col-reverse justify-end gap-3 bg-surface p-4 md:flex-row md:items-start md:justify-between md:p-5"
              >
                <div>
                  <p className="text-lg font-semibold group-hover:text-primary">{r.name}</p>
                  <p className="mt-1 text-sm text-foreground/80">{RADS_LISTING[r.slug].organ[loc]}</p>
                  <p className="mt-3 text-xs text-foreground/70">{RADS_LISTING[r.slug].version}</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG gains nothing from next/image */}
                <img
                  src={`/figures/${r.slug}.svg`}
                  alt=""
                  width={240}
                  height={180}
                  loading="lazy"
                  className="h-auto w-full bg-white md:w-40 md:shrink-0"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MedSci Skills */}
      <section className="border-t border-border bg-surface py-16">
        <div className="mx-auto grid max-w-6xl px-6 gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">{t.skillsTitle}</h2>
            <p className="mt-4 break-keep leading-relaxed text-foreground/80">
              {t.skillsDesc.replace("{count}", String(SKILL_COUNT))}
            </p>
            <Link
              href={`/${lang}/skills`}
              className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
            >
              {t.skillsLink} &rarr;
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-8">
            {t.skillsSteps.map((step) => (
              <li key={step} className="border-t border-border py-4 font-medium">
                {step}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Maker and recent posts */}
      <section className="border-t border-border py-16">
        <div className="mx-auto grid max-w-6xl px-6 gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-xl font-semibold">{t.makerTitle}</h2>
            <p className="mt-3 break-keep leading-relaxed text-foreground/80">{t.makerText}</p>
            <Link
              href={`/${lang}/about`}
              className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
            >
              {t.makerLink} &rarr;
            </Link>
          </div>
          <div>
            <h2 className="text-xl font-semibold">{t.postsTitle}</h2>
            <ul className="mt-3">
              {posts.map((post) => (
                <li key={post.slug} className="border-t border-border">
                  <Link
                    href={`/${lang}/blog/${post.slug}`}
                    className="flex flex-col gap-x-5 gap-y-1 py-3 hover:text-primary sm:flex-row sm:items-baseline"
                  >
                    <time dateTime={post.date} className="shrink-0 text-xs tabular-nums text-foreground/70">
                      {post.date}
                    </time>
                    <span className="break-keep">{post.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
