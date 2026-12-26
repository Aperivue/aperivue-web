import type { RadsOption, RadsRow } from "@/components/rads/workspace/types";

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
    if (row.kind === "text") return { ...row, ...base, placeholder: t(row.placeholder), note: maybe(row.note) };
    const options: RadsOption[] = row.options.map((o) => ({ ...o, label: t(o.label), desc: maybe(o.desc) }));
    return { ...row, ...base, options };
  });
}

/** Warns about a size that looks typed in cm. A 1.5 cm nodule read as 1.5 mm would change the category. */
export function mmNote(size: number | null): string | undefined {
  return size !== null && (size < 3 || size > 300) ? "Sizes are in mm. Please check the value." : undefined;
}
