#!/usr/bin/env node
/**
 * Regenerate src/content/data/lastmod.json: the date each page's own content last changed.
 *
 * The sitemap used to stamp every URL with the build time, so each deploy told crawlers that
 * the whole site had changed. Vercel builds from a shallow clone, so git history cannot be read
 * at build time; the dates are computed here, from a full clone, and committed.
 *
 * Run `npm run lastmod:refresh` after editing a page, post, lecture or skill entry.
 * RADS calculators are not here: they keep their own content date in src/lib/rads/registry.ts.
 * A page without an entry is listed without a lastmod (posts fall back to their own date).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });

if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
  console.error("refresh-lastmod: shallow clone; run `git fetch --unshallow` first");
  process.exit(1);
}

const OUT = "src/content/data/lastmod.json";
const APP = "src/app/[lang]";
const MAIN = `${APP}/(main)`;
const today = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD, local time
const latest = (dates) => dates.filter(Boolean).sort().at(-1);

/** Last commit that changed the file's text. A pure rename (R100) is not a change. */
function fileDate(file) {
  if (!existsSync(file)) return undefined;
  if (git("status", "--porcelain", "--", `:(literal)${file}`).trim()) return today;
  const log = git("log", "--follow", "--format=@%cs", "--name-status", "--", file);
  let date;
  for (const line of log.split("\n")) {
    if (line.startsWith("@")) date = line.slice(1);
    else if (line.trim() && !line.startsWith("R100")) return date;
  }
  return undefined;
}

/** History of a JSON file, newest first, starting with the working tree. */
const histories = new Map();
function history(file) {
  if (!histories.has(file)) {
    const commits = git("log", "--format=%h %cs", "--", file).trim().split("\n");
    histories.set(file, [
      { date: today, data: JSON.parse(readFileSync(file, "utf8")) },
      ...commits.map((line) => {
        const [hash, date] = line.split(" ");
        try {
          return { date, data: JSON.parse(git("show", `${hash}:${file}`)) };
        } catch {
          return { date, data: undefined };
        }
      }),
    ]);
  }
  return histories.get(file);
}

/** Date the value picked out of a JSON file took its present form. */
function valueDate(file, pick) {
  const h = history(file);
  const text = (data) => JSON.stringify(data === undefined ? undefined : pick(data));
  const now = text(h[0].data);
  let date = h[0].date;
  for (const entry of h.slice(1)) {
    if (text(entry.data) !== now) break;
    date = entry.date;
  }
  return date;
}

const slugsIn = (dir) => [
  ...new Set(
    readdirSync(dir)
      .filter((f) => f.endsWith(".mdx"))
      .map((f) => f.replace(/(\.(ko|en))?\.mdx$/, "")),
  ),
];

const out = {};
for (const lang of ["en", "ko"]) {
  const dict = (key) =>
    valueDate(`${APP}/dictionaries/${lang}.json`, (d) => d[key]);
  const set = (path, ...dates) => {
    const date = latest(dates);
    if (date) out[`/${lang}${path}`] = date;
  };

  const collections = { blog: [], lectures: [] };
  for (const name of Object.keys(collections)) {
    const dir = `src/content/${name}`;
    for (const slug of slugsIn(dir)) {
      const other = lang === "en" ? "ko" : "en";
      const file = [`${slug}.${lang}.mdx`, `${slug}.mdx`, `${slug}.${other}.mdx`]
        .map((f) => `${dir}/${f}`)
        .find(existsSync);
      const date = fileDate(file);
      collections[name].push(date);
      set(`/${name}/${slug}`, date);
    }
  }

  const skillsFile = `src/content/data/skills.${lang}.json`;
  for (const { name } of JSON.parse(readFileSync(skillsFile, "utf8")).skills) {
    set(
      `/skills/${name}`,
      valueDate(skillsFile, (d) => d.skills?.find((s) => s.name === name)),
      // install command and related links are in the shared template
      fileDate(`${MAIN}/skills/[slug]/page.tsx`),
    );
  }

  set("", fileDate(`${MAIN}/page.tsx`), dict("home"));
  set("/blog", ...collections.blog);
  set("/lectures", ...collections.lectures);
  set("/about", fileDate(`${MAIN}/about/page.tsx`), dict("about"));
  set("/privacy", fileDate(`${MAIN}/privacy/page.tsx`), dict("privacy"));
  set(
    "/skills",
    fileDate(`${MAIN}/skills/page.tsx`),
    dict("skills"),
    valueDate(skillsFile, (d) => d),
  );
  set("/skills/paper-check", fileDate(`${MAIN}/skills/paper-check/content.ts`));
  for (const page of ["", "/install", "/first-pipeline", "/skills", "/customize", "/faq"]) {
    set(
      `/skills/guide${page}`,
      fileDate(`${MAIN}/skills/guide${page}/content.${lang}.tsx`),
      // these two pages show the number of skills
      page === "" || page === "/install" ? valueDate(skillsFile, (d) => d.skills?.length) : undefined,
    );
  }
}

writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(`refresh-lastmod: ${Object.keys(out).length} pages -> ${OUT}`);
