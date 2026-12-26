import type { MetadataRoute } from "next";
import { getAllPostSlugs, getPostBySlug } from "@/lib/blog";
import { getAllLectureSlugs } from "@/lib/lectures";
import { lastModifiedOf, postModified } from "@/lib/lastmod";
import { DATE_MODIFIED } from "@/lib/rads/registry";
import { LIRADS_EXTENSIONS } from "@/lib/rads/liradsPages";
import skillsEn from "@/content/data/skills.en.json";

const BASE_URL = "https://aperivue.com";
const locales = ["en", "ko"];

export default function sitemap(): MetadataRoute.Sitemap {
  const postSlugs = getAllPostSlugs();
  const lectureSlugs = getAllLectureSlugs();

  const staticPages = [
    { path: "", priority: 1, changeFrequency: "monthly" as const },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/skills", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/skills/paper-check", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/skills/guide", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/skills/guide/install", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/skills/guide/first-pipeline", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/skills/guide/skills", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/skills/guide/customize", priority: 0.4, changeFrequency: "monthly" as const },
    { path: "/skills/guide/faq", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/lectures", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.5, changeFrequency: "yearly" as const },
    { path: "/privacy", priority: 0.2, changeFrequency: "yearly" as const },
    { path: "/rads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/tirads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/tirads/k-tirads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/lungrads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/birads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/lirads", priority: 0.9, changeFrequency: "monthly" as const },
    ...Object.values(LIRADS_EXTENSIONS).map(({ path }) => ({ path, priority: 0.9, changeFrequency: "monthly" as const })),
    { path: "/rads/pirads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/orads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/virads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/cadrads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/fleischner", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/crads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/bosniak", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/rads/perads", priority: 0.9, changeFrequency: "monthly" as const },
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const page of staticPages) {
      entries.push({
        url: `${BASE_URL}/${locale}${page.path}`,
        // The calculators state their own content date in their JSON-LD; the two must agree.
        lastModified: page.path.startsWith("/rads")
          ? DATE_MODIFIED
          : lastModifiedOf(`/${locale}${page.path}`),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${BASE_URL}/${l}${page.path}`])
          ),
        },
      });
    }

    for (const slug of postSlugs) {
      entries.push({
        url: `${BASE_URL}/${locale}/blog/${slug}`,
        lastModified: postModified(locale, slug, getPostBySlug(slug, locale)?.date ?? "1970-01-01"),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${BASE_URL}/${l}/blog/${slug}`])
          ),
        },
      });
    }

    for (const slug of lectureSlugs) {
      entries.push({
        url: `${BASE_URL}/${locale}/lectures/${slug}`,
        lastModified: lastModifiedOf(`/${locale}/lectures/${slug}`),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${BASE_URL}/${l}/lectures/${slug}`])
          ),
        },
      });
    }

    for (const skill of skillsEn.skills) {
      entries.push({
        url: `${BASE_URL}/${locale}/skills/${skill.name}`,
        lastModified: lastModifiedOf(`/${locale}/skills/${skill.name}`),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${BASE_URL}/${l}/skills/${skill.name}`])
          ),
        },
      });
    }
  }

  return entries;
}
