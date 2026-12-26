"use client";

import { useRadsText } from "../useRadsText";
import { shortcutOf, type RadsOption, type RadsRow } from "./types";

const OPTION =
  "inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-1 text-left text-sm transition-colors lg:min-h-9";
const OFF = "border-border bg-surface hover:bg-muted";
const ON = "border-primary bg-primary text-white dark:border-primary-dark dark:bg-primary-dark";

/** A label that begins with its own key, such as "3" or "3 o'clock", shows it already. */
function showsKey(options: readonly RadsOption[], index: number): boolean {
  const key = shortcutOf(options, index);
  return key !== undefined && options[index].label.split(" ")[0] !== key;
}

export default function RowField({
  row,
  active,
  shortcuts,
  folded,
  onUnfold,
  onPick,
  onActivate,
}: {
  row: RadsRow;
  active: boolean;
  shortcuts: boolean;
  folded: boolean;
  onUnfold: () => void;
  onPick: (row: RadsRow, value: string) => void;
  onActivate: () => void;
}) {
  const t = useRadsText();
  const isOn = (value: string) =>
    row.kind === "multi" ? row.values.includes(value) : row.kind === "choice" && row.value === value;

  return (
    <div
      data-row={row.id}
      tabIndex={-1}
      role="group"
      aria-label={t(row.label)}
      onFocus={onActivate}
      className={`grid scroll-mb-28 scroll-mt-20 gap-x-3 gap-y-1.5 border-b border-l-[3px] border-b-border px-3 py-2 outline-none sm:grid-cols-[8rem_minmax(0,1fr)] lg:scroll-mb-4 ${
        active ? "border-l-primary bg-muted" : "border-l-transparent"
      }`}
    >
      <p className="text-sm font-semibold sm:pt-2">{t(row.label)}</p>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-1.5">
          {row.kind === "text" ? (
            <input
              data-row-input
              type="text"
              inputMode={row.prose ? "text" : "decimal"}
              autoComplete="off"
              aria-label={t(row.label)}
              aria-invalid={!!row.error}
              aria-describedby={row.error ? `${row.id}-error` : undefined}
              placeholder={t(row.placeholder)}
              value={row.value}
              onChange={(e) => row.onChange(e.target.value)}
              className={`min-h-11 ${row.prose ? "w-full" : "w-56"} max-w-full rounded-lg border border-border bg-surface px-3 text-base lg:min-h-9 lg:text-sm`}
            />
          ) : folded ? (
            <button type="button" aria-expanded={false} onClick={onUnfold} className={`${OPTION} ${OFF}`}>
              {shortcuts && <kbd aria-hidden className="hidden font-mono text-xs opacity-70 lg:inline">1</kbd>}
              {t("Show options")} ({row.options.length})
            </button>
          ) : (
            row.options.map((option, i) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={isOn(option.value)}
                onClick={() => onPick(row, option.value)}
                className={`${OPTION} ${isOn(option.value) ? ON : OFF}`}
              >
                {shortcuts && showsKey(row.options, i) && (
                  <kbd aria-hidden className="hidden font-mono text-xs opacity-70 lg:inline">
                    {shortcutOf(row.options, i)}
                  </kbd>
                )}
                <span>
                  {t(option.label)}
                  {option.desc && <span className="ml-1.5 text-xs opacity-80">{t(option.desc)}</span>}
                </span>
              </button>
            ))
          )}
          {!folded && row.toggles?.map((toggle) => (
            <label key={toggle.label} className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm lg:min-h-9">
              <input type="checkbox" checked={toggle.checked} onChange={toggle.onChange} className="h-4 w-4 accent-primary" />
              {t(toggle.label)}
            </label>
          ))}
        </div>
        {row.hint && !folded && <p className="mt-1 text-xs text-foreground/70">{t(row.hint)}</p>}
        {row.kind === "text" && row.error && (
          <p id={`${row.id}-error`} className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">{t(row.error)}</p>
        )}
        {row.kind === "text" && row.note && <p className="mt-1 text-xs text-foreground/70">{row.note}</p>}
      </div>
    </div>
  );
}
