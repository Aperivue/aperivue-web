import type { RadsRow } from "./types";

/**
 * Clears the answers whose row or toggle is no longer on the screen, so that a finding the reader
 * cannot see never counts in the category, the report or a copy of the lesion. `fields` names the
 * answers behind the id of a row or toggle. Clearing one answer can hide another, so it repeats.
 */
export function keepShown<T extends object>(
  values: T,
  blank: T,
  rowsOf: (values: T) => RadsRow[],
  fields: Record<string, readonly (keyof T)[]>,
): T {
  let current = values;
  for (;;) {
    const shown = new Set(rowsOf(current).flatMap((row) => [row.id, ...(row.toggles ?? []).map((toggle) => toggle.id)]));
    const next = { ...current };
    for (const [id, keys] of Object.entries(fields)) if (!shown.has(id)) for (const key of keys) next[key] = blank[key];
    if ((Object.keys(next) as (keyof T)[]).every((key) => next[key] === current[key])) return current;
    current = next;
  }
}
