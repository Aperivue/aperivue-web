import { describe, it, expect } from "vitest";
import {
  ACR_FEATURES,
  describeKtiradsFeatures,
  emptyAcrSelections,
  scoreAcrTirads,
  scoreEutirads,
  scoreKtirads,
  toggleAcrOption,
  type AcrSelections,
  type EutiradsComposition,
  type KtiradsComposition,
  type KtiradsEchogenicity,
} from "./tirads";

// ---------------------------------------------------------------------------
// Expected values are transcribed from the published guidelines, not from the engine:
//   ACR  Tessler FN, et al. J Am Coll Radiol 2017 (chart and text)
//   K    Ha EJ, et al. Korean J Radiol 2021 (Table 1, Table 5, Figs. 1 and 3)
//   EU   Russ G, et al. Eur Thyroid J 2017 (category table and recommendations)
// ---------------------------------------------------------------------------

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── ACR TI-RADS ────────────────────────────────────────────────────────────

const COMPOSITION = { cystic: 0, spongiform: 1, mixed: 2, solid: 3 };
const ECHO = { anechoic: 0, isoHyper: 1, hypo: 2, veryHypo: 3 };
const SHAPE = { wider: 0, taller: 1 };
const MARGIN = { smooth: 0, illDefined: 1, lobulated: 2, ete: 3 };
const FOCI = { none: 0, macro: 1, rim: 2, punctate: 3 };

function acr(
  c: keyof typeof COMPOSITION,
  e: keyof typeof ECHO,
  s: keyof typeof SHAPE,
  m: keyof typeof MARGIN,
  f: (keyof typeof FOCI)[],
): AcrSelections {
  return [[COMPOSITION[c]], [ECHO[e]], [SHAPE[s]], [MARGIN[m]], f.map((x) => FOCI[x])];
}

