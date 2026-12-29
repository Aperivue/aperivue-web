---
name: Aperivue
version: alpha
description: >
  Clinical, calm, bilingual (Korean + English). White and neutral grey carry ~90 % of every
  surface; one deep blue is spent sparingly. Built by a radiologist, for radiologists — specificity
  over hype. Tokens match src/app/globals.css; this file is self-contained and
  is the authority for anything it states.
colors:
  background: "#ffffff"
  surface: "#ffffff"
  muted: "#f3f5f6"
  border: "#c8cfd3"
  foreground: "#0f171c"
  primary: "#0f4c6b"
  primary-dark: "#0a374f"
  primary-tint: "rgba(15, 76, 107, 0.10)"
  accent: "#0f4c6b"
  accent-text: "#0f4c6b"
  on-brand: "#ffffff"
  fg-1: "#0f171c"
  fg-2: "rgba(15, 23, 28, 0.80)"
  fg-3: "rgba(15, 23, 28, 0.60)"
  fg-4: "rgba(15, 23, 28, 0.40)"
  fg-5: "rgba(15, 23, 28, 0.10)"
  success: "#16a34a"
  success-bg: "rgba(34, 197, 94, 0.10)"
  success-text: "#166534"
  warning: "#d97706"
  warning-bg: "rgba(217, 119, 6, 0.10)"
  warning-text: "#92400e"
  danger: "#dc2626"
  danger-bg: "rgba(220, 38, 38, 0.10)"
  danger-text: "#b91c1c"
  code-surface: "#0f172a"
  code-foreground: "#e2e8f0"
typography:
  display:
    fontFamily: "IBM Plex Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  heading-lg:
    fontFamily: "IBM Plex Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  heading-md:
    fontFamily: "IBM Plex Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "IBM Plex Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "IBM Plex Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: "IBM Plex Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: 2px
  md: 2px
  lg: 3px
  xl: 3px
  full: 9999px
spacing:
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  6: 24px
  8: 32px
  12: 48px
  16: 64px
  20: 80px
  24: 96px
components:
  body-copy:
    background: "{colors.background}"
    foreground: "{colors.fg-2}"
    typography: "{typography.body}"
  heading:
    background: "{colors.background}"
    foreground: "{colors.fg-1}"
    typography: "{typography.heading-lg}"
  meta-text:
    background: "{colors.background}"
    foreground: "{colors.fg-3}"
    typography: "{typography.meta}"
  link:
    background: "{colors.background}"
    foreground: "{colors.primary}"
    typography: "{typography.body}"
  card:
    background: "{colors.surface}"
    foreground: "{colors.fg-2}"
    borderColor: "{colors.border}"
    borderRadius: "{rounded.xl}"
    typography: "{typography.body}"
  cta-block:
    background: "{colors.foreground}"
    foreground: "{colors.background}"
    typography: "{typography.body}"
  button-primary:
    background: "{colors.primary}"
    foreground: "{colors.on-brand}"
    borderRadius: "{rounded.md}"
    typography: "{typography.body-sm}"
  code-inline:
    background: "{colors.muted}"
    foreground: "{colors.fg-2}"
    typography: "{typography.code}"
  code-block:
    background: "{colors.code-surface}"
    foreground: "{colors.code-foreground}"
    borderRadius: "{rounded.lg}"
    typography: "{typography.code}"
  status-pill-success:
    background: "{colors.success-bg}"
    foreground: "{colors.success-text}"
    borderRadius: "{rounded.full}"
    typography: "{typography.body-sm}"
  status-pill-warning:
    background: "{colors.warning-bg}"
    foreground: "{colors.warning-text}"
    borderRadius: "{rounded.full}"
    typography: "{typography.body-sm}"
  status-pill-danger:
    background: "{colors.danger-bg}"
    foreground: "{colors.danger-text}"
    borderRadius: "{rounded.full}"
    typography: "{typography.body-sm}"
---

# Aperivue

## Overview

Aperivue sits where clinical radiology, medical-AI research and Korean–English content meet.
Everything it ships is built by a practicing radiologist for radiologists, with an evidence-based,
transparent, no-overselling posture. The interface should read as a clinical instrument, not a
startup landing page: white surfaces, ruled tables, one restrained blue, numbers instead of adjectives.

Surfaces sharing this identity: `aperivue.com` (marketing + MDX blog), Aperivue RADS (`/rads/*`
structured-reporting calculators), and the ScrubCode / MedGlow editorial brands.

