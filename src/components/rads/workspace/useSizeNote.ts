"use client";

import { maxSize, parseSizes } from "@/lib/rads/measure";
import { useRadsText } from "../useRadsText";

/** Note under a size field: the diameter in use when several were typed, or a warning about the unit. */
export function useSizeNote(unit: "mm" | "cm", limit: number) {
  const t = useRadsText();
  return (text: string): string | undefined => {
    const max = maxSize(text);
    if (max === null) return undefined;
    if (max > limit) return t(unit === "mm" ? "Sizes are in mm. Please check the value." : "Sizes are in cm. Please check the value.");
    return parseSizes(text).length > 1 ? `${t("max diameter:")} ${max} ${unit}` : undefined;
  };
}
