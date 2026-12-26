"use client";

import { useParams } from "next/navigation";
import { RADS_KO_TEXT } from "@/lib/rads/koText";

const english = (text: string) => text;
const korean = (text: string) => RADS_KO_TEXT[text] ?? text;

/** Translates a calculator string for display on the Korean pages; English pages get it unchanged. */
export function useRadsText(): (text: string) => string {
  const { lang } = useParams<{ lang: string }>();
  return lang === "ko" ? korean : english;
}
