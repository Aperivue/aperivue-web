/** English strings; the workspace translates them for the Korean pages. */
export interface RadsOption {
  value: string;
  label: string;
  /** Short definition shown after the label. */
  desc?: string;
  /** Number key, where the position in the row would mislead: "4A" on 4. Set it on every option that should have one. */
  key?: string;
}

/** Number key of an option: its own, or its position when no option of the row sets one. */
export function shortcutOf(options: readonly RadsOption[], index: number): string | undefined {
  if (options.some((o) => o.key)) return options[index].key;
  return index < 9 ? String(index + 1) : undefined;
}

export interface RadsToggle {
  /** Needed where keepShown clears the finding once the toggle is hidden. */
  id?: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}

interface RowBase {
  /** Unique among the rows of one lesion. */
  id: string;
  label: string;
  hint?: string;
  /** The category cannot be given without this finding. */
  required?: boolean;
  /** Findings that qualify the row and can be on or off. */
  toggles?: RadsToggle[];
  /** Rarely needed: one button stands for the options until it is opened or something is selected. */
  folded?: boolean;
}

export interface ChoiceRow extends RowBase {
  kind: "choice";
  options: readonly RadsOption[];
  /** "" when nothing is selected. */
  value: string;
  /** Selecting the chosen option again passes "", unless `fixed`. */
  onChange: (value: string) => void;
  fixed?: boolean;
}

export interface MultiRow extends RowBase {
  kind: "multi";
  options: readonly RadsOption[];
  values: readonly string[];
  onToggle: (value: string) => void;
}

export interface TextRow extends RowBase {
  kind: "text";
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Free text instead of numbers. */
  prose?: boolean;
  /** Already translated: how the value was read, for example the mean of two axes. */
  note?: string;
  /** Why the text cannot be read. No category or report is given until it is corrected. */
  error?: string;
}

export type RadsRow = ChoiceRow | MultiRow | TextRow;

export interface RadsItem {
  id: string;
  /** Already translated: location and size. */
  title: string;
  category?: string;
  /** A field of this item that cannot be read. */
  error?: string;
}

/** Texts are English except where noted; the workspace translates them. */
export interface RadsResultView {
  category: string;
  level?: string;
  /** Malignancy risk, as the scoring engine gives it. */
  risk?: string;
  advice: string[];
  /** Why this category: a sentence, or one line per finding with its points. */
  why?: string | { label: string; value: string }[];
  /** Heading above `why`, where the reader and not the engine chose the category. */
  whyLabel?: string;
}

export interface RadsReports {
  /** The active lesion only. */
  line: string;
  impression: string;
  full: string;
}

export interface RadsMode {
  label: string;
  options: readonly RadsOption[];
  value: string;
  onChange: (value: string) => void;
}
