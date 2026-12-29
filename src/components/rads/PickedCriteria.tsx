"use client";

import CriteriaSection, { CriteriaBody, type CriteriaContent } from "./CriteriaSection";

export type CriteriaBySystem<S extends string> = {
  /** Criteria of every system the calculator offers, in the order of its buttons. */
  criteria: Record<S, CriteriaContent>;
  /** Heading above the systems that are not in use. */
  othersLabel: string;
};

/**
 * Criteria of the system picked in the calculator, such as the guideline or the modality. The others
 * stay closed below it, in the HTML, so that search engines and the find command of the browser still
 * reach them.
 */
export default function PickedCriteria<S extends string>({ picked, criteria, othersLabel }: CriteriaBySystem<S> & { picked: S }) {
  const others = (Object.keys(criteria) as S[]).filter((id) => id !== picked);
  return (
    <div className="max-w-4xl">
      <CriteriaSection content={criteria[picked]} />
      <section className="mt-10">
        <h2 className="border-b border-border pb-2 text-sm font-semibold text-foreground/70">{othersLabel}</h2>
        {others.map((id) => (
          // The key holds the picked system, so a new choice closes what was opened before.
          <details key={`${picked}-${id}`} className="group border-b border-border">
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
