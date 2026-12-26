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
      ? "상황별 스킬 안내: 주제 탐색부터 리비전까지 — MedSci Skills 가이드"
      : "Skills by Situation — MedSci Skills Guide",
    description: ko
      ? "연구 단계에 맞는 스킬을 찾아보세요. 주제 탐색, 데이터 분석, 논문 작성, 리뷰어 의견 답변까지 상황별로 정리했습니다."
      : "Find the right MedSci Skill for your research stage. From topic exploration and data analysis to paper writing and revision response.",
    alternates: buildAlternates(lang, "/skills/guide/skills"),
  };
}

export default async function SkillsGuidePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return lang === "ko" ? <ContentKo lang={lang} /> : <ContentEn lang={lang} />;
}