describe("ACR TI-RADS golden cases", () => {
  it.each([
    [acr("cystic", "anechoic", "wider", "smooth", ["none"]), 0, "TR1"],
    [acr("mixed", "isoHyper", "wider", "smooth", ["none"]), 2, "TR2"],
    [acr("solid", "isoHyper", "wider", "illDefined", ["none"]), 3, "TR3"],
    [acr("solid", "hypo", "wider", "smooth", ["none"]), 4, "TR4"],
    [acr("solid", "hypo", "wider", "lobulated", ["none"]), 6, "TR4"],
    [acr("solid", "hypo", "taller", "smooth", ["none"]), 7, "TR5"],
    [acr("solid", "veryHypo", "taller", "ete", ["punctate"]), 14, "TR5"],
  ] as const)("case %#", (sel, points, category) => {
    const r = scoreAcrTirads(sel, null);
    expect(r?.totalPoints).toBe(points);
    expect(r?.category).toBe(category);
  });

  it("adds the points of every echogenic focus type (choose all that apply)", () => {
    // 2 + 2 + macro 1 + rim 2 = 7 → TR5; the most suspicious focus alone gives 6 → TR4.
    const r = scoreAcrTirads(acr("solid", "hypo", "wider", "smooth", ["macro", "rim"]), null);
    expect(r?.totalPoints).toBe(7);
    expect(r?.category).toBe("TR5");
    expect(
      scoreAcrTirads(acr("solid", "isoHyper", "wider", "smooth", ["macro", "rim", "punctate"]), null)?.totalPoints,
    ).toBe(9);
  });

  it("spongiform takes no points from the other categories", () => {
    const r = scoreAcrTirads(acr("spongiform", "hypo", "taller", "lobulated", ["punctate"]), 3);
    expect(r?.totalPoints).toBe(0);
    expect(r?.category).toBe("TR1");
    expect(scoreAcrTirads([[COMPOSITION.spongiform], [], [], [], []], null)?.category).toBe("TR1");
  });

  it("returns null until every category is selected", () => {
    expect(scoreAcrTirads(emptyAcrSelections(), 2)).toBeNull();
    for (let i = 0; i < ACR_FEATURES.length; i++) {
      const sel = acr("solid", "hypo", "wider", "smooth", ["none"]);
      sel[i] = [];
      expect(scoreAcrTirads(sel, 2)).toBeNull();
    }
  });

  const TR3 = acr("solid", "isoHyper", "wider", "smooth", ["none"]);
  const TR4 = acr("solid", "hypo", "wider", "smooth", ["none"]);
  const TR5 = acr("solid", "hypo", "taller", "smooth", ["none"]);
  it.each([
    [TR3, 2.5, "fna"], [TR3, 2.4, "follow"], [TR3, 1.5, "follow"], [TR3, 1.4, "none"],
    [TR4, 1.5, "fna"], [TR4, 1.4, "follow"], [TR4, 1.0, "follow"], [TR4, 0.9, "none"],
    [TR5, 1.0, "fna"], [TR5, 0.9, "follow"], [TR5, 0.5, "follow"], [TR5, 0.4, "none"],
  ] as const)("size cutoffs, case %#", (sel, size, expected) => {
    const r = scoreAcrTirads(sel, size)!;
    const got = r.fna === "FNA recommended" ? "fna" : r.followUp.startsWith("Follow-up US") ? "follow" : "none";
    expect(got).toBe(expected);
  });

  it("toggle: foci accumulate, and none excludes the others", () => {
    let sel = emptyAcrSelections();
    sel = toggleAcrOption(sel, 4, FOCI.punctate);
    sel = toggleAcrOption(sel, 4, FOCI.macro);
    expect(sel[4]).toEqual([FOCI.macro, FOCI.punctate]);
    sel = toggleAcrOption(sel, 4, FOCI.none);
    expect(sel[4]).toEqual([FOCI.none]);
    sel = toggleAcrOption(sel, 4, FOCI.rim);
    expect(sel[4]).toEqual([FOCI.rim]);
    sel = toggleAcrOption(sel, 4, FOCI.rim);
    expect(sel[4]).toEqual([]);
    sel = toggleAcrOption(toggleAcrOption(sel, 0, 2), 0, 3);
    expect(sel[0]).toEqual([3]);
  });

  it("10,000 random inputs follow the chart", () => {
    const rnd = mulberry32(0xac2);
    const P = [[0, 0, 1, 2], [0, 1, 2, 3], [0, 3], [0, 0, 2, 3], [0, 1, 2, 3]];
    for (let n = 0; n < 10000; n++) {
      const sel: AcrSelections = P.map((opts, i) => {
        if (rnd() < 0.05) return [];
        if (i < 4) return [Math.floor(rnd() * opts.length)];
        const foci = [1, 2, 3].filter(() => rnd() < 0.4);
        return foci.length ? foci : [0];
      });
      const r = scoreAcrTirads(sel, null);
      if (sel[0][0] === 1) {
        expect(r?.category).toBe("TR1");
      } else if (sel.some((s) => s.length === 0)) {
        expect(r).toBeNull();
      } else {
        const total = sel.flatMap((s, i) => s.map((o) => P[i][o])).reduce((a, b) => a + b, 0);
        expect(r?.totalPoints).toBe(total);
        const tr = total >= 7 ? "TR5" : total >= 4 ? "TR4" : total === 3 ? "TR3" : total > 0 ? "TR2" : "TR1";
        expect(r?.category).toBe(tr);
      }
    }
  });
});

// ── K-TIRADS ───────────────────────────────────────────────────────────────

const none = { punctateEchogenicFoci: false, nonparallelOrientation: false, irregularMargin: false };
const FEATURES = ["punctateEchogenicFoci", "nonparallelOrientation", "irregularMargin"] as const;

function k(
  c: KtiradsComposition | null,
  e: KtiradsEchogenicity | null,
  feature?: (typeof FEATURES)[number],
  calcified = false,
  size: number | null = null,
) {
  return scoreKtirads(c, e, feature ? { ...none, [feature]: true } : none, calcified, size);
}
const kn = (...a: Parameters<typeof k>) => k(...a)?.category.replace("K-TIRADS ", "") ?? null;

