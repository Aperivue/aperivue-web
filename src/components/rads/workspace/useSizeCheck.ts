"use client";

import { readSizes, type SizeUnit } from "@/lib/rads/measure";
import { useRadsText } from "../useRadsText";

/** What stands under a size field. */
export interface SizeCheck {
  /** Already translated: how the size was read. */
  note?: string;
  /** Why it cannot be read. */
  error?: string;
}

/**
 * Checks a size field. `limit` is the size above which the unit is questioned. `summary` tells how
 * several diameters are read; without it the largest one is used.
 */
export function useSizeCheck(unit: SizeUnit, limit: number, summary?: (text: string) => string, max?: number) {
  const t = useRadsText();
  return (text: string): SizeCheck => {
    const { sizes, error } = readSizes(text, unit, max);
    if (error) return { error };
    if (sizes.length === 0) return {};
    const largest = Math.max(...sizes);
    if (largest > limit) return { note: t(unit === "mm" ? "Sizes are in mm. Please check the value." : "Sizes are in cm. Please check the value.") };
    if (sizes.length === 1) return {};
    return { note: summary ? summary(text) : `${t("max diameter:")} ${largest} ${unit}` };
  };
}