Copy is bilingual and Korean is first-class, never a translation. Product and modality names stay
Latin (`TI-RADS`, `BI-RADS`, `Claude Code`) and acronyms stay hyphenated ALL-CAPS.

## Colors

White and neutral grey carry roughly 90 % of every surface. There is one brand colour, the deep
blue `primary`, for actions, links and the current tab. `accent` and `accent-text` stay as names
because many components use them, and they hold the same value, so a gradient between two brand
tokens renders flat. The logo keeps its own blue-to-cyan pair in `--logo-start` and `--logo-end`.
Status colours are Tailwind defaults, never invented.

The distinctive tell — and the liability — is that body copy is built from **opacity steps of the
foreground** (`fg-2` / `fg-3` / `fg-4`) rather than a graded grey scale. A step is not the colour it
declares; it is that colour composited over whatever it sits on. Measured:

| step | light, on `background` | light, on `muted` | dark, on page | dark, on card |
|---|---|---|---|---|
| `fg-2` (80 %) | 9.68:1 | 9.14:1 | 9.58:1 | 9.29:1 |
| `fg-3` (60 %) | 4.74:1 | 4.60:1 | 5.89:1 | 5.78:1 |

The ladder therefore supports **three usable text levels, not four**, and the same boundary falls in
the same place in both themes. `fg-4` is a decoration token — dividers, disabled marks, hairlines —
and never carries text.

Status colours that carry text have an explicit `-text` variant. Every one is a **Tailwind palette
step**, never a bespoke mix. White on `primary` is 9.27:1, and `primary` on `muted` is 8.47:1.

Status pills are measured against their own 10 % tint composited over the page, which is what the
eye sees. That tint is lighter than the page, so a pill needs the **-800** step where the same
colour as plain text on the page would clear at -700:

| role | on its own 10 % tint |
|---|---|
| success | green-800 `#166534` |
| warning | amber-800 `#92400e` |
| danger | red-700 `#b91c1c` |

Section rhythm comes from alternating `background` and `muted` bands separated by a 1 px `border`.
The CTA block inverts fully: near-black `foreground` as the surface, `background` as the text.

Dark mode exists via `prefers-color-scheme` and shifts to `#12181c` surfaces with `#3f8ab2` as the
primary. White on that primary is 3.83:1, so it is kept to semibold button labels. The alpha spec
has no light/dark concept, so those overrides are **not** represented in the tokens above.

## Typography

IBM Plex Sans KR for all UI, so Korean and Latin come from one family. Tight headline tracking
(`-0.02em`) is house style and every `h1` carries it. IBM Plex Mono is for report text, code, and
the numbers in figures and scales.

Headlines are one colour and semibold. No small label stands above a headline; if the label says
something the reader needs, it goes into the sentence below.

## Layout

`max-w-6xl` (1152 px) is the canonical marketing column; `max-w-4xl` for About and Lectures,
`max-w-3xl` for blog articles. The RADS index uses the full column. Horizontal padding is always 24 px
and never collapses to 0 on mobile. Vertical rhythm runs 64–128 px on hero and 80–96 px on inner
sections.

The sticky header is opaque, with a 1 px bottom border. Blur is not used.

Aperivue RADS has its own header. The first row holds the RADS name, the calculators used last in
this browser, small links to the main site and the other language. The dark row below it stays on
screen and holds every calculator, grouped by region with the group name above; in a narrow window it
wraps to a second line and drops the group names, so that every calculator stays in view. On a phone
that row scrolls sideways, starts with the recent calculators, and has a button that opens the whole
list by region.

The order of regions and calculators is fixed, from the top of the body to the bottom. Recent
calculators are shown apart from the list and never reorder it. Thyroid and breast are separate
groups, named by organ, because which section reads the thyroid differs between hospitals.

Where the reader picks a guideline or a modality with criteria of its own, the criteria below the
calculator show that one (`PickedCriteria.tsx`). The others stay closed under it, in the HTML, one tap away.

## Elevation & Depth

Flat. Lines and the `muted` ground separate things, not shadows, and nothing lifts on hover.

## Shapes

Corners are nearly square: 2 px on buttons and inputs, 3 px on larger frames. The radius steps are
overridden in `globals.css`, so a component gets this whichever step it names. `full` is for dots
and radio marks. Borders are always 1 px solid; dashed marks an empty or "add another" affordance.

## Components

Items of one kind share one ruled frame or list, not a card each: the home page shows the
calculators as one ruled table with a row per region, and the RADS index, the skill catalog, the blog and the lecture
list are ruled rows. Tags are plain text, not pills. A
2 px rule in the text colour opens a list that is the main content of a page.

