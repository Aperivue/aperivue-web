"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { trackRadsReportCopied } from "@/lib/analytics";
import { useRadsText } from "../useRadsText";
import ResultPanel, { COPY_LABEL, REPORT_FORMATS } from "./ResultPanel";
import RowField from "./RowField";
import { useStored } from "./useStored";
import { shortcutOf, type RadsItem, type RadsMode, type RadsReports, type RadsResultView, type RadsRow } from "./types";

const TOOL = "min-h-11 rounded-lg border border-border px-3 text-sm transition-colors hover:bg-muted lg:min-h-9";
const isEmpty = (row: RadsRow) => (row.kind === "multi" ? row.values.length === 0 : row.value === "");

export interface RadsWorkspaceProps {
  slug: string;
  modes?: RadsMode[];
  /** From useRadsForm. */
  form: { touched: boolean; reset: () => void; undo: () => void; canUndo: boolean; impressionStale: boolean; settleImpression: (keep: boolean) => void };
  items: RadsItem[];
  activeId: string;
  onSelect: (id: string) => void;
  /** Label of the add button, such as "+ Add Nodule". Leave out the item props for a study with one result. */
  addLabel?: string;
  onAdd?: () => void;
  onDuplicate?: () => void;
  onRemove?: () => void;
  /** Name of the active lesion as it stands in the report. */
  name?: { value: string; onChange: (value: string) => void };
  rows: RadsRow[];
  result: RadsResultView | null;
  /** Replaces the list of missing findings, for example for sizes that contradict each other. */
  pending?: string;
  aside?: ReactNode;
  reports: RadsReports;
  /** Findings that few reports need, shown below the input rows. */
  children?: ReactNode;
}

/**
 * One-screen calculator: finding rows on the left, category, reason and report on the right. On a
 * phone the result stays in a bar at the bottom. Number keys pick an option of the marked row.
 */
