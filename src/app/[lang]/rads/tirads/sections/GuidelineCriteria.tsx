"use client";

import CriteriaSection, { CriteriaBody, type CriteriaContent } from "@/components/rads/CriteriaSection";
import type { TiradsSystem } from "@/lib/rads/tirads";
import { useReport } from "../report/ReportContext";

export type GuidelineCriteriaProps = {
  criteria: Record<TiradsSystem, CriteriaContent>;
  /** Heading above the guidelines that are not in use. */
  othersLabel: string;
};

const ORDER: TiradsSystem[] = ["ktirads", "acr", "eutirads"];

/**
 * Criteria of the guideline picked in the calculator. The other two stay closed below it, in the HTML,
 * so that search engines and the find command of the browser still reach them.
 */
export default function GuidelineCriteria({ criteria, othersLabel }: GuidelineCriteriaProps) {
  const { system } = useReport().state;
  return (
    <div className="max-w-4xl">
      <CriteriaSection content={criteria[system]} />
      <section className="mt-10">
        <h2 className="border-b border-border pb-2 text-sm font-semibold text-foreground/70">{othersLabel}</h2>
        {ORDER.filter((id) => id !== system).map((id) => (
          // The key holds the picked guideline, so a new choice closes what was opened before.
          <details key={`${system}-${id}`} className="group border-b border-border">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2 hover:text-primary [&::-webkit-details-marker]:hidden">
              <h3 className="text-sm font-semibold">{criteria[id].heading}</h3>
              <svg aria-hidden className="h-4 w-4 shrink-0 text-foreground/70 group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <div className="pb-6">
              <CriteriaBody content={criteria[id]} rulesLevel="h4" />
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
