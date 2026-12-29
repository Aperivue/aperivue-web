@AGENTS.md

# Aperivue Website

Aperivue (아페리뷰) 회사 웹사이트 + 블로그. Next.js on Vercel.

A cloud session sees only committed files, so the working rules live in this file.

## Pages
- `/` — Home (hero + features + CTA)
- `/skills` — medsci-skills catalog and guide (nav label MedSci Skills)
- `/rads` — RADS calculators, one page each (nav label RADS 계산기 / RADS Calculators); own header with the calculator row grouped by region and the recently used ones, and a result bar fixed to the bottom of each calculator
- `/products` — removed 2026-12; redirects to the tools section of `/`
- `/about` — Founder profile + timeline
- `/blog` — MDX blog listing
- `/blog/[slug]` — Individual posts
- `/lectures`, `/lectures/[slug]` — Talks, MDX in `src/content/lectures/`
- `/contact` — redirects to `/about#contact`
- `/privacy` — Privacy policy (site + internal Google API tool; also the OAuth consent-screen privacy URL). Text lives in the dictionaries.

Pages live under `src/app/[lang]/` (`en`, `ko`); `sitemap.ts`, `robots.ts` and `llms.txt` sit beside that folder. `src/proxy.ts` redirects a path that has no language prefix to the language in the `NEXT_LOCALE` cookie, or to English when the cookie is absent. Shared UI strings are in `src/app/[lang]/dictionaries/{en,ko}.json`; calculator and guide pages keep their text in the page files.

## Workflow
- `main` deploys the production site. A ruleset requires a pull request and a passing `build` check, so nothing is pushed to `main` directly.
- One branch per change, cut from `origin/main`. Open a pull request and stop there. The owner reviews and merges (squash, branch deleted). Opening a pull request is not permission to merge it.
- Do not stack pull requests: deleting a merged parent branch can close its children. Cut each branch from `main`.
- Stage explicit paths, never everything at once. A local checkout holds untracked scratch files (most of `design-system/`, all of `docs/`) that do not belong in this public repository.
- This repository is public. Commit messages, PR titles and PR bodies carry no personal file paths, private project names, manuscript IDs or personal names.
- Every push to a branch creates a Vercel preview deployment that stores a full copy of the site (10 GB limit on the free plan). Push once, when the checks pass and the pull request is ready, and batch later fixes into one push. Push earlier only if unfinished work could be lost.
- After marking a pull request ready, wait for the Codex review to show Completed (usually 1-4 minutes). Fix each finding or reply with the reason for not fixing it, then report the pull request as ready to merge.

## Checks
Run these in order before opening a pull request. CI (`.github/workflows/ci.yml`, Node 22) runs the same steps.

```bash
npm ci
npm run lint
npm run build
npm test
```

- `npm run build` first runs `scripts/check-skills-catalog-sync.mjs`, which fails when the English skill list and the vendored catalog snapshot differ in names or count. `skills_catalog_sync.test.ts` checks the rest (the Korean list, the categories). The build also type-checks the test files.
- `npm test` comes after the build because `rendered_skills_page.test.ts` reads the built HTML.
- The code reads no environment variables, so the build needs no secrets. It does need outbound network access: `next/font/google` downloads the IBM Plex fonts.
- Preview deployments sit behind a login. `curl` on a preview URL is redirected to a sign-in page, so a search that finds nothing there proves nothing. Check the local build output in `.next/`, or the production site after the merge.
- `npm run lastmod:refresh` reads git history and refuses a shallow clone. Run `git fetch --unshallow` first if needed.
- `npm run skills:refresh` fetches a fresh catalog snapshot from the medsci-skills repository, or copies a local file with `--from`.

## Search registration
Do this after a pull request that adds a page is merged and the page is live on the production site.

- `src/app/sitemap.ts` lists posts, lectures and skill entries by itself. Any other new page needs its path added there by hand, in the pull request that adds the page.
- Google may not read the sitemap again for days, so request indexing for each new page in Google Search Console: property `https://aperivue.com/`, URL inspection, then the request for indexing.
- Request the `/en` and the `/ko` address separately. A calculator and its guide post are separate pages, so a new calculator with a guide means four requests.
- Search Console needs the owner's signed-in browser. Ask the owner before sending requests, and report which addresses were requested and which are left.

## Content rules
- Medical accuracy comes first. A change to a scoring engine, a criteria table or the clinical text of a guide needs the owner's review as a radiologist before it merges. Say so in the pull request.
- Clinical values on pages and in posts are copied from the scoring engines in `src/lib/rads/` or from the page's criteria text, never written from memory. A value the engine does not hold, such as a risk percentage, comes from the official source and needs the owner's confirmation. Cite a system by name, author and year, and never make up a DOI.
- Clinical guides end with a disclaimer section stating that the content is for education: `## Disclaimer` in English, `## 면책 조항` in Korean.
- In components and metadata, take the skill, guideline and detector counts from `src/lib/seo.ts`, which reads the JSON snapshots in `src/content/data/`. Do not hard-code them.
- MedSci Skills is the Aperivue product name for the research toolkit. Do not present the founder's separate academic projects as company products.

