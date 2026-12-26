import type { Metadata } from "next";
import { getDictionary, hasLocale, type Locale } from "../../dictionaries";
import { notFound } from "next/navigation";
import skillsEn from "@/content/data/skills.en.json";
import skillsKo from "@/content/data/skills.ko.json";
import {
  buildAlternates,
  ogUrl,
  DEFAULT_OG_IMAGES,
  SKILL_COUNT,
  DETECTOR_COUNT,
  GUIDELINE_COUNT,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { SkillsExplorer } from "./SkillsExplorer";
import { IntroVideo } from "./IntroVideo";

const skillsData = { en: skillsEn, ko: skillsKo };

/**
 * Interpolate the catalog counts into a dictionary string.
 *
 * Every piece of copy that carries a {count} placeholder must go through this — the
 * `{guidelines}` token shipped to production as literal text because the replace was
 * applied to `auditDesc` while the placeholder actually lived in `auditExamples`.
 * One helper, applied at every call site, so a placeholder cannot reach a reader again.
 */
const fillCounts = (s: string) =>
  s
    .replace("{detectors}", String(DETECTOR_COUNT))
    .replace("{guidelines}", String(GUIDELINE_COUNT))
    .replace("{count}", String(SKILL_COUNT));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const ko = lang === "ko";
  const title = ko
    ? "의학 논문 AI 스킬: 보고지침 점검·참고문헌 확인 (Claude Code)"
    : "Medical Research Skills for Claude Code, Codex, Cursor & Copilot";
  return {
    title, // bare; root template adds " | Aperivue"
    description: ko
      ? `참고문헌이 실제로 있는지, 원고가 STROBE·CONSORT·PRISMA 같은 보고지침에 맞는지 점검하는 무료 오픈소스 스킬 ${SKILL_COUNT}개. 연구 설계, 통계, 그림, 투고도 돕습니다. 클로드 코드(Claude Code), Codex, Cursor, GitHub Copilot에서 씁니다.`
      : `${SKILL_COUNT} open-source skills for the medical research lifecycle, with ${DETECTOR_COUNT} deterministic integrity detectors. Runs in Claude Code, Codex, Cursor, and GitHub Copilot.`,
    keywords: [
      "claude code skills",
      "medical research",
      "STROBE",
      "PRISMA",
      "CONSORT",
      "STARD",
      "reporting guidelines",
      "literature search",
      "anti-hallucination",
      "medical AI",
      "biostatistics",
      "publication figures",
      "systematic review",
      "meta-analysis",
      "academic writing",
    ],
    alternates: buildAlternates(lang, "/skills"),
    openGraph: {
      title,
      description: ko
        ? `의학 연구 전 과정을 돕는 무료 오픈소스 스킬 ${SKILL_COUNT}개. 의사 연구자가 만들었습니다.`
        : `${SKILL_COUNT} open-source skills for the full medical research lifecycle. Built by a physician-researcher.`,
      url: ogUrl(lang, "/skills"),
      images: DEFAULT_OG_IMAGES,
    },
  };
}

const GITHUB_URL =
  "https://github.com/Aperivue/medsci-skills";

const DEMO_URL =
  "https://github.com/Aperivue/medsci-skills/tree/main/demo";

