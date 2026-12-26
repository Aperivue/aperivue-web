import type { Metadata } from "next";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { notFound } from "next/navigation";
import GuideContentKo from "./content.ko";
import GuideContentEn from "./content.en";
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
      ? "코딩 경험 없는 의사를 위한 MedSci Skills 시작 가이드"
      : "Getting Started Guide — MedSci Skills",
    description: ko
      ? "임상 연구자를 위한 단계별 안내입니다. MedSci Skills를 설치하고 공개 데이터로 첫 연구 파이프라인을 실행해 봅니다."
      : "Step-by-step guide for clinician researchers: install MedSci Skills and run your first research pipeline in 15 minutes.",
    alternates: buildAlternates(lang, "/skills/guide"),
  };
}

export default async function GuideLanding({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return lang === "ko" ? (
    <GuideContentKo lang={lang} />
  ) : (
    <GuideContentEn lang={lang} />
  );
}
