"use client";

import { useId } from "react";
import { useBiRadsReport } from "../report/ReportContext";
import { withFindingType, type BiRadsLesion } from "../report/types";
import {
  BREAST_LOCATIONS,
  CATEGORY_CONFLICT,
  DEPTHS,
  FINDINGS,
  LATERALITY_OPTIONS,
  biRadsRiskBg,
  getCategories,
  hasCategoryConflict,
  isValidDistance,
  isValidSize,
  type BiRadsCategory,
  type BiRadsModality,
  type LexiconField,
  type LexiconOption,
} from "@/lib/rads/birads";
import { useRadsText } from "@/components/rads/useRadsText";

// ── Sub-components ────────────────────────────────────────────────────────

function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-foreground/70">
      {children}
    </label>
  );
}

function Hint({ children }: { children: string }) {
  const t = useRadsText();
  return <p className="mt-1 text-[11px] leading-relaxed text-foreground/60">{t(children)}</p>;
}

function SelectField({
  label,
  value,
  onChange,
  options,
  empty = "Not selected",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: LexiconOption[];
  empty?: string;
}) {
  const t = useRadsText();
  const id = useId();
  return (
    <div>
      <FieldLabel htmlFor={id}>{t(label)}</FieldLabel>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
      >
        <option value="">{t(empty)}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.label)}
          </option>
        ))}
      </select>
    </div>
  );
}

function CheckboxField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  options: LexiconOption[];
}) {
  const t = useRadsText();
  return (
    <fieldset>
      <legend className="mb-1 block text-xs font-medium text-foreground/70">{t(label)}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={value.includes(o.value)}
              onChange={(e) => onChange(e.target.checked ? [...value, o.value] : value.filter((v) => v !== o.value))}
              className="h-3.5 w-3.5 rounded border-border text-primary accent-primary"
            />
            <span className="text-xs text-foreground/70">{t(o.label)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const t = useRadsText();
  const id = useId();
  const input = (
    <input
      id={label ? id : undefined}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder && t(placeholder)}
      className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
    />
  );
  return label ? (
    <div>
      <FieldLabel htmlFor={id}>{t(label)}</FieldLabel>
      {input}
    </div>
  ) : (
    input
  );
}

function NumberInput({
  label,
  value,
  onChange,
  placeholder,
  step = 0.1,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  step?: number;
}) {
  const t = useRadsText();
  const id = useId();
  const input = (
    <input
      id={label ? id : undefined}
      type="number"
      min={0}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder && t(placeholder)}
      className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
    />
  );
  return label ? (
    <div>
      <FieldLabel htmlFor={id}>{t(label)}</FieldLabel>
      {input}
    </div>
  ) : (
    input
  );
}

function SectionDivider({ title }: { title: string }) {
  const t = useRadsText();
  return (
    <p className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
      {t(title)}
    </p>
  );
}

// ── Descriptors of the selected finding type ─────────────────────────────

function DescriptorFields({
  fields,
  lesion,
  modality,
  update,
}: {
  fields: LexiconField[];
  lesion: BiRadsLesion;
  modality: BiRadsModality;
  update: (p: Partial<BiRadsLesion>) => void;
}) {
  const values = lesion.descriptors[modality];

  function set(field: LexiconField, value: string | string[]) {
    const next = { ...values, [field.key]: value };
    if (field.excludes && value.length > 0) delete next[field.excludes];
    update({ descriptors: { ...lesion.descriptors, [modality]: next } });
  }

  return fields.map((field) => {
    const value = values[field.key];
    return (
      <div key={field.key}>
        {field.multi ? (
          <CheckboxField
            label={field.label}
            value={Array.isArray(value) ? value : []}
            onChange={(v) => set(field, v)}
            options={field.options}
          />
        ) : (
          <SelectField
            label={field.label}
            value={typeof value === "string" ? value : ""}
            onChange={(v) => set(field, v)}
            options={field.options}
          />
        )}
        {field.hint && <Hint>{field.hint}</Hint>}
      </div>
    );
  });
}

// ── Category selector ─────────────────────────────────────────────────────

