import type { Metadata } from "next";
import Image from "next/image";
import { Fragment } from "react";
import { getDictionary, hasLocale, type Locale } from "../../dictionaries";
import { notFound } from "next/navigation";
import { buildAlternates } from "@/lib/seo";
import { SOCIAL_LINKS, externalProps } from "@/lib/social";

/** Selected papers, newest first. The full list lives on Google Scholar. */
const PUBLICATIONS: {
  title: string;
  journal: string;
  doi: string;
  role: "firstAuthor" | "coFirstAuthor";
  press?: { outlet: string; href: string }[];
}[] = [
  {
    title:
      "Incidental Emphysema on Health Screening Chest CT Imaging and All-Cause Mortality in a Korean Cohort",
    journal: "CHEST, 2026",
    doi: "10.1016/j.chest.2026.08.014",
    role: "firstAuthor",
  },
  {
    title: "Human-in-the-loop validation of a sequential multi-LLM medical education pipeline",
    journal: "npj Digital Medicine, 2026",
    doi: "10.1038/s41746-026-02978-8",
    role: "firstAuthor",
    press: [
      { outlet: "청년의사", href: "https://www.docdocdoc.co.kr/news/articleView.html?idxno=3042034" },
      { outlet: "데일리메디", href: "https://www.dailymedi.com/news/news_view.php?wr_id=939735" },
      { outlet: "더메디컬", href: "https://www.themedical.kr/news/articleView.html?idxno=3425" },
      { outlet: "서울아산병원 뉴스룸", href: "https://news.amc.seoul.kr/news/con/detail.do?cntId=12136" },
    ],
  },
  {
    title: "Multimodal Large Language Models in Medical Imaging: Current State and Future Directions",
    journal: "Korean Journal of Radiology, 2025",
    doi: "10.3348/kjr.2025.0599",
    role: "coFirstAuthor",
  },
];

const SCHOLAR_URL = "https://scholar.google.com/citations?user=HDrzyXAAAAAJ";

const linkClass =
  "text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: "About",
    description: "About Aperivue and Yoojin Nam — Medical AI researcher and developer.",
    alternates: buildAlternates(lang, "/about"),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang as Locale)).about;

  return (
    <main className="mx-auto flex max-w-4xl flex-1 flex-col px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        {t.title}
      </h1>

      <section className="mt-12 flex flex-col gap-8 md:flex-row">
        <div className="shrink-0">
          <Image
            src="/images/yoojin-nam.jpg"
            alt="Yoojin Nam"
            width={200}
            height={200}
            className="rounded-2xl object-cover"
          />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">{lang === "ko" ? "남유진" : "Yoojin Nam, M.D."}</h2>
          <p className="mt-1 text-sm text-foreground/60">
            {t.founderTitle}
          </p>
          <p className="mt-4 leading-relaxed text-foreground/80">
            {t.bio1}
          </p>
          <p className="mt-3 leading-relaxed text-foreground/80">
            {t.bio2}
          </p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">{t.mission}</h2>
        <p className="mt-4 leading-relaxed text-foreground/80">
          {t.missionText}
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">{t.recognition}</h2>
        <div className="mt-6">
          <p className="font-semibold">{t.awardTitle}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80">{t.awardDetail}</p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">{t.publications}</h2>
        <ul className="mt-6 space-y-6">
          {PUBLICATIONS.map((paper) => (
            <li key={paper.doi}>
              <a
                href={`https://doi.org/${paper.doi}`}
                {...externalProps}
                lang="en"
                className={`font-medium ${linkClass}`}
              >
                {paper.title}
              </a>
              <p className="mt-1 text-sm text-foreground/60">
                <span lang="en">{paper.journal}</span> · {t[paper.role]}
              </p>
              {paper.press && (
                <p className="mt-1 text-sm text-foreground/60">
                  {t.press}:{" "}
                  {paper.press.map((item, i) => (
                    <Fragment key={item.href}>
                      {i > 0 && " · "}
                      <a
                        href={item.href}
                        {...externalProps}
                        lang="ko"
                        className={`whitespace-nowrap ${linkClass}`}
                      >
                        {item.outlet}
                      </a>
                    </Fragment>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm">
          <a href={SCHOLAR_URL} {...externalProps} className={`font-medium ${linkClass}`}>
            {t.scholar}{" "}&rarr;
          </a>
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">{t.timeline}</h2>
        <div className="mt-6 space-y-4 border-l-2 border-primary/30 pl-6">
          {[
            { year: "2011", text: "KAIST — B.S. in Biological Sciences" },
            { year: "2016", text: "Yonsei University College of Medicine — M.D." },
            { year: "2021", text: "Samsung Changwon Hospital — Radiology Resident" },
            { year: "2024", text: "MI2RL, Asan Medical Center — Medical AI Research" },
            { year: "2026", text: "Aperivue founded" },
            { year: "2026", text: "Asan Medical Center — Neuroradiology Fellow" },
            { year: "2026", text: "KCR 2026 — KSR Most-Cited KJR Article Award" },
          ].map((item) => (
            <div key={item.year + item.text} className="relative">
              <div className="absolute -left-[1.65rem] top-1 h-3 w-3 rounded-full bg-primary" />
              <p className="text-sm font-semibold text-primary">{item.year}</p>
              <p className="text-sm text-foreground/70">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mt-16">
        <h2 className="text-2xl font-semibold">{t.contact}</h2>
        <p className="mt-4 text-foreground/60">
          {t.contactSub}
        </p>
        <dl className="mt-6 border-t border-border">
          {SOCIAL_LINKS.map((item) => (
            <div
              key={item.label}
              className="flex flex-col gap-1 border-b border-border py-3 sm:flex-row sm:gap-6"
            >
              <dt className="text-sm text-foreground/60 sm:w-24 sm:pt-0.5">{item.label}</dt>
              <dd>
                <a
                  href={item.href}
                  {...(item.external ? externalProps : {})}
                  className={`font-medium ${linkClass}`}
                >
                  {item.text}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
