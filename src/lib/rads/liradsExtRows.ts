import type { RadsOption, RadsRow } from "@/components/rads/workspace/types";
import { readSizes } from "./measure";

type Translate = (text: string) => string;

/** Translates the display text of the rows. The workspace leaves text without an entry of its own as it is. */
export function translateRows(rows: RadsRow[], t: Translate): RadsRow[] {
  const maybe = (text?: string) => text && t(text);
  return rows.map((row) => {
    const base = {
      label: t(row.label),
      hint: maybe(row.hint),
      toggles: row.toggles?.map((x) => ({ ...x, label: t(x.label) })),
    };
    if (row.kind === "text") return { ...row, ...base, placeholder: t(row.placeholder), note: maybe(row.note), error: maybe(row.error) };
    const options: RadsOption[] = row.options.map((o) => ({ ...o, label: t(o.label), desc: maybe(o.desc) }));
    return { ...row, ...base, options };
  });
}

/** Reads a size field in mm. A value that looks typed in cm is questioned, because it would change the category. */
export function checkMm(text: string): { note?: string; error?: string } {
  const { sizes, error } = readSizes(text, "mm");
  if (error) return { error };
  const largest = Math.max(...sizes);
  return sizes.length > 0 && (largest < 3 || largest > 300) ? { note: "Sizes are in mm. Please check the value." } : {};
}

/** The first field that cannot be read, for the item in the workspace. */
export function rowError(rows: RadsRow[]): string | undefined {
  return rows.flatMap((row) => (row.kind === "text" && row.error ? [row.error] : []))[0];
}
