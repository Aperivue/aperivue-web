import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";
import { notFound } from "next/navigation";
import { buildAlternates, SKILL_COUNT } from "@/lib/seo";
import { RADS_BY_REGION, RADS_REGISTRY } from "@/lib/rads/registry";
import { radsListing } from "@/lib/rads/listing";
import CategoryScale from "@/components/rads/CategoryScale";
import RecentRads from "@/components/rads/RecentRads";
import Sinogram from "@/components/Sinogram";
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

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { home: t, nav } = await getDictionary(lang as Locale);
  const loc = lang === "ko" ? "ko" : "en";
  const posts = getAllPosts(lang).slice(0, 3);

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="py-12 md:py-14">
        <div className="mx-auto grid max-w-6xl px-6 items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <div>
            {/* The headline is English on both home pages. */}
            <h1 lang="en" className="text-4xl font-semibold leading-[1.2] tracking-tight md:text-5xl">
              {t.hero}{" "}
              <span className="block">{t.heroHighlight}</span>
            </h1>
            <p className="mt-6 max-w-lg break-keep text-lg leading-relaxed text-foreground/80">
              {t.intro.replace("{count}", String(RADS_REGISTRY.length))}
            </p>
            <RecentRads lang={lang} label={nav.radsRecent} />
            <div className="mt-8 flex flex-wrap gap-3 in-data-rads-recent:mt-4">
              <Link
                href={`/${lang}/rads`}
                className="rounded-md border border-primary bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark in-data-rads-recent:border-foreground/40 in-data-rads-recent:bg-transparent in-data-rads-recent:text-foreground in-data-rads-recent:hover:bg-muted"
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
          <Sinogram lang={loc} />
        </div>
      </section>

      {/* RADS calculators */}
      <section id="tools" className="scroll-mt-16 border-t border-border bg-muted py-12">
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
          <p className="mt-2 max-w-3xl break-keep text-foreground/80">{t.toolsSub}</p>
          <div className="mt-6 border-t-2 border-foreground/80">
            {RADS_BY_REGION.map((region) => (
              <section key={region.id} className="border-b border-border lg:grid lg:grid-cols-[7.5rem_1fr]">
                <h3 className="py-3 text-sm font-semibold lg:py-3.5 lg:text-base">{region.name[loc]}</h3>
                <ul className="grid gap-px bg-border sm:grid-cols-2">
                  {region.entries.map((r) => (
                    <li key={r.slug} className="bg-surface sm:only:col-span-2">
                      <Link
                        href={`/${lang}/rads/${r.slug}`}
                        className="group flex h-full min-h-12 flex-wrap content-center items-center justify-between gap-x-4 px-4 py-2 sm:content-start sm:items-end sm:gap-y-2 sm:py-3"
                      >
                        <span className="flex basis-full items-baseline justify-between gap-4">
                          <span className="whitespace-nowrap text-lg font-semibold group-hover:text-primary sm:text-xl">{r.name}</span>
                          <span className="hidden text-right font-mono text-xs text-foreground/70 sm:block">
                            {radsListing(r.slug, loc).version}
                          </span>
                          <span className="text-right text-sm text-foreground/80 sm:hidden">{radsListing(r.slug, loc).organ[loc]}</span>
                        </span>
                        {/* On a phone the list is names only, so that the last one is close too. */}
                        <span className="hidden flex-1 self-center text-sm text-foreground/80 sm:block">
                          {radsListing(r.slug, loc).organ[loc]}
                        </span>
                        <span className="hidden w-64 sm:block">
                          <CategoryScale scale={radsListing(r.slug, loc).scale} label={t.scaleLabel} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <p className="mt-4 hidden break-keep text-xs leading-relaxed text-foreground/70 sm:block">{t.scaleNote}</p>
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
