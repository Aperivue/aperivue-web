"use client";

import { useRadsText } from "@/components/rads/useRadsText";

export function RadioGroup<T extends string>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: { value: T; label: string; desc?: string; extra?: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  const t = useRadsText();
  return (
    <div className="grid gap-1.5">
      {options.map((opt) => (
        <label
          key={opt.value}
          className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
            value === opt.value
              ? "bg-primary/10 text-foreground font-medium"
              : "hover:bg-muted text-foreground/70"
          }`}
        >
          <input
            type="radio"
            name={name}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className="mt-0.5 accent-primary"
          />
          <div className="flex-1">
            <span>{t(opt.label)}</span>
            {opt.desc && <p className="text-xs text-foreground/60">{t(opt.desc)}</p>}
          </div>
          {opt.extra && <span className="text-xs text-foreground/60">{opt.extra}</span>}
        </label>
      ))}
    </div>
  );
}

export function CheckGroup({
  options,
  values,
  onChange,
}: {
  options: { key: string; label: string; desc?: string; extra?: string }[];
  values: Record<string, boolean>;
  onChange: (key: string, val: boolean) => void;
}) {
  const t = useRadsText();
  return (
    <div className="grid gap-1.5">
      {options.map((opt) => (
        <label
          key={opt.key}
          className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
            values[opt.key]
              ? "bg-primary/10 text-foreground font-medium"
              : "hover:bg-muted text-foreground/70"
          }`}
        >
          <input
            type="checkbox"
            checked={values[opt.key] ?? false}
            onChange={() => onChange(opt.key, !values[opt.key])}
            className="mt-0.5 accent-primary"
          />
          <div className="flex-1">
            <span>{t(opt.label)}</span>
            {opt.desc && <p className="text-xs text-foreground/60">{t(opt.desc)}</p>}
          </div>
          {opt.extra && <span className="text-xs text-foreground/60">{opt.extra}</span>}
        </label>
      ))}
    </div>
  );
}

export function Fieldset({ legend, desc, children }: { legend: string; desc?: string; children: React.ReactNode }) {
  const t = useRadsText();
  return (
    <fieldset className="rounded-xl border border-border bg-surface p-4">
      <legend className="px-2 text-sm font-semibold">{t(legend)}</legend>
      {desc && <p className="mb-2 text-xs text-foreground/60">{t(desc)}</p>}
      {children}
    </fieldset>
  );
}
