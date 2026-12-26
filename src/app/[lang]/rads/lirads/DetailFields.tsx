"use client";

import { LabeledInput, LabeledTextarea } from "@/components/rads/LabeledField";

export type DetailField = { label: string; value: string; onChange: (value: string) => void; multiline?: boolean };

/** Free text that goes into the report and does not change the category. Labels are already translated. */
export default function DetailFields({ title, fields }: { title: string; fields: DetailField[] }) {
  return (
    <details className="rounded-xl border border-border">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold hover:bg-muted">{title}</summary>
      <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2">
        {fields.map(({ label, value, onChange, multiline }) =>
          multiline ? (
            <LabeledTextarea key={label} label={label} rows={3} value={value} wrapperClassName="sm:col-span-2" onChange={(e) => onChange(e.target.value)} />
          ) : (
            <LabeledInput key={label} label={label} type="text" value={value} onChange={(e) => onChange(e.target.value)} />
          ),
        )}
      </div>
    </details>
  );
}
