"use client";

import { useCallback, useSyncExternalStore } from "react";

const CHANGED = "rads-setting";

/** A blocked or full localStorage only means that the choice is not remembered. */
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** A display setting kept in this browser. Never use it for findings. */
export function useStored<T extends string>(key: string, values: readonly T[], fallback: T) {
  const stored = useSyncExternalStore(subscribe, () => readStored(key), () => null);
  const value = values.includes(stored as T) ? (stored as T) : fallback;
  const set = useCallback((next: T) => writeStored(key, next), [key]);
  return [value, set] as const;
}