There is no icon above a heading and no status pill for something that simply works. Icons are
inline SVGs, 24×24 viewbox, `stroke="currentColor"`, stroke width 2, used in buttons and nav only.

## Figures

**Home page.** No anatomical figures and no photographs. The first screen carries one figure, a CT
sinogram drawn by `src/components/Sinogram.tsx`: flat bands in the brand colour, each the exact
projection of one ellipse of the Shepp-Logan phantom, on angle and detector axes. Keep the axes and the
caption, so that it reads as data and not as a decorative wave. No glow, no colour gradient. Below it,
`CategoryScale.tsx` draws the category scale of each calculator from the values of the scoring engine.

**RADS pages.** The index and each calculator page (`RadsPageHeader.tsx`) carry one plain icon of the
organ, in the brand colour. The icons are the outline set of Health Icons (CC0), so all six share one
line and one style; `public/organs/SOURCE.md` records the source. Rules:

- Do not draw anatomy by hand or by code. Take a new organ from the same set.
- An icon shows the organ only: no lesion, caliper or label.
- Record the source, the licence and any change to a file next to it.

Numbers, units, point values and category names in figures and scales use IBM Plex Mono.

## Do's and Don'ts

- **Do** use `fg-3` for meta and caption copy. `fg-4` is decoration only, in both themes.
- **Do** reach for the `-text` variant whenever a status colour carries words:
  `success-text`, `warning-text`, `danger-text`. The plain token is for decoration.
- **Do** measure every opacity step against the surface it lands on. `fg-3` clears at 4.60:1 with
  almost nothing to spare, so it must never be pushed lighter.
- **Do** write copy as one radiologist would to another: what the tool does, in full sentences. No
  slogans, metaphors or paired contrasts.
- **Do** write numbers instead of adjectives. "10+ peer-reviewed publications", not "extensive".
- **Do** treat Korean as first-class; never pad it to match the English length.
- **Don't** use emoji. The entire glyph vocabulary is `✓` `→` `▶` `×` `·`.
- **Don't** use a gradient, a texture, a pattern or a hand-drawn illustration. The logo is the only
  gradient.
- **Don't** touch the wordmark. WCAG exempts logotypes from contrast requirements, so the accent
  `vue` in the logo stays cyan-600.
- **Don't** substitute another icon family (Lucide, Font Awesome, Material) for the
  interface icons. The organ icons on the RADS pages are the one exception, see Figures.
- **Don't** invent a status colour. Greens and reds come from the Tailwind defaults above.
- **Don't** say "Revolutionary", or "AI-powered" as a standalone claim. When something is not
  ready it is labelled *In Development* / *개발 중*.

## Notes — not represented in the spec's token groups

### The deployed site matches this file

The remediation this section used to track landed in #27 and #28 — 53 components moved to the
accessible tokens, verified in the built CSS rather than the source. Nothing is outstanding.

That table also taught something worth keeping: **naming a utility class in this file regenerates
it.** Tailwind scans the repository for class-like strings, so the backlog listing
`text-foreground/`+`40` as prose put the rule back into the production stylesheet — dead CSS nobody
referenced, but enough to spoil the very check that proved the fix held. Refer to tokens and
percentages here, not to utility class names.

### Other

**Motion.** Colour changes of about 150 ms on buttons and links, and nothing else. No parallax and
no scroll-triggered reveals.

**Dark mode.** Eight custom properties are redefined under `prefers-color-scheme: dark` and are not
merged into the tokens above, because the DESIGN.md alpha spec has no light/dark concept. They are
carried in `DESIGN.contrast.dark.json` and must be checked as a **separate pass** against a
`#12181c` page colour — a dark surface cannot be evaluated against the light tokens.

Whatever tool performs the check, two things decide whether its numbers mean anything:

1. **Composite translucency before measuring.** Both the foreground opacity steps and the 10 %
   status tints are transparent. Their declared value is not what reaches the eye; the value
   composited over the surface beneath is. Red on a 10 % red tint reads 1.00:1 uncomposited and
   3.97:1 composited, and only the second number exists on a screen.
2. **Judge each pair at the size it is actually rendered.** WCAG AA is 4.5:1 for normal text but
   3:1 for large text (≥24 px, or ≥18.66 px bold), so one colour can be a failure in a caption and
   fine in a display heading. Sizes for every role are declared in the `typography` tokens above.