describe("2021 K-TIRADS golden cases", () => {
  it.each([
    // [composition, echogenicity, without suspicious feature, with one]
    ["solid", "marked_hypo", "4", "5"],
    ["solid", "mild_hypo", "4", "5"],
    ["solid", "isoechoic", "3", "4"],
    ["solid", "hyperechoic", "3", "4"],
    // Predominantly solid is partially cystic: Fig. 1 (K-TIRADS 3) and Fig. 3C (K-TIRADS 4).
    ["predominantly_solid", "mild_hypo", "3", "4"],
    ["predominantly_solid", "marked_hypo", "3", "4"],
    ["predominantly_solid", "isoechoic", "3", "4"],
    ["predominantly_cystic", "mild_hypo", "3", "4"], // Fig. 3D (K-TIRADS 4)
    ["predominantly_cystic", "isoechoic", "3", "4"],
    ["spongiform", "isoechoic", "2", "2"],
    ["spongiform", "hyperechoic", "2", "2"],
    ["cystic", null, "2", "2"],
    ["comet_tail", null, "2", "2"], // Table 5, K-TIRADS 2, item 2
  ] as const)("%s, %s → %s, with a suspicious feature → %s", (c, e, without, withOne) => {
    expect(kn(c, e)).toBe(without);
    for (const f of FEATURES) expect(kn(c, e, f)).toBe(withOne);
  });

  it("entirely calcified nodule → 4, whatever else is selected", () => {
    expect(kn("solid", null, undefined, true)).toBe("4");
    expect(kn("spongiform", "isoechoic", undefined, true)).toBe("4");
  });

  it("a calcified answer left over from another composition does not change a cyst", () => {
    expect(kn("cystic", null, undefined, true)).toBe("2");
    expect(kn("comet_tail", null, undefined, true)).toBe("2");
  });

  it("describes a K-TIRADS 2 pattern without left-over answers", () => {
    const f = { ...none, punctateEchogenicFoci: true };
    expect(describeKtiradsFeatures("cystic", "mild_hypo", f, true)).toBe("Pure cyst");
    expect(describeKtiradsFeatures("spongiform", "isoechoic", f, false)).toBe("Spongiform, isoechoic");
    expect(describeKtiradsFeatures("solid", "isoechoic", f, false)).toBe("Solid, isoechoic, punctate echogenic foci");
  });

  it("incomplete input → null", () => {
    expect(kn(null, null)).toBeNull();
    expect(kn(null, "mild_hypo", "irregularMargin")).toBeNull();
    expect(kn("solid", null, "irregularMargin")).toBeNull();
    expect(kn("spongiform", null)).toBeNull();
  });

  it("size cutoffs are strict (>)", () => {
    const fna = (c: KtiradsComposition, e: KtiradsEchogenicity, size: number, f?: (typeof FEATURES)[number]) =>
      k(c, e, f, false, size)!.fna === "FNA recommended";
    expect(fna("solid", "isoechoic", 2.0)).toBe(false);
    expect(fna("solid", "isoechoic", 2.1)).toBe(true);
    expect(fna("solid", "mild_hypo", 1.5)).toBe(false);
    expect(fna("solid", "mild_hypo", 1.6)).toBe(true);
    expect(fna("solid", "mild_hypo", 1.0, "irregularMargin")).toBe(false);
    expect(fna("solid", "mild_hypo", 1.1, "irregularMargin")).toBe(true);
  });

  it("10,000 random inputs: 5 only for solid hypoechoic with a feature", () => {
    const rnd = mulberry32(0x2021);
    const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
    const comps = [null, "solid", "predominantly_solid", "predominantly_cystic", "comet_tail", "cystic", "spongiform"] as const;
    const echoes = [null, "marked_hypo", "mild_hypo", "isoechoic", "hyperechoic"] as const;
    for (let n = 0; n < 10000; n++) {
      const [c, e, calcified] = [pick(comps), pick(echoes), rnd() < 0.1];
      const f = { punctateEchogenicFoci: rnd() < 0.3, nonparallelOrientation: rnd() < 0.3, irregularMargin: rnd() < 0.3 };
      const r = scoreKtirads(c, e, f, calcified, pick([null, 0.4, 0.8, 1.2, 3]));
      if (c === null) {
        expect(r).toBeNull();
        continue;
      }
      if (!r) {
        expect(e).toBeNull();
        continue;
      }
      expect(r.category).toMatch(/^K-TIRADS [2-5]$/);
      const five = !calcified && c === "solid" && (e === "marked_hypo" || e === "mild_hypo") && Object.values(f).some(Boolean);
      expect(r.category === "K-TIRADS 5").toBe(five);
    }
  });
});