export default function RadsWorkspace(props: RadsWorkspaceProps) {
  const { slug, modes = [], form, items, activeId, rows } = props;
  const t = useRadsText();
  const unread = rows.find((r) => r.kind === "text" && r.error);
  const unreadItem = items.findIndex((item) => item.error);
  const result = unread ? null : props.result;
  // A size that cannot be read would be missing from the report without a word.
  const reports = {
    line: unread ? "" : props.reports.line,
    impression: unreadItem >= 0 || form.impressionStale ? "" : props.reports.impression,
    full: unreadItem >= 0 || form.impressionStale ? "" : props.reports.full,
  };
  const root = useRef<HTMLDivElement>(null);
  const [marked, setMarked] = useState("");
  const [format, setFormat] = useStored("rads-format", REPORT_FORMATS, "impression");
  const [keys, setKeys] = useStored("rads-keys", ["on", "off"], "on");
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const [copied, setCopied] = useState<{ text: string; ok: boolean } | null>(null);

  const activeRow = rows.find((r) => r.id === marked) ?? rows[0];
  const isFolded = (row: RadsRow) => !!row.folded && isEmpty(row) && !unfolded.includes(`${activeId}-${row.id}`);
  const text = form.touched ? reports[format] : "";
  const missing = rows.filter((r) => r.required && isEmpty(r)).map((r) => t(r.label));
  const pending = unread?.kind === "text"
    ? `${t(unread.label)}: ${t(unread.error!)}`
    : form.touched && props.pending
    ? t(props.pending)
    : form.touched && missing.length > 0
      ? `${t("Still needed:")} ${missing.join(", ")}`
      : t("Enter the findings to see the category here.");

  async function copy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      trackRadsReportCopied(slug);
      setCopied({ text, ok: true });
    } catch {
      setCopied({ text, ok: false });
    }
  }

  const rowElement = (id: string) => root.current?.querySelector<HTMLElement>(`[data-row="${id}"]`);

  /** Moves to a row; with `focus` the keyboard follows, so the row is announced and typed text lands in it. */
  function goTo(row: RadsRow | undefined, focus: boolean) {
    if (!row) return;
    setMarked(row.id);
    const el = rowElement(row.id);
    const target = row.kind === "text" ? el?.querySelector<HTMLElement>("[data-row-input]") : el;
    if (focus) target?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest" });
  }

  function unfold(row: RadsRow) {
    setMarked(row.id);
    setUnfolded([...unfolded, `${activeId}-${row.id}`]);
  }

  function pick(row: RadsRow, value: string, byKey = false) {
    if (row.kind === "text") return;
    setMarked(row.id);
    if (row.kind === "multi") return row.onToggle(value);
    if (row.value === value) return byKey || row.fixed ? step(1, byKey) : row.onChange("");
    // The choice can add or remove rows, so the next one is looked up after the update.
    flushSync(() => row.onChange(value));
    step(1, byKey, row.id);
  }

  const latest = useRef({ rows, activeRow });
  function step(by: 1 | -1, focus: boolean, from = latest.current.activeRow.id) {
    const list = latest.current.rows;
    const next = list[list.findIndex((r) => r.id === from) + by];
    if (!next) return;
    // After a click only an empty size field takes the keyboard, and not on a touch screen.
    const type = next.kind === "text" && isEmpty(next) && !matchMedia("(pointer: coarse)").matches;
    if (focus || type) goTo(next, true);
    else setMarked(next.id);
  }

  function restart(action: () => void, sameExam = false) {
    setUnfolded([]);
    flushSync(action);
    // The next lesion starts at its first open row; the patient's own rows are filled by then.
    const list = latest.current.rows;
    goTo(list.find((row) => isEmpty(row) || (!sameExam && row.kind === "choice" && row.fixed)) ?? list[0], true);
  }

  function onKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || !root.current) return;
    const target = e.target as HTMLElement;
    const inside = root.current.contains(target);
    if (!inside && target !== document.body) return;
    const arrow = e.code === "ArrowDown" ? 1 : e.code === "ArrowUp" ? -1 : null;
    const typing = target.matches("input:not([type=checkbox]), textarea, select");
    // Arrows leave the page scrolling alone until the form is in use.
    if (inside && arrow && (!typing || target.matches("[data-row-input]"))) {
      e.preventDefault();
      return step(arrow, true);
    }
    if (typing) {
      if (target.matches("[data-row-input]") && e.key === "Enter" && !e.isComposing) step(1, true);
      return;
    }
    if (e.repeat || e.shiftKey) return;
    // Key positions, not characters: the shortcuts must also work with the Korean input method on.
    const digit = /^(?:Digit|Numpad)([0-9])$/.exec(e.code)?.[1];
    const row = latest.current.activeRow;
    const option = digit && row.kind !== "text"
      ? row.options.find((_, i) => shortcutOf(row.options, i) === digit)
      : undefined;
    if (option && isFolded(row)) unfold(row);
    else if (option) {
      e.preventDefault();
      pick(row, option.value, true);
    } else if (e.code === "KeyC") copy();
    else if (e.code === "KeyN" && props.onAdd) {
      e.preventDefault();
      restart(props.onAdd, true);
    } else if (e.code === "KeyR") {
      e.preventDefault();
      restart(form.reset);
    }
  }

  const keyHandler = useRef(onKey);
  useLayoutEffect(() => {
    latest.current = { rows, activeRow };
    keyHandler.current = onKey;
  });
  useEffect(() => {
    if (keys === "off") return;
    const listener = (e: KeyboardEvent) => keyHandler.current(e);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [keys]);

  const kbd = (key: string) =>
    keys === "on" && <kbd aria-hidden className="ml-1.5 hidden font-mono text-xs opacity-70 lg:inline">{key}</kbd>;
  const copyButton = (label: string, className: string) => (
    <button
      type="button"
      onClick={copy}
      disabled={!text}
      className={`min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-muted disabled:text-foreground/70 ${className}`}
    >
      <span aria-live="polite">
        {copied && copied.text === text ? t(copied.ok ? "Copied" : "Copy failed") : t(label)}
      </span>
      {kbd("C")}
    </button>
  );

  const tools = (className: string) => (
    <div className={`ml-auto items-center gap-2 ${className}`}>
      {form.canUndo && (
        <button type="button" onClick={form.undo} className={TOOL}>{t("Undo")}</button>
      )}
      <button type="button" onClick={() => restart(form.reset)} className={`${TOOL} font-medium`}>
        {t("Next patient")}
        {kbd("R")}
      </button>
    </div>
  );
  // With a row of lesions, a phone shows these at its end instead of on a line of their own.
  const inItemRow = !!props.onAdd;

  return (
    <div ref={root}>
      <div className={`mb-3 flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-4 ${inItemRow && modes.length === 0 ? "hidden lg:flex" : "flex"}`}>
        {modes.map((mode) => (
          <div key={mode.label} role="group" aria-label={t(mode.label)} className="flex">
            {mode.options.map((o) => (
              <button
                key={o.value}
                type="button"
                aria-pressed={o.value === mode.value}
                onClick={() => mode.onChange(o.value)}
                className={`-ml-px min-h-11 border px-2 text-sm font-medium first:ml-0 sm:px-3 lg:min-h-9 ${
                  o.value === mode.value
                    ? "border-primary bg-primary text-white dark:border-primary-dark dark:bg-primary-dark"
                    : "border-border hover:bg-muted"
                }`}
              >
                {t(o.label)}
                {o.desc && <span className="ml-1.5 hidden text-xs opacity-80 sm:inline">{t(o.desc)}</span>}
              </button>
            ))}
          </div>
        ))}
        {tools(inItemRow ? "hidden lg:flex" : "flex")}
      </div>

      <div className="grid rounded-xl border border-border bg-surface lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 lg:border-r lg:border-border">
          {props.onAdd && (
            <div className="flex flex-wrap border-b border-border">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === activeId}
                  onClick={() => props.onSelect(item.id)}
                  className={`min-h-11 border-r border-border px-3 text-left text-sm ${
                    item.id === activeId ? "bg-primary/10" : "hover:bg-muted"
                  }`}
                >
                  {i + 1}. {item.title}
                  {!item.error && item.category && <strong className="ml-2 font-semibold">{item.category}</strong>}
                </button>
              ))}
              <button type="button" onClick={() => restart(props.onAdd!, true)} className="min-h-11 px-3 text-sm hover:bg-muted">
                {t(props.addLabel ?? "+ Add")}
                {kbd("N")}
              </button>
              {tools("flex p-1 lg:hidden")}
            </div>
          )}

          {rows.map((row) => (
            <RowField
              key={`${activeId}-${row.id}`}
              row={row}
              active={row.id === activeRow.id}
              shortcuts={keys === "on"}
              folded={isFolded(row)}
              onUnfold={() => unfold(row)}
              onPick={pick}
              onActivate={() => setMarked(row.id)}
            />
          ))}

          <div className="flex flex-wrap items-center gap-2 p-3">
            {props.onDuplicate && (
              <button type="button" onClick={() => restart(props.onDuplicate!, true)} className={TOOL}>{t("Duplicate")}</button>
            )}
            {props.onRemove && (
              <button type="button" onClick={props.onRemove} className={TOOL}>{t("Delete")}</button>
            )}
            {props.name && (
              <label className="flex items-center gap-2 text-sm">
                {t("Label")}
                <input
                  value={props.name.value}
                  onChange={(e) => props.name!.onChange(e.target.value)}
                  className="min-h-11 w-36 rounded-lg border border-border bg-surface px-3 text-base lg:min-h-9 lg:text-sm"
                />
              </label>
            )}
            <label className="hidden cursor-pointer items-center gap-2 text-xs text-foreground/70 lg:flex">
              <input
                type="checkbox"
                checked={keys === "on"}
                onChange={() => setKeys(keys === "on" ? "off" : "on")}
                className="accent-primary"
              />
              {props.onAdd
                ? t("Keyboard: 1–9 pick, ↑ ↓ move, N add, C copy, R next patient")
                : t("Keyboard: 1–9 pick, ↑ ↓ move, C copy, R next patient")}
            </label>
          </div>
        </div>

        <ResultPanel
          result={form.touched ? result : null}
          pending={pending}
          aside={props.aside}
          reports={form.touched ? reports : { line: "", impression: "", full: "" }}
          format={format}
          onFormat={setFormat}
          notice={format !== "line" && unreadItem >= 0 ? `${t("Correct this first:")} ${unreadItem + 1}. ${t(items[unreadItem].error!)}` : undefined}
          staleImpression={format !== "line" && unreadItem < 0 && form.impressionStale ? form.settleImpression : undefined}
          copyButton={copyButton("Copy", "w-full")}
        />
      </div>

      {props.children && <div className="mt-4 space-y-3">{props.children}</div>}

      <div className="sticky bottom-0 z-40 -mx-4 mt-4 flex items-center justify-between gap-3 border-t border-border bg-surface px-4 py-2 md:-mx-6 md:px-6 lg:hidden">
        <div className="min-w-0 text-sm">
          {form.touched && result ? (
            <>
              <p className="text-lg font-semibold leading-tight">{result.category}</p>
              <p className="line-clamp-2 break-keep text-xs text-foreground/80">
                {items.length > 1
                  ? items.map((item, i) => `${i + 1}: ${(!item.error && item.category) || "–"}`).join(" · ")
                  : result.advice.filter(Boolean).map((a) => t(a)).join(" ")}
              </p>
            </>
          ) : (
            <p className="line-clamp-2 break-keep text-foreground/80">{pending}</p>
          )}
        </div>
        {copyButton(COPY_LABEL[format], "shrink-0")}
      </div>
    </div>
  );
}
