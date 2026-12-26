import type { Metadata } from "next";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { notFound } from "next/navigation";
import ContentKo from "./content.ko";
import ContentEn from "./content.en";
import { buildAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const ko = lang === "ko";
  return {
    title: ko
      ? "스킬 수정하고 새로 만들기 — MedSci Skills 가이드"
      : "Customize — MedSci Skills Guide",
    description: ko
      ? "기존 스킬을 내 연구에 맞게 고치거나 새 스킬을 만드는 방법을 안내합니다."
      : "Learn how to modify existing skills or create your own custom skills from scratch.",
    alternates: buildAlternates(lang, "/skills/guide/customize"),
  };
}

export default async function CustomizePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return lang === "ko" ? <ContentKo lang={lang} /> : <ContentEn lang={lang} />;
}
