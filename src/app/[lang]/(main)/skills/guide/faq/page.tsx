import type { Metadata } from "next";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { notFound } from "next/navigation";
import FaqContentKo from "./content.ko";
import FaqContentEn from "./content.en";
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
      ? "자주 묻는 질문 — MedSci Skills 가이드"
      : "FAQ — MedSci Skills Guide",
    description: ko
      ? "MedSci Skills에 관해 자주 묻는 질문입니다. 구독과 비용, 데이터 보안, 한국어 사용, 호환성을 다룹니다."
      : "Frequently asked questions about MedSci Skills. Subscriptions, security, language support, compatibility.",
    alternates: buildAlternates(lang, "/skills/guide/faq"),
  };
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return lang === "ko" ? (
    <FaqContentKo lang={lang} />
  ) : (
    <FaqContentEn lang={lang} />
  );
}