function CategorySelector({
  modality,
  value,
  onChange,
}: {
  modality: BiRadsModality;
  value: BiRadsCategory | "";
  onChange: (v: BiRadsCategory | "") => void;
}) {
  const t = useRadsText();
  const categories = getCategories(modality);
  const info = categories.find((c) => c.category === value);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
        {categories.map((cat) => {
          const selected = value === cat.category;
          return (
            <button
              key={cat.category}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? "" : cat.category)}
              className={`rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors ${
                selected
                  ? `${biRadsRiskBg(cat.category)} border-current`
                  : "border-border bg-surface text-foreground/50 hover:border-primary/30 hover:text-foreground/70"
              }`}
            >
              {t(cat.button)}
            </button>
          );
        })}
      </div>

      {info && (
        <div className={`rounded-lg border p-3 ${biRadsRiskBg(info.category)}`}>
          <p className="text-sm font-semibold">{info.label} — {t(info.level)}</p>
          <p className="mt-0.5 text-xs text-foreground/60">
            {t("Malignancy risk:")} {t(info.malignancyRisk)}
          </p>
          <p className="mt-1 text-xs text-foreground/70">{t(info.management)}</p>
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────

export default function LesionDetailPanel() {
  const t = useRadsText();
  const { state, dispatch, activeLesion } = useBiRadsReport();
  const mod = state.modality;
  const category = activeLesion.selectedCategory[mod];
  const finding = FINDINGS[mod].find((f) => f.value === activeLesion.findingType[mod]);

  function update(payload: Partial<BiRadsLesion>) {
    dispatch({ type: "UPDATE_LESION", id: activeLesion.id, payload });
  }

  const sizeUnit = mod === "us" ? "mm" : "cm";
  const notesId = useId();
  const noFinding = finding?.value === "no_finding";
  const badDistance = activeLesion.distanceFromNippleCm !== "" && !isValidDistance(activeLesion.distanceFromNippleCm);
  const badSize = activeLesion.size[mod].some((s) => s !== "" && !isValidSize(s));

  return (
    <div className="flex-1 space-y-4 min-w-0">
      {/* Finding label */}
      <TextInput
        label="Finding label"
        value={activeLesion.label}
        onChange={(v) => update({ label: v })}
        placeholder="e.g. Finding 1, Right breast mass"
      />

      {/* Location */}
      <SectionDivider title="Location" />
      <div className="grid grid-cols-2 gap-3">
        <SelectField
          label="Laterality"
          value={activeLesion.laterality}
          onChange={(v) => update({ laterality: v })}
          options={LATERALITY_OPTIONS}
          empty="Not specified"
        />
        {!noFinding && (<>
        <SelectField
          label="Location in breast"
          value={activeLesion.position}
          onChange={(v) => update({ position: v })}
          options={BREAST_LOCATIONS}
          empty="Not specified"
        />
        <SelectField
          label="Depth"
          value={activeLesion.depth}
          onChange={(v) => update({ depth: v })}
          options={DEPTHS}
          empty="Not specified"
        />
        <NumberInput
          label="Distance from nipple (cm)"
          value={activeLesion.distanceFromNippleCm}
          onChange={(v) => update({ distanceFromNippleCm: v })}
          placeholder="e.g. 3"
          step={1}
        />
        </>)}
      </div>
      {!noFinding && badDistance && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400">{t("Enter a distance of 0 or more. It is left out of the report.")}</p>
      )}

      {/* Size */}
      {!noFinding && (<>
      <SectionDivider title={`Size (${sizeUnit})`} />
      <div className="grid grid-cols-3 gap-2">
        {["L", "W", "H"].map((axis, i) => (
          <NumberInput
            key={axis}
            label={axis}
            value={activeLesion.size[mod][i]}
            onChange={(v) => update({ size: { ...activeLesion.size, [mod]: activeLesion.size[mod].map((s, j) => (j === i ? v : s)) } })}
            placeholder="—"
          />
        ))}
      </div>
      {badSize && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400">{t("Enter a size above 0. It is left out of the report.")}</p>
      )}
      </>)}

      {/* Descriptors */}
      <SectionDivider title="Descriptors" />

      <div className="space-y-3">
        <div>
          <SelectField
            label="Finding type"
            value={activeLesion.findingType[mod]}
            onChange={(v) => update(withFindingType(activeLesion, mod, v))}
            options={FINDINGS[mod]}
            empty="Select finding type"
          />
          {finding?.desc && <Hint>{finding.desc}</Hint>}
        </div>
        {finding && (
          <DescriptorFields fields={finding.fields} lesion={activeLesion} modality={mod} update={update} />
        )}
      </div>

      {/* BI-RADS Category */}
      <SectionDivider title="BI-RADS Assessment" />
      <CategorySelector
        modality={mod}
        value={category}
        onChange={(v) => update({ selectedCategory: { ...activeLesion.selectedCategory, [mod]: v } })}
      />
      {hasCategoryConflict(activeLesion.findingType[mod], category) && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400">{t(CATEGORY_CONFLICT)}</p>
      )}

      {/* Notes */}
      <div>
        <FieldLabel htmlFor={notesId}>{t("Notes (optional)")}</FieldLabel>
        <textarea
          id={notesId}
          value={activeLesion.notes}
          onChange={(e) => update({ notes: e.target.value })}
          rows={2}
          placeholder={t("Additional notes for this finding...")}
          className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none resize-none"
        />
      </div>
    </div>
  );
}
