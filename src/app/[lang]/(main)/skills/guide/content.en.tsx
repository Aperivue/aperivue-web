import Link from "next/link";
import { SKILL_COUNT } from "@/lib/seo";

function getSteps(lang: string) {
  return [
    {
      number: 1,
      title: "Installation",
      description: "Install Claude Code Desktop and the MedSci Skills bundle.",
      href: `/${lang}/skills/guide/install`,
      time: "10 min",
    },
    {
      number: 2,
      title: "First Pipeline",
      description:
        "Run an end-to-end pipeline on public data — manuscript draft, figures, and reporting guideline audit in one go.",
      href: `/${lang}/skills/guide/first-pipeline`,
      time: "5 min",
    },
    {
      number: 3,
      title: "Skills by Scenario",
      description:
        "Find the right skill for your current research stage and start using it immediately.",
      href: `/${lang}/skills/guide/skills`,
      time: "Reference",
    },
    {
      number: 4,
      title: "Customize",
      description:
        "Edit existing skills or create your own to fit your unique workflow.",
      href: `/${lang}/skills/guide/customize`,
      time: "Optional",
    },
  ];
}

export default function GuideContentEn({ lang }: { lang: string }) {
  return (
    <div>
      {/* Hero */}
      <section>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          MedSci Skills Quick-Start
          <br />
          for Clinician Researchers
        </h1>
        <p className="mt-4 text-foreground/60">
          No coding experience needed. Just install the Claude Code Desktop app,
          copy {SKILL_COUNT} research skills, and you are ready to go.
          Your first manuscript draft in 15 minutes.
        </p>
      </section>

      <p className="mt-6 text-sm text-foreground/80">
        Want to try it before installing?{" "}
        <Link href={`/${lang}/skills/paper-check`} className="font-medium text-primary underline">
          Run your first paper check in the browser
        </Link>
      </p>

      {/* Prerequisites */}
      <section className="mt-10 rounded-2xl border border-border bg-muted p-6">
        <h2 className="font-semibold">Before You Start</h2>
        <ul className="mt-3 space-y-2 text-sm text-foreground/70">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-primary">&#x2713;</span>
            <span>
              <strong>Anthropic account</strong> — sign up free at claude.ai
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-primary">&#x2713;</span>
            <span>
              <strong>Claude subscription</strong> — Pro ($20/mo) or Max ($100/mo).
              Required for statistical analysis and figure generation
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-primary">&#x2713;</span>
            <span>
              <strong>Laptop</strong> — macOS or Windows
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-foreground/70">&#x25CB;</span>
            <span>
              (Optional) Your own research data (CSV/Excel) or a manuscript draft
              — we will use a public dataset if you do not have one yet
            </span>
          </li>
        </ul>
      </section>

      {/* Steps */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold">Step-by-Step</h2>
        <div className="mt-6 space-y-4">
          {getSteps(lang).map((step) => (
            <Link
              key={step.number}
              href={step.href}
              className="group flex items-start gap-4 border-t border-border py-5"
            >
              <span className="w-6 shrink-0 font-mono text-lg leading-7 text-primary">
                {step.number}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold group-hover:text-primary">
                    {step.title}
                  </h3>
                  <span className="text-xs text-foreground/60">
                    {step.time}
                  </span>
                </div>
                <p className="mt-1 text-sm text-foreground/60">
                  {step.description}
                </p>
              </div>
              <span className="mt-1 text-foreground/70">
                &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ link */}
      <section className="mt-10">
        <p className="text-sm text-foreground/70">
          Running into issues?{" "}
          <Link href={`/${lang}/skills/guide/faq`} className="text-primary underline">
            Check the FAQ
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
