import lastmod from "@/content/data/lastmod.json";

const DATES = lastmod as Record<string, string>;

/**
 * Date (YYYY-MM-DD) a page's own content last changed, or undefined when it is not recorded.
 * `path` starts with the locale: "/en/blog/some-post". Regenerate with `npm run lastmod:refresh`.
 */
export const lastModifiedOf = (path: string): string | undefined => DATES[path];

/**
 * Modification date of a post, never earlier than its publication date: a post can carry an
 * original date later than its last file change. Unquoted YAML dates arrive as Date objects.
 */
export function postModified(lang: string, slug: string, published: string | Date): string {
  const full = new Date(published).toISOString();
  const day = full.slice(0, 10);
  const changed = lastModifiedOf(`/${lang}/blog/${slug}`);
  return changed && changed > day ? changed : full;
}
