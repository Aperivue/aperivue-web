"use client";

import { useParams } from "next/navigation";
import { koreanRadsText } from "@/lib/rads/koText";

const english = (text: string) => text;

/** Translates a calculator string for display on the Korean pages; English pages get it unchanged. */
export function useRadsText(): (text: string) => string {
  const { lang } = useParams<{ lang: string }>();
  return lang === "ko" ? koreanRadsText : english;
}
