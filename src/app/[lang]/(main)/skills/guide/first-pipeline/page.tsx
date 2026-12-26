import type { Metadata } from "next";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { notFound } from "next/navigation";
import FirstPipelineContentKo from "./content.ko";
import FirstPipelineContentEn from "./content.en";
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
      ? "첫 파이프라인 실행: 공개 데이터로 논문 초안까지 — MedSci Skills 가이드"
      : "Run Your First Pipeline — MedSci Skills Guide",
    description: ko
      ? "유방암 공개 데이터로 원고 초안, 그림 4개, STARD 보고지침 점검, 발표 슬라이드까지 만들어 보는 예제입니다."
      : "End-to-end demo: generate a manuscript draft, 4 figures, STARD audit, and presentation slides from public data.",
    alternates: buildAlternates(lang, "/skills/guide/first-pipeline"),
  };
}

export default async function FirstPipelinePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return lang === "ko" ? (
    <FirstPipelineContentKo lang={lang} />
  ) : (
    <FirstPipelineContentEn lang={lang} />
  );
}