export default async function SkillsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang as Locale)).skills;
  const data = skillsData[lang as Locale];
  const skills = data.skills;
  const pipelineSteps = data.pipelineSteps;

  const faqItems = (t.faqItems as { q: string; a: string }[]).map(({ q, a }) => ({
    q: fillCounts(q),
    a: fillCounts(a),
  }));

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "MedSci Skills",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "macOS, Windows, Linux",
    softwareRequirements:
      "Claude Code, Codex, Cursor or GitHub Copilot; Node 18+ and Python 3.9+ for the npx installer",
    description: `${SKILL_COUNT} open-source Agent Skills for clinical research: literature and references, study design, statistics, figures, reporting-guideline checks, manuscript drafting and submission.`,
    url: ogUrl(lang, "/skills"),
    inLanguage: lang,
    installUrl: "https://www.npmjs.com/package/medsci-skills",
    sameAs: [GITHUB_URL, "https://doi.org/10.5281/zenodo.20155321"],
    citation: "https://arxiv.org/abs/2606.09500",
    license: "https://opensource.org/licenses/MIT",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: "Yoojin Nam", url: ogUrl(lang, "/about") },
    publisher: { "@type": "Organization", name: "Aperivue", url: "https://aperivue.com" },
  };

  // Built from the same array the FAQ section renders: markup for text a visitor cannot see
  // is against Google's structured-data rules, and this page used to do exactly that.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: faqItems.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <main className="mx-auto flex max-w-6xl flex-1 flex-col overflow-hidden px-6 py-16">
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={faqJsonLd} />
      {/* Hero */}
      <section>
        <h1 className="max-w-3xl break-keep text-3xl font-semibold leading-snug tracking-tight md:text-4xl">
          {t.title}
        </h1>
        <p className="mt-4 max-w-3xl break-keep leading-relaxed text-foreground/80">
          {t.description.replace("{count}", String(SKILL_COUNT))}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#installation" className="rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark">
            {t.installNow}
          </a>
          <a href={`/${lang}/skills/guide`} className="rounded-md border border-foreground/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-muted">
            {t.koGuide}
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="rounded-md border border-foreground/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-muted">
            {t.viewGithub}
          </a>
        </div>
        <a
          href={`/${lang}/skills/paper-check`}
          className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
        >
          {t.starterLink} &rarr;
        </a>
      </section>

      {/* What a check catches: real script output on synthetic input */}
      <section id="example" className="mt-16">
        <h2 className="text-xl font-semibold">{t.catchTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/70">{t.catchDesc}</p>
        <dl className="mt-6 divide-y divide-border border-b border-t-2 border-b-border border-t-foreground/80">
          {(t.catchItems as { input: string; output: string }[]).map(({ input, output }) => (
            <div key={input} className="grid gap-2 py-4 md:grid-cols-2 md:gap-10">
              <dt className="text-sm leading-relaxed text-foreground/80">{input}</dt>
              <dd className="font-mono text-[13px] leading-relaxed text-primary">{output}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 max-w-3xl break-keep text-sm leading-relaxed text-foreground/70">{t.catchNote}</p>
      </section>

      {/* Intro video */}
      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.introVideoTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/70">{t.introVideoSubtitle}</p>
        <IntroVideo location="skills" />
      </section>

      {/* Pipeline: the steps run in this order, so they are numbered */}
      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.pipeline}</h2>
        <ol className="mt-6 grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {pipelineSteps.map((step, i) => (
            <li key={step.skill} className="flex gap-4 border-b border-r border-border p-4">
              <span className="font-mono text-sm text-foreground/70">{i + 1}</span>
              <span>
                <span className="block font-medium leading-snug">{step.label.replace("\n", " ")}</span>
                <span className="mt-1 block font-mono text-xs text-accent-text">{step.skill}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-foreground/70">
          {t.pipelineMore.replace("{more}", String(SKILL_COUNT - pipelineSteps.length))}
        </p>
      </section>

      {/* MedSci-Audit — the deterministic verification layer (the differentiator) */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-lg font-semibold">{t.auditTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/70">
          {fillCounts(t.auditDesc)}
        </p>
        <ul className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
          {(t.auditExamples as string[]).map((line) => (
            <li
              key={line}
              className="border-t border-border pt-3 text-sm leading-relaxed text-foreground/80"
            >
              {fillCounts(line)}
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-foreground/60">
          {t.auditFooter}
        </p>
        <a
          href="https://github.com/Aperivue/medsci-skills/blob/main/MEDSCI_AUDIT.md"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
        >
          {t.auditLink} &rarr;
        </a>
      </section>

      {/* End-to-End Demo */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-xl font-semibold">{t.demoTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/80">{t.demoDesc}</p>
        <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
          {t.viewDemo} &rarr;
        </a>
      </section>

      {/* Skills Grid (searchable + filterable) */}
      <section className="mt-16">
        <h2 className="text-xl font-semibold">{t.allSkills}</h2>
        <SkillsExplorer
          lang={lang}
          skills={skills}
          labels={{
            searchPlaceholder: t.searchPlaceholder,
            filterAll: t.filterAll,
            resultsNone: t.resultsNone,
            categoryLabels: t.categoryLabels,
          }}
        />
      </section>

      {/* Impact / adoption (open-source evidence) */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-lg font-semibold">{t.impactTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/70">
          {t.impactSubtitle}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://img.shields.io/github/stars/Aperivue/medsci-skills?style=flat&logo=github&label=Stars&color=0f4c6b"
            alt="GitHub stars"
            height={24}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://img.shields.io/github/forks/Aperivue/medsci-skills?style=flat&logo=github&label=Forks&color=0f4c6b"
            alt="GitHub forks"
            height={24}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://img.shields.io/github/v/release/Aperivue/medsci-skills?style=flat&label=Release&color=0f4c6b"
            alt="Latest release"
            height={24}
          />
          <a
            href="https://doi.org/10.5281/zenodo.20155321"
            target="_blank"
            rel="noopener noreferrer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://img.shields.io/badge/DOI-10.5281%2Fzenodo.20155321-0f4c6b?style=flat"
              alt="Zenodo DOI"
              height={24}
            />
          </a>
        </div>
        <div className="mt-5 text-sm">
          <a
            href={`${GITHUB_URL}/blob/main/IMPACT.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:underline"
          >
            {t.impactCitations} &rarr;
          </a>
        </div>
      </section>

      {/* Key Features */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-lg font-semibold">{t.whyTitle}</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {(t.whyItems as { title: string; body: string }[]).map(({ title, body }) => (
            <div key={title}>
              <h3 className="font-semibold">{fillCounts(title)}</h3>
              <p className="mt-2 text-sm text-foreground/60">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Installation */}
      <section id="installation" className="mt-16">
        <h2 className="text-xl font-semibold">{t.installation}</h2>
        <p className="mt-3 text-sm text-foreground/60">
          {t.installDesc}
        </p>

        {/* Desktop App (non-coders) */}
        <div className="mt-6 border-t border-border pt-5">
          <h3 className="font-semibold">{t.desktopNew}</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/80">{t.desktopDesc}</p>
          <a
            href={`/${lang}/skills/guide/install`}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            {t.stepByStep} &rarr;
          </a>
        </div>

        {/* CLI (developers) */}
        <div className="mt-6 space-y-5 border-t border-border pt-5">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-medium text-foreground/70">
              {t.cliAll}
            </p>
            <pre className="overflow-x-auto border border-border bg-muted p-4 text-sm">
              <code className="text-foreground/80">
{`npx medsci-skills install`}
              </code>
            </pre>
          </div>
          <div className="min-w-0">
            <p className="mb-2 text-xs font-medium text-foreground/70">
              {t.cliSingle}
            </p>
            <pre className="overflow-x-auto border border-border bg-muted p-4 text-sm">
              <code className="text-foreground/80">
{`git clone https://github.com/Aperivue/medsci-skills.git
mkdir -p ~/.claude/skills
cp -r medsci-skills/skills/check-reporting ~/.claude/skills/`}
              </code>
            </pre>
          </div>
        </div>
        <p className="mt-4 text-sm">
          <a
            href={`/${lang}/skills/guide/install#other-ways`}
            className="font-semibold text-primary hover:underline"
          >
            {t.cliMore} &rarr;
          </a>
        </p>
        {/* Read from the dictionary — this line was hardcoded, so it went on saying
            "Requires Claude Code Desktop or CLI" long after the installer gained
            three more hosts, and no gate could see it. */}
        <p className="mt-4 text-xs text-foreground/60">{t.requires}</p>
      </section>

      {/* FAQ — the same items feed the FAQPage JSON-LD above */}
      <section id="faq" className="mt-16">
        <h2 className="text-xl font-semibold">{t.faqTitle}</h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {faqItems.map(({ q, a }) => (
            <div key={q}>
              <dt className="font-semibold">{q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-foreground/70">{a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm">
          <a
            href={`/${lang}/skills/guide/faq`}
            className="font-semibold text-primary hover:underline"
          >
            {t.faqMore} &rarr;
          </a>
        </p>
      </section>

      {/* Contribute — the open asks are DOMAIN gaps, and this page is where the domain
          experts actually are. They were only ever visible on the GitHub issue tab, i.e.
          to developers, who are the people least able to fill them. */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-lg font-semibold">{t.contribTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/70">
          {t.contribDesc}
        </p>
        <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
          {(t.contribItems as { title: string; body: string; issue: string }[]).map(
            (item) => (
              <li key={item.issue}>
                <a
                  href={`https://github.com/Aperivue/medsci-skills/issues/${item.issue}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block h-full border-t border-border py-4"
                >
                  <span className="text-sm font-semibold group-hover:text-primary">
                    {item.title} &rarr;
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-foreground/60">
                    {item.body}
                  </span>
                </a>
              </li>
            ),
          )}
        </ul>
        <p className="mt-6 text-xs text-foreground/70">
          {t.contribFooter}{" "}
          <a
            href="https://github.com/Aperivue/medsci-skills/blob/main/CONTRIBUTING.md#quickstart-your-first-pr-5-minutes"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary"
          >
            CONTRIBUTING.md
          </a>
        </p>
        <a
          href="https://github.com/Aperivue/medsci-skills/contribute"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
        >
          {t.contribCta} &rarr;
        </a>
      </section>

      <p className="mt-16 border-t border-border pt-6 text-xs text-foreground/70">
        MIT License &middot;{" "}
        <a href={`/${lang}/about`} className="underline hover:text-primary">
          Aperivue
        </a>
      </p>
    </main>
  );
}
