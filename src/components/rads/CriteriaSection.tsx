/**
 * Server-rendered, indexable criteria block for a RADS calculator page.
 * Renders one assessment system (categories table + key decision rules) so it
 * is present in the prerendered HTML for search and AI citation.
 *
 * Multi-system calculators (e.g. O-RADS US + MRI) render this once per system.
 */

export type CriteriaRow = {
  category: string;
  risk: string;
  management: string;
};

export type CriteriaContent = {
  heading: string;
  caption?: string;
  columnLabels: { category: string; risk: string; management: string };
  categories: readonly CriteriaRow[];
  rulesHeading: string;
  rules: readonly string[];
};

/**
 * On a phone the management text takes a line of its own below the category and the risk. The roles keep
 * it a table for screen readers, which drop the table once its rows are laid out with flex.
 */
const ROW = "flex flex-wrap justify-between gap-x-4 border-b py-2 sm:table-row sm:py-0";

export default function CriteriaSection({ content }: { content: CriteriaContent }) {
  return (
    <section className="mt-12 border-t-2 border-foreground/80 pt-5">
      <h2 className="text-lg font-semibold tracking-tight">{content.heading}</h2>
      <CriteriaBody content={content} />
    </section>
  );
}

/** The section without its heading, for a page that puts the heading elsewhere. */
export function CriteriaBody({ content, rulesLevel: Rules = "h3" }: { content: CriteriaContent; rulesLevel?: "h3" | "h4" }) {
  return (
    <>
      {content.caption && (
        <p className="mt-1 text-xs text-foreground/70">{content.caption}</p>
      )}

      <div className="mt-4 sm:overflow-x-auto">
        <table role="table" className="block w-full border-collapse text-left text-sm sm:table">
          <thead role="rowgroup" className="block sm:table-header-group">
            <tr role="row" className={`${ROW} border-border text-xs text-foreground/70`}>
              <th role="columnheader" scope="col" className="font-medium sm:py-2 sm:pr-4">{content.columnLabels.category}</th>
              <th role="columnheader" scope="col" className="font-medium sm:py-2 sm:pr-4">{content.columnLabels.risk}</th>
              <th role="columnheader" scope="col" className="basis-full font-medium sm:py-2">{content.columnLabels.management}</th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="block sm:table-row-group">
            {content.categories.map((row) => (
              <tr key={row.category} role="row" className={`${ROW} border-border/60 align-top`}>
                <th role="rowheader" scope="row" className="font-semibold lg:whitespace-nowrap sm:py-2 sm:pr-4">{row.category}</th>
                <td role="cell" className="text-foreground/70 lg:whitespace-nowrap sm:py-2 sm:pr-4">{row.risk}</td>
                <td role="cell" className="mt-1 basis-full break-keep text-foreground/70 sm:mt-0 sm:py-2">{row.management}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Rules className="mt-5 text-sm font-semibold">{content.rulesHeading}</Rules>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/70">
        {content.rules.map((rule, i) => (
          <li key={i}>{rule}</li>
        ))}
      </ul>
    </>
  );
}