## Blog
- Posts go in `src/content/blog/` as a pair: `{slug}.en.mdx` and `{slug}.ko.mdx`
- Frontmatter: title, description, date, tags
- Sorted by date descending
- After editing a page, post, lecture or skill entry, run `npm run lastmod:refresh` and commit `src/content/data/lastmod.json` (sitemap `lastmod` and post `dateModified` read it)
- Internal links need no language prefix: `src/components/MDXContent.tsx` adds the language of the page to Markdown links in posts and lectures, so `/rads/tirads` becomes `/ko/rads/tirads` on a Korean page (rule and tests in `src/lib/localizeHref.ts`). Links that already start with `/en` or `/ko`, external links, anchors and file paths stay as written. A raw `<a>` tag in MDX is not rewritten. Link to the final page, not to a redirect without a language such as `/contact` or `/guide`: `/ko/contact` does not exist.
- List `src/content/blog/` before proposing a post, so a topic is not written twice.
- After the build, confirm that the new post exists in both languages: `.next/server/app/en/blog/{slug}.html` and the same file under `ko`.
- Korean MDX: when bold wraps a quotation and a particle follows, keep the quotation marks outside the bold. Write `"**…**"라는`, not `**"…"**라는`. In the second form the closing `**` sits between punctuation and a Hangul letter, CommonMark does not treat it as a closer, and the asterisks show on the page. To check a file, compile it with the same options as `src/components/MDXContent.tsx` and confirm that no `**` survives outside code.

## RADS calculators
Build a new calculator on the template of `lirads`, `pirads` and `orads`, the three that have tests. `tirads`, `lungrads` and `birads` are older, differ in structure and have no engine tests.

- Engine: `src/lib/rads/{slug}.ts`, pure TypeScript. The scoring function returns a result, or `null` while the input is incomplete. Encode the official table as it is written, with no shortcut that the source does not contain.
- Tests: `src/lib/rads/{slug}.test.ts` holds golden cases taken from the official table independently of the engine, incomplete input returning `null`, and a 10,000-case fuzz run.
- Page: `src/app/[lang]/rads/{slug}/` holds `page.tsx` (text for both languages, JSON-LD, alternates), the report generator component, `report/` (types, context, and the report text generator with its own test) and `sections/`.
- Screen: `src/components/rads/workspace/RadsWorkspace.tsx` draws the form, the result, the copy formats and the shortcuts. The calculator hands it input rows (`sections/{lesion}Rows.ts`, a plain function that returns `RadsRow[]`), a result and the three report texts. Number fields are read with `useSizeCheck` and `src/lib/rads/measure.ts`, which refuse text that could mean more than one size; put the error on the row and on the item, and the workspace holds back the report. Answers to rows that are no longer on screen are cleared with `keepShown`. State goes through `useRadsForm`, which gives the "next patient" reset with undo; only settings such as the guideline are stored in the browser, never findings. The names of the last three calculators used are stored too (`src/lib/rads/recent.ts`). Leave out `onAdd` for a study with one result. `tirads` is the example to copy.
- Korean pages: options, field labels, headings, buttons and results stay in English, the same as on the English page (`src/lib/rads/koTextEnglish.ts`). Only help, explanations, rationales and warnings are Korean sentences (`src/lib/rads/koText.ts`). Page titles and descriptions for search stay Korean.
- Criteria: render the category table with `src/components/rads/CriteriaSection.tsx`, so the criteria are part of the page text that search engines index.
- Notice: add the publishing bodies, their marks and the source links to `src/lib/rads/notice.ts`. `RadsPageInfo` shows them as the copyright and source notice ("independent, not endorsed"), with the citation the page passes as `reference`. Give a source a `copyright` line only when you read that line on the original. The general disclaimer is in `RadsFooter`, once for every RADS page, so do not repeat it on a page; a warning that belongs to one system goes in `caution`. Write a mark with the symbol its owner uses, and never suggest that permission was given.
- Registration: add the entry to `src/lib/rads/registry.ts` with its `region`, at its place from the top of the body to the bottom, which feeds the calculator row, the home page cards and count, breadcrumbs, JSON-LD and `/llms.txt`. Then add the hand-written entries: the module list in `src/app/[lang]/rads/page.tsx`, the organ, version and categories in `src/lib/rads/listing.ts`, the organ icon `public/organs/{slug}.svg` (from Health Icons, see `SOURCE.md` there) and the path in `src/app/sitemap.ts`. Search for an existing slug to find every place.
- Review points: the precedence order matches its comment; "not selected" (returns `null`) is kept apart from "absent"; study-level findings are kept apart from observation-level ones; a finding that upgrades the category on its own works even when no lesion type is entered.

## Design
- `DESIGN.md` is the source of truth for colour, type and components. `DESIGN.contrast.dark.json` holds the contrast pairs for the dark theme. Read `DESIGN.md` before building or changing UI.
- Do not write utility class names in Markdown files or in prose comments. Tailwind scans the repository and emits CSS for every valid utility it finds, which adds dead rules and spoils any check that a rule is gone. Refer to tokens and percentages in words.
- A passing build does not prove that a class works, because Tailwind emits nothing for a utility it does not know. Check the built CSS, not the source.