// ── EU-TIRADS ──────────────────────────────────────────────────────────────

const eu = (c: EutiradsComposition | null, high = false, size: number | null = null) => scoreEutirads(c, high, size);

describe("EU-TIRADS golden cases", () => {
  it.each([
    // [pattern, no high-suspicion feature, with one, risk without, risk with]
    ["cystic", 2, 2, "~0%", "~0%"],
    ["spongiform", 2, 2, "~0%", "~0%"],
    ["solid_iso_hyper", 3, 5, "2–4%", "26–87%"],
    ["mildly_hypo", 4, 5, "6–17%", "26–87%"],
    ["markedly_hypo", 5, 5, "26–87%", "26–87%"],
  ] as const)("%s → %i, with a high-suspicion feature → %i", (c, a, b, riskA, riskB) => {
    expect(eu(c)?.category).toBe(`EU-TIRADS ${a}`);
    expect(eu(c)?.risk).toBe(riskA);
    expect(eu(c, true)?.category).toBe(`EU-TIRADS ${b}`);
    expect(eu(c, true)?.risk).toBe(riskB);
  });

  it("incomplete input → null", () => {
    expect(eu(null)).toBeNull();
    expect(eu(null, true, 2)).toBeNull();
  });

  it.each([
    ["solid_iso_hyper", 2.0],
    ["mildly_hypo", 1.5],
    ["markedly_hypo", 1.0],
  ] as const)("%s: FNA only above %f cm", (c, cutoff) => {
    expect(eu(c, false, cutoff)?.fna).not.toBe("FNA recommended");
    expect(eu(c, false, cutoff + 0.1)?.fna).toBe("FNA recommended");
  });

  it("EU-TIRADS 5 at 1.0 cm or smaller offers surveillance or FNA", () => {
    expect(eu("markedly_hypo", false, 0.8)?.fna).toBe("Active surveillance or FNA");
  });

  it("10,000 random inputs: never 1, and any high-suspicion feature gives 5", () => {
    const rnd = mulberry32(0xe0);
    const comps = ["cystic", "spongiform", "solid_iso_hyper", "mildly_hypo", "markedly_hypo"] as const;
    for (let n = 0; n < 10000; n++) {
      const c = comps[Math.floor(rnd() * comps.length)];
      const high = rnd() < 0.5;
      const r = eu(c, high, rnd() < 0.2 ? null : rnd() * 5)!;
      expect(r.category).toMatch(/^EU-TIRADS [2-5]$/);
      const benign = c === "cystic" || c === "spongiform";
      expect(r.category === "EU-TIRADS 5").toBe(!benign && (high || c === "markedly_hypo"));
      if (benign) expect(r.fna).toMatch(/^FNA not indicated/);
    }
  });
});

describe("K-TIRADS 5 follow-up without biopsy", () => {
  // Ha 2021: "every 6 months for 1–2 years for K-TIRADS 5 nodules, followed by once every year".
  it.each([null, 0.3, 0.5, 0.6, 1.0])("names both parts of the schedule at %s cm", (size) => {
    const r = scoreKtirads("solid", "marked_hypo",
      { punctateEchogenicFoci: true, nonparallelOrientation: false, irregularMargin: false }, false, size);
    expect(r?.followUp).toMatch(/every 6 months for 1–2 years, then yearly\.$/);
  });
});
