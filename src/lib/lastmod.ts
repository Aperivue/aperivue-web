import lastmod from "@/content/data/lastmod.json";

const DATES = lastmod as Record<string, string>;

/**
 * Date (YYYY-MM-DD) a page's own content last changed, or undefined when it is not recorded.
 * `path` starts with the locale: "/en/blog/some-post". Regenerate with `npm run lastmod:refresh`.
 */
export const lastModifiedOf = (path: string): string | undefined => DATES[path];
