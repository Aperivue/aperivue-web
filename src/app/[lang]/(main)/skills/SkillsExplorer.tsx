"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { orderedCategories } from "@/lib/skillCategories";

type Skill = {
  name: string;
  title: string;
  category: string;
  description: string;
  features: string[];
  isNew?: boolean;
};

type Labels = {
  searchPlaceholder: string;
  filterAll: string;
  resultsNone: string;
  categoryLabels: Record<string, string>;
};

export function SkillsExplorer({
  lang,
  skills,
  labels,
}: {
  lang: string;
  skills: Skill[];
  labels: Labels;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);

  const categories = useMemo(() => orderedCategories(skills), [skills]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      if (active && s.category !== active) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [skills, query, active]);

  const chip = (key: string | null, label: string) => {
    const on = active === key || (key === null && active === null);
    return (
      <button
        key={key ?? "all"}
        type="button"
        onClick={() => setActive(key)}
        aria-pressed={on}
        className={
          "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors " +
          (on
            ? "border-primary bg-primary text-white"
            : "border-border bg-surface text-foreground/80 hover:bg-muted")
        }
      >
        {label}
      </button>
    );
  };

  return (
    <div className="mt-8">
      {/* Controls */}
      <div className="flex flex-col gap-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
          className="w-full rounded-md border border-foreground/40 bg-surface px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary"
        />
        <div className="flex flex-wrap gap-2">
          {chip(null, labels.filterAll)}
          {categories.map((c) => chip(c, labels.categoryLabels[c] ?? c))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-sm text-foreground/70">
          {labels.resultsNone}
        </p>
      ) : (
        <ul className="mt-8 border-t-2 border-foreground/80">
          {filtered.map((skill) => (
            <li key={skill.name} className="border-b border-border">
              <Link
                href={`/${lang}/skills/${skill.name}`}
                className="group grid gap-x-10 gap-y-2 py-5 md:grid-cols-[15rem_minmax(0,1fr)]"
              >
                <div>
                  <h3 className="font-semibold leading-snug group-hover:text-primary">{skill.title}</h3>
                  <p className="mt-1 font-mono text-xs text-accent-text">{skill.name}</p>
                  <p className="mt-1 text-xs text-foreground/70">
                    {labels.categoryLabels[skill.category] ?? skill.category}
                    {skill.isNew && ", New"}
                  </p>
                </div>
                <div>
                  <p className="break-words text-sm leading-relaxed">{skill.description}</p>
                  <ul className="mt-2 hidden gap-x-8 sm:grid gap-y-1 text-[13px] leading-relaxed text-foreground/70 lg:grid-cols-2">
                    {skill.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
