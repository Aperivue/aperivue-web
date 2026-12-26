import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getAllLectures, getLectureBySlug } from "@/lib/lectures";
import { getDictionary, hasLocale, type Locale } from "../../../dictionaries";
import { MDXContent } from "@/components/MDXContent";
import { buildAlternates, DEFAULT_OG_IMAGES } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateStaticParams() {
  const { getAllLectureSlugs } = await import("@/lib/lectures");
  const slugs = getAllLectureSlugs();
  return slugs.flatMap((slug) => [
    { lang: "en", slug },
    { lang: "ko", slug },
  ]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const lecture = getLectureBySlug(slug, lang);
  if (!lecture) return {};
  return {
    title: lecture.title,
    description: lecture.description,
    keywords: lecture.tags,
    alternates: buildAlternates(lang, `/lectures/${slug}`),
    openGraph: {
      title: lecture.title,
      description: lecture.description,
      type: "article",
      publishedTime: new Date(lecture.date).toISOString(),
      tags: lecture.tags,
      siteName: "Aperivue",
      url: `https://aperivue.com/${lang}/lectures/${slug}`,
      images: DEFAULT_OG_IMAGES,
    },
    twitter: {
      card: "summary_large_image",
      title: lecture.title,
      description: lecture.description,
    },
  };
}

function formatDate(date: string, lang: string) {
  const d = new Date(date);
  return d.toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function LectureDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const lecture = getLectureBySlug(slug, lang);
  if (!lecture) notFound();
  const dict = await getDictionary(lang as Locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: lecture.title,
    description: lecture.description,
    startDate: new Date(lecture.date).toISOString(),
    eventStatus:
      lecture.status === "completed"
        ? "https://schema.org/EventScheduled"
        : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: lecture.institution,
      address: lecture.locationCity ?? "",
    },
    organizer: {
      "@type": "Organization",
      name: "Aperivue",
      url: "https://aperivue.com",
    },
    performer: {
      "@type": "Person",
      name: "Yoojin Nam",
      url: "https://aperivue.com/about",
    },
  };

  const contactHref = `/${lang}/about#contact`;

  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mb-6 text-sm">
        <Link
          href={`/${lang}/lectures`}
          className="text-foreground/60 hover:text-primary"
        >
          ← {dict.lectures.title}
        </Link>
      </div>

      <article>
        <header>
          <div className="flex flex-wrap items-center gap-3 text-sm text-foreground/70">
            <time>{formatDate(lecture.date, lang)}</time>
            <span aria-hidden>·</span>
            <span>{lecture.institution}</span>
            {lecture.department && (
              <>
                <span aria-hidden>·</span>
                <span>{lecture.department}</span>
              </>
            )}
            {lecture.status === "upcoming" && (
              <span className="font-medium text-foreground">
                {dict.lectures.upcomingLectures}
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
            {lecture.title}
          </h1>
          <p className="mt-4 text-lg text-foreground/70">
            {lecture.description}
          </p>
          {lecture.tags.length > 0 && (
            <p className="mt-4 text-sm text-foreground/70">{lecture.tags.join(", ")}</p>
          )}
        </header>

        {lecture.cover && (
          <div className="relative mt-8 h-64 w-full overflow-hidden rounded-2xl bg-muted md:h-80">
            <Image
              src={lecture.cover}
              alt={lecture.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        <div className="prose prose-zinc mt-10 max-w-none dark:prose-invert">
          <MDXContent source={lecture.content} lang={lang} />
        </div>

        {lecture.photos && lecture.photos.length > 1 && (
          <section className="mt-12">
            <div className="grid grid-cols-2 gap-3">
              {lecture.photos.slice(1).map((src, i) => (
                <div
                  key={i}
                  className="relative overflow-hidden rounded-xl bg-muted"
                  style={{ aspectRatio: "4/3" }}
                >
                  <Image
                    src={src}
                    alt={`${lecture.title} — photo ${i + 2}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 360px"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {lecture.testimonials && lecture.testimonials.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold tracking-tight">
              {dict.lectures.testimonials}
            </h2>
            <div className="mt-6 space-y-4">
              {lecture.testimonials.map((t, i) => (
                <blockquote
                  key={i}
                  className="border-t border-border pt-4"
                >
                  <p className="text-foreground/80">“{t.quote}”</p>
                  {t.attribution && (
                    <footer className="mt-2 text-sm text-foreground/70">
                      — {t.attribution}
                    </footer>
                  )}
                </blockquote>
              ))}
            </div>
          </section>
        )}
      </article>

      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-xl font-semibold tracking-tight">
          {dict.lectures.proposeTitle}
        </h2>
        <p className="mt-3 max-w-xl break-keep text-foreground/80">
          {dict.lectures.proposeDesc}
        </p>
        <div className="mt-5">
          <Link
            href={contactHref}
            className="font-medium text-primary hover:underline"
          >
            {dict.lectures.proposeContact} →
          </Link>
        </div>
      </section>
    </main>
  );
}
