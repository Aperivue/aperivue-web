@AGENTS.md

# Aperivue Website

Aperivue (아페리뷰) 회사 웹사이트 + 블로그. Next.js on Vercel.

## Pages
- `/` — Home (hero + features + CTA)
- `/skills` — medsci-skills catalog and guide (nav label MedSci Skills)
- `/rads` — RADS calculators, one page each (nav label RADS 계산기 / RADS Calculators); site header plus a calculator row
- `/products` — removed 2026-12; redirects to the tools section of `/`
- `/about` — Yoojin Nam profile + timeline
- `/blog` — MDX blog listing
- `/blog/[slug]` — Individual posts
- `/contact` — Contact info
- `/privacy` — Privacy policy (site + internal Google API tool; also the OAuth consent-screen privacy URL). Text lives in the dictionaries.

## Blog
- Posts go in `src/content/blog/` as a pair: `{slug}.en.mdx` and `{slug}.ko.mdx`
- Frontmatter: title, description, date, tags
- Sorted by date descending
- After editing a page, post, lecture or skill entry, run `npm run lastmod:refresh` and commit `src/content/data/lastmod.json` (sitemap `lastmod` and post `dateModified` read it)
