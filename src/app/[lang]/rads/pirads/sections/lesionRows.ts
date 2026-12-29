import type { RadsOption, RadsRow } from "@/components/rads/workspace/types";
import {
  DCE_OPTIONS,
  DWI_SCORES,
  DWI_X,
  PROSTATE_LEVELS,
  PROSTATE_SIDES,
  PROSTATE_ZONES,
  T2W_PZ_SCORES,
  T2W_TZ_SCORES,
  piradsSizeWarning,
} from "@/lib/rads/pirads";
import type { SizeCheck } from "@/components/rads/workspace/useSizeCheck";
import { needsDce, parseDwi, parseMm, parseScore } from "../report/ReportContext";
import type { PiradsLesion, PiradsReportState } from "../report/types";

const chosen = <T extends RadsOption>(options: readonly T[]) => options.filter((o) => o.value !== "");
/** Splits the score from its definition, which stands beside it on the button. */
const scores = (options: { value: number; label: string }[]): RadsOption[] =>
  options.map((o) => ({ value: String(o.value), label: String(o.value), desc: o.label.split(" — ")[1] }));

/** Input rows of one lesion. DCE is asked only where it changes the category. */
export function lesionRows(
  l: PiradsLesion,
  protocol: PiradsReportState["protocol"],
  update: (patch: Partial<PiradsLesion>) => void,
  size: SizeCheck,
): RadsRow[] {
  const pz = l.zone === "pz";
  const tz = l.zone === "tz";
  const noDwi = l.dwi === "X";
  const resolver = tz && (l.t2w === "2" || l.t2w === "3");
  const rows: RadsRow[] = [
    {
      kind: "choice", id: "side", label: "Side", options: chosen(PROSTATE_SIDES), value: l.side,
      onChange: (v) => update({ side: v as PiradsLesion["side"] }),
    },
    {
      kind: "choice", id: "level", label: "Level", options: chosen(PROSTATE_LEVELS), value: l.level,
      onChange: (v) => update({ level: v as PiradsLesion["level"] }),
    },
    {
      kind: "text", id: "size", label: "Size (mm)", placeholder: "e.g. 12", value: l.sizeMm, ...size,
      hint: piradsSizeWarning({ zone: l.zone, t2w: parseScore(l.t2w), dwi: parseDwi(l.dwi) }, parseMm(l.sizeMm), l.epe),
      onChange: (sizeMm) => update({ sizeMm }),
      toggles: [{ label: "Extraprostatic extension (EPE)", checked: l.epe, onChange: () => update({ epe: !l.epe }) }],
    },
    {
      kind: "choice", id: "zone", label: "Zone", options: PROSTATE_ZONES, required: true, value: l.zone,
      onChange: (v) => update({ zone: v as PiradsLesion["zone"] }),
    },
    {
      kind: "choice", id: "t2w", label: "T2W", options: scores(tz ? T2W_TZ_SCORES : T2W_PZ_SCORES), required: tz || (pz && noDwi), value: l.t2w,
      onChange: (t2w) => update({ t2w }),
    },
    {
      kind: "choice", id: "dwi", label: "DWI", options: [...scores(DWI_SCORES), DWI_X], required: pz || resolver, value: l.dwi,
      hint: noDwi ? "Without adequate DWI, T2W sets the category in both zones and DCE decides a T2W score of 3. Repeat DWI if the cause can be remedied."
        : !resolver ? undefined
        : l.t2w === "2" ? "T2W is 2 in the transition zone — DWI ≥4 upgrades to PI-RADS 3."
        : "T2W is 3 in the transition zone — DWI 5 upgrades to PI-RADS 4, otherwise PI-RADS 3.",
      onChange: (dwi) => update({ dwi }),
    },
  ];
  if (needsDce(l) && protocol === "mp") {
    rows.push({
      kind: "choice", id: "dce", label: "DCE", required: true, value: l.dce,
      options: DCE_OPTIONS.map(({ value, label }) => ({ value, label })),
      hint: noDwi && l.dce === "unavailable" ? undefined : DCE_OPTIONS.find((o) => o.value === l.dce)?.desc,
      onChange: (v) => update({ dce: v as PiradsLesion["dce"] }),
    });
  }
  return rows;
}
