import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";
import { notFound } from "next/navigation";
import { buildAlternates, SKILL_COUNT } from "@/lib/seo";
import { RADS_REGISTRY } from "@/lib/rads/registry";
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

/** Organ each calculator covers, shown under its name on the home grid. */
const RADS_ORGAN: Record<string, { ko: string; en: string }> = {
  tirads: { ko: "갑상선 초음파", en: "Thyroid US" },
  lungrads: { ko: "폐암 검진 CT", en: "Lung screening CT" },
  birads: { ko: "유방 영상", en: "Breast imaging" },
  lirads: { ko: "간 CT·MRI", en: "Liver CT/MRI" },
  pirads: { ko: "전립선 MRI", en: "Prostate MRI" },
  orads: { ko: "난소·부속기", en: "Ovary/adnexa" },
};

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

function ReportExample({ title, caseLabel, points }: { title: string; caseLabel: string; points: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border bg-surface">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 px-6 pt-5">
        <span className="font-semibold">{title}</span>
        <span className="text-xs text-foreground/70">{caseLabel}</span>
      </figcaption>
      <dl className="px-6 pt-2 text-sm">
        {EXAMPLE.findings.map(([feature, finding, score]) => (
          <div key={feature} className="flex gap-3 border-b border-border py-2">
            <dt className="w-28 shrink-0 text-foreground/70">{feature}</dt>
            <dd className="flex flex-1 justify-between gap-3">
              <span>{finding}</span>
              <span className="tabular-nums">{score}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="flex flex-wrap items-baseline gap-x-3 px-6 py-4">
        <strong className="text-3xl font-bold tracking-tight">{EXAMPLE.category}</strong>
        <span className="text-sm text-foreground/80">
          {points}, {EXAMPLE.advice}
        </span>
      </p>
      <p className="bg-slate-900 px-6 py-4 font-mono text-xs leading-relaxed text-slate-200">
        IMPRESSION:
        <br />
        {EXAMPLE.impression}
      </p>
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
      <section className="py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl px-6 items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-accent-text">
              {t.eyebrow}
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.15] tracking-tight md:text-6xl">
              {t.hero}{" "}
              <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text pb-1 text-transparent">
                {t.heroHighlight}
              </span>
            </h1>
            <p className="mt-6 max-w-lg break-keep text-lg leading-relaxed text-foreground/80">
              {t.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${lang}/rads`}
                className="rounded-full bg-gradient-to-r from-primary to-accent-text px-7 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                {t.ctaRads}
              </Link>
              <Link
                href={`/${lang}/skills`}
                className="rounded-full border border-border px-7 py-3 text-sm font-semibold transition-colors hover:bg-muted"
              >
                {t.ctaSkills}
              </Link>
            </div>
          </div>
          <ReportExample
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
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {RADS_REGISTRY.map((r) => (
              <Link
                key={r.slug}
                href={`/${lang}/rads/${r.slug}`}
                className="group rounded-xl border border-border bg-surface p-5 transition-shadow hover:shadow-lg"
              >
                <p className="text-lg font-semibold group-hover:text-primary">{r.name}</p>
                <p className="mt-1 text-sm text-foreground/80">{RADS_ORGAN[r.slug]?.[loc] ?? ""}</p>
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
