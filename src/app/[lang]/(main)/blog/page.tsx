import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog";
import { hasLocale, type Locale } from "../../dictionaries";
import { notFound } from "next/navigation";
import { buildAlternates } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isKo = lang === "ko";
  const title = isKo ? "블로그" : "Blog";
  const description = isKo
    ? "의료 AI, 영상의학, 진단 도구 개발에 관한 글입니다."
    : "Aperivue blog — Medical AI, radiology, and technology insights.";
  return { title, description, alternates: buildAlternates(lang, "/blog") };
}

function formatDate(date: string, lang: string) {
  const d = new Date(date);
  return d.toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function BlogPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const posts = getAllPosts(lang);
  const isKo = lang === "ko";

  return (
    <main className="mx-auto flex max-w-4xl flex-1 flex-col px-6 py-16">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {isKo ? "블로그" : "Blog"}
        </h1>
        <p className="mt-3 text-foreground/60">
          {isKo
            ? "의료 AI, 영상의학, 진단 도구 개발에 관한 글입니다."
            : "Posts on medical AI, radiology, and building diagnostic tools."}
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="mt-16 text-center text-foreground/60">
          <p className="text-lg">
            {isKo ? "아직 포스트가 없습니다." : "No posts yet. Stay tuned!"}
          </p>
        </div>
      ) : (
        <ul className="mt-10 border-t-2 border-foreground/80">
          {posts.map((post) => (
            <li key={post.slug} className="border-b border-border">
              <Link
                href={`/${lang}/blog/${post.slug}`}
                className="group grid gap-x-8 gap-y-1 py-6 md:grid-cols-[8rem_minmax(0,1fr)]"
              >
                <p className="text-sm tabular-nums text-foreground/70 md:pt-1">
                  <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
                  <span className="ml-3 md:ml-0 md:block">{isKo ? post.readingTime.replace(/^(\d+) min read$/, "$1분 분량") : post.readingTime}</span>
                </p>
                <div>
                  <h2 className="break-keep text-xl font-semibold leading-snug tracking-tight group-hover:text-primary">
                    {post.title}
                  </h2>
                  <p className="mt-2 break-keep text-sm leading-relaxed text-foreground/80">{post.description}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
