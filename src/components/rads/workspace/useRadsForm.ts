"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { addRecent, RECENT_KEY } from "@/lib/rads/recent";
import { readStored, writeStored } from "./useStored";

interface Form<S> {
  state: S;
  /** The untouched form. The state is the same object until something is entered. */
  blank: S;
  /** What the last reset removed, until something new is entered. */
  removed: Pick<Form<S>, "state" | "stale"> | null;
  /** The findings changed after the reader edited the impression, so its text may no longer fit. */
  stale: boolean;
}

type FormAction<S, A> =
  | { type: "edit"; action: A }
  | { type: "settings"; patch: Partial<S> }
  | { type: "reset"; blank: S }
  | { type: "undo" }
  | { type: "impression"; keep: boolean };

/** Every calculator lets the reader replace the generated impression. */
type WithImpression = { impressionOverride: string | null };

/** Whether an edited impression has to be checked again. Moving between lesions changes no finding. */
function isStale<S extends WithImpression>(before: S, after: S, stale: boolean): boolean {
  if (after.impressionOverride === null || after.impressionOverride !== before.impressionOverride) return false;
  return stale || (Object.keys(after) as (keyof S)[]).some((k) => after[k] !== before[k] && !/^active\w*Id$/.test(String(k)));
}

/** Allowed values of each state field that is a setting of the calculator, not a finding. */
export type RadsSettings<S> = { [K in keyof S]?: readonly S[K][] };

/**
 * State of a calculator with a "next patient" reset that can be undone. Settings, such as the
 * guideline in use, survive the reset and are remembered in this browser; findings are never stored.
 * `reducer`, `createBlank` and `settings` must be defined outside the component.
 */
export function useRadsForm<S extends WithImpression, A>(
  slug: string,
  reducer: (state: S, action: A) => S,
  createBlank: () => S,
  settings: RadsSettings<S>,
) {
  const [form, send] = useReducer(
    (f: Form<S>, a: FormAction<S, A>): Form<S> => {
      switch (a.type) {
        case "edit": {
          const state = reducer(f.state, a.action);
          return { ...f, state, removed: null, stale: isStale(f.state, state, f.stale) };
        }
        case "settings": {
          const blank = { ...f.blank, ...a.patch };
          const state = f.state === f.blank ? blank : { ...f.state, ...a.patch };
          return { ...f, blank, state, stale: isStale(f.state, state, f.stale) };
        }
        case "reset":
          return { state: a.blank, blank: a.blank, stale: false, removed: f.state === f.blank ? f.removed : { state: f.state, stale: f.stale } };
        case "undo":
          return f.removed ? { ...f, ...f.removed, removed: null } : f;
        case "impression":
          return { ...f, stale: false, state: a.keep ? f.state : { ...f.state, impressionOverride: null } };
      }
    },
    undefined,
    () => {
      const blank = createBlank();
      return { state: blank, blank, removed: null, stale: false };
    },
  );

  const key = `rads-${slug}`;
  const { state, blank } = form;

  // The server cannot know the stored settings, so they are applied after hydration.
  const settingsRef = useRef(settings);
  useEffect(() => {
    let stored: Partial<S> = {};
    try {
      stored = JSON.parse(readStored(key) ?? "{}") ?? {};
    } catch {}
    const patch: Partial<S> = {};
    for (const k of Object.keys(settingsRef.current) as (keyof S)[])
      if (settingsRef.current[k]?.includes(stored[k] as S[keyof S])) patch[k] = stored[k];
    if (Object.keys(patch).length > 0) send({ type: "settings", patch });
  }, [key]);

  // A calculator counts as used once something is entered, not when its page is only opened.
  // The LI-RADS pages ("lirads-us") count as LI-RADS.
  const touched = state !== blank;
  useEffect(() => {
    if (touched) writeStored(RECENT_KEY, addRecent(readStored(RECENT_KEY), slug.split("-")[0]));
  }, [touched, slug]);

  const dispatch = useCallback((action: A) => send({ type: "edit", action }), []);
  const undo = useCallback(() => send({ type: "undo" }), []);

  const settleImpression = useCallback((keep: boolean) => send({ type: "impression", keep }), []);

  function setSettings(patch: Partial<S>) {
    const kept: Partial<S> = {};
    for (const k of Object.keys(settings) as (keyof S)[]) kept[k] = k in patch ? patch[k] : state[k];
    writeStored(key, JSON.stringify(kept));
    send({ type: "settings", patch });
  }

  function reset() {
    const next = createBlank();
    for (const k of Object.keys(settings) as (keyof S)[]) next[k] = state[k];
    send({ type: "reset", blank: next });
  }

  return {
    state, dispatch, setSettings, reset, undo, canUndo: form.removed !== null, touched,
    impressionStale: form.stale, settleImpression,
  };
}

/** Number for a new lesion: one more than the highest in the list. */
export function nextNumber(items: { id: string }[]): string {
  return String(Math.max(0, ...items.map((item) => Number(item.id))) + 1);
}
