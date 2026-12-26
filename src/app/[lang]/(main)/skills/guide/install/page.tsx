import type { Metadata } from "next";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { notFound } from "next/navigation";
import InstallContentKo from "./content.ko";
import InstallContentEn from "./content.en";
import { buildAlternates, SKILL_COUNT } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const ko = lang === "ko";
  return {
    title: ko
      ? "설치 방법: Claude Code Desktop과 MedSci Skills"
      : "Installation Guide — Claude Code Desktop + MedSci Skills",
    description: ko
      ? `Claude Code Desktop과 MedSci Skills ${SKILL_COUNT}개를 설치하는 방법을 단계별로 안내합니다. 터미널 없이 설치할 수 있습니다.`
      : `Step-by-step guide: install Claude Code Desktop and ${SKILL_COUNT} MedSci Skills. No terminal needed.`,
    alternates: buildAlternates(lang, "/skills/guide/install"),
  };
}

export default async function InstallPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return lang === "ko" ? (
    <InstallContentKo lang={lang} />
  ) : (
    <InstallContentEn lang={lang} />
  );
}
