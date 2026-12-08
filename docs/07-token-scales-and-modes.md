# Scales, modes, and intake notes

This document records how tokens were assembled: progressive-growth formulas, what was taken from Figma as-is, what was filled in, what was generated (including drafts), where Neutral diverges from the board, and which colors look questionable. The primary values are the JSON in `@goodlam/spec`. Intake details are in [figma-intake-notes.md](figma-intake-notes.md). Decisions are Evgeny’s answers in t16u, with breakpoint, border-width, and docs URL follow-ups in t18u/t19u.

Builder: `packages/spec/scripts/build-intake-tokens.mjs`. Rebuild: `node packages/spec/scripts/build-intake-tokens.mjs`, then `pnpm --filter @goodlam/tokens generate`.

## What was accepted from t16u

1. Neutral comes from Figma variables, not from the overlay on the board. Discrepancies are below.
2. Every step of every color series was filled in, including Yellow `#f4c900`. Questionable colors are marked.
3. Base holds Aqua (`#00a3b2`) and Green (`#00cc3d`), both taken from the Figma palette (t54u). The brand lives in role: `brand.color.default` → `{color.aqua.500}`, `userEditable`. Before t54u the brand was green `#00fb64`.
4. High contrast was generated automatically and is marked `draft` (kept as a draft in t19u). The showcase has base and high contrast modes together with light/dark. The mode axis is extensible.
5. Inter variable is loaded from Google Fonts.
6. Five weights on all 12 typography roles.
7. Desktop/tablet/mobile adaptivity applies to the display and heading roles only (t29u). Body roles (marketing, primary, secondary, small, micro) and note/description text do not adapt: one value on all viewports.
8. Radius 38 is kept.
9. Shadow alpha was raised by one step on the opacity scale; the shape was not touched. In high contrast, one more step.
10. Scale regularities are recorded in `rules.json`. Missing steps are filled in only when the rule needs it; fills are marked. Figma values were not changed except for the agreed edits.

## What was accepted from t18u / t19u

1. Breakpoints are the Tailwind defaults: sm 640, md 768, lg 1024, xl 1280, 2xl 1536. They are tokens (`breakpoint.*`), CSS variables (`--gd-breakpoint-*`), Tailwind `@theme` `--breakpoint-*` keys, and TypeScript (`breakpoints`, `typographyViewports`). The draft mark was removed; `axes.viewport.status` is `accepted`.
2. Figma typography adaptivity maps as mobile < 768, tablet 768–1023, desktop ≥ 1024. `sm`, `xl`, and `2xl` do not change typography roles.
3. `brand.color.hover` is still not added (t18u: not needed while laying foundation).
4. Questionable (“muddy”) palette steps stay marked; values are not changed. Evgeny will review them.
5. High contrast stays a draft.
6. A border-width scale was generated and marked `generated`: 0, 1, 2, 4, 8 px. 0/2/4/8 alias the size token of the same number. 1 is a 1px hairline (size has no 1 step; it matches the shadow hairline blur). After 1 the series doubles, then stops at 8px — thicker strokes are rare, and larger size steps are for spacing, not borders. There was no border-width scale in the Figma intake.
7. Canonical docs URL for `metadataBase` and schema `$id` is `https://goodlam-ds.vercel.app`. Deploy still waits for an explicit yes.

## Scales

The formulas repeat `rules.json`. They describe the already existing series and how to add the next step, without replacing the Figma table.

### Size

A piecewise-constant step. The step doubles as the range roughly doubles (2, 4, 8, 16, 32), with bands ending at 24, 48, 80, 160 and 256. 36 and 44 were filled in at Evgeny's request (t27u) to complete the step-4 band; that is the logic for any future step: extend the band at its own step, never add an off-band value:

- `0`
- `2–24` step 2
- `28–48` step 4 (36 and 44 added by t27u for Button heights)
- `56–80` step 8
- `96–160` step 16
- `192–256` step 32

`size.0` = `0px`: the board has a label, but there was no variable. The next step after 256 under the same formula is 288, if needed.

### Breakpoints

The scale matches Tailwind defaults, approved in t18u/t19u: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 (min-width, px). Tokens alias no other group — they are literal dimensions. The typography mobile/tablet/desktop mapping uses only `md` and `lg`.

### Border width

Generated, marked `generated`, not from Figma:

- `border-width.0` → `{size.0}`
- `border-width.1` = `1px` (hairline exception; size jumps from 0 to 2; matches the 1px shadow hairline blur)
- `border-width.2` → `{size.2}`
- `border-width.4` → `{size.4}`
- `border-width.8` → `{size.8}`

After the hairline the series doubles, in line with how size grows after 0. The scale stops at 8px.

### Radius

Values match the `size` token of the same number, except for the exceptions. `radius.14` is a fill (t59u) for the 48 and 44 px TextField and rounded Button. On the board: 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, **38**, 48, 56, 64, and 9999 (`radius.full`).

Filled in and marked `filled`: **`radius.28`** (so the step of 4 continues from 24 to 32, matching size). This radius was not in Figma.

`radius.38` is an exception, not a member of the size scale (there is no step 38 in size), so it is a literal `38px`, not an alias.

Smooth corners: `--gd-radius-corner-shape` defaults to `round`; under `@supports (corner-shape: squircle)` it becomes `squircle`. In Figma, `cornerSmoothing` was 0. This is a progressive enhancement, below the Goodlam browser floor.

### Opacity

A fixed series of black percentages, neither a linear nor a geometric progression: 1, 3, 5, 8, 13, 18, 25, 40, 50, 66, 77, 85, 95. Tokens are `#000000` plus `alpha`. There is no 100% step on the scale. Values were not fitted with a formula.

### Shadows

Three layers (near, hairline 0/0/blur 1, ambient), spread 0, x 0. Through index-4, near y and blur double. Far blur is almost always `2 × y`, except index-1 (6 instead of 4) and index-8 (**250** instead of 256). Index-8 has y=48, blur=96, opacity/8 instead of a near layer.

Alpha in base: the original Figma value plus one opacity step (`3→5`, `5→8`, `8→13`, `13→18`). In high contrast, plus two steps. Geometry was not changed. Original Figma alphas stay in the intake notes and are not emitted into CSS.

### Typography and line height

The Figma table is authoritative. The lh/size ratio falls slightly as the font size grows. Known pairs (px): 8→12, 10→16, 12→18, 14→20, 16→22, 18→24, 20→28, 24→32, 28→32, 32→40, 40→48, 48→56, 64→72, 80→96.

For a size outside the table: linearly interpolate the ratio between neighbouring known sizes, then round lh to 4px when size ≥ 20 and to 2px when size < 20. Do not replace tabulated values with this formula.

**t59u (Evgeny): body text is 13 px.** Body steps after the change (size / line height, px): micro 9/14 (was 10/16), small 11/18 (12/18), secondary 13/20 (14/20), primary 15/22 (16/22), marketing 17/24 (18/24). Only 13 is stated; the others keep the 2 px spacing between body roles (the 13/14 ratio gives the same numbers), and line heights come from the rule above (interpolated ratio, rounded to 2 px under 20 px). Body gaps, display and heading roles are unchanged. The odd sizes live in base `font.size.{9,11,13,15,17}`; the spacing `size` scale stays even. Status: proposal except 13.

Only the 7 display and heading roles adapt across desktop / tablet / mobile (t29u). The 5 body roles have the same size, line height, and gap in all three modes; this includes note and description text, which use body roles. The values live in the `typography` layer (`tokens/typography.tokens.json`: `typography.size`, `typography.line-height`, `typography.gap`, `letter-spacing`), which is the Figma collection `typography` with modes desktop, tablet, mobile. Role aliases it, and components may alias it (Button labels use fixed body roles); scenarios use it or role, never base. The typography mapping is accepted (t18u/t19u): mobile < 768, tablet 768–1023, desktop ≥ 1024. The underlying breakpoint scale is the Tailwind set (sm 640, md 768, lg 1024, xl 1280, 2xl 1536), stored as `breakpoint.*` tokens. Typography does not change at sm, xl, or 2xl.

Tracking is a percent of the font size, as in the Text styles. Pairings and gaps come from board 19:87: a display or heading is followed by `body-primary` medium; gaps are adaptive for display/heading and one-size for body. Figma text styles `{role}/{weight}` (60) are bound to the `base` font family and weight variables and to the `typography` size, line-height, and letter-spacing variables.

## Neutral: variables versus the board

Variables are used (t16u #1). Below are the steps where the overlay on the board differs. The JSON uses the “variable” column.

| Step | Variable (in JSON) | Overlay on the board |
| --- | --- | --- |
| 25 | `#f7f8f9` | `#f7f7f8` |
| 50 | `#f0f1f2` | `#f0f0f1` |
| 75 | `#e7e7e9` | `#e8e8e9` |
| 400 | `#87878b` | `#85858b` |
| 900 | `#131314` | `#141416` |
| 925 | `#0c0c0d` | `#0f0f11` |
| 975 | `#050505` | `#050506` |

Steps without a variable, taken from the board (overlay) and marked `filled`: **100, 150, 200, 700, 750, 850, 950**.

**Update t58u (8 Dec 2026):** Evgeny picked the slightly cooler neutral, option A: Neutral Basic `#646670`. The whole neutral scale is now the white/black overlay composite of `#646670` (25 = 95% white … 400 = 20% white, 600 = 20% black … 975 = 95% black), in Figma variables and JSON. The table above is the history before t58u. The `neutral-alpha` primitives use `#646670`; the dark secondary alpha is 30% (was 32%).

## Filled-in color series

The 500 bases from Figma (variables, except Yellow): aqua `#00a3b2` and green `#00cc3d` (palette, t54u), yellow `#f4c900` (a literal from the board; there was no variable), orange `#ff7f17`, red `#da3737`, violet `#8700f5`, blue `#473dff`.

The remaining steps are an sRGB overlay of white or black in the same fractions as on the board (25=95% white, 50=90%, …, 400=20% white, 600=20% black, …, 975=95% black). They are marked `source: figma-overlay` and `filled`.

### Questionable (mud / hue shift)

Check: OKLCH relative to the 500 base (hue shift ≥ 12°, chroma loss in the mid range, dark yellow/green shifting toward olive). This is not a correction, only a `questionable` mark in `$extensions.com.goodlam`.

- `color.yellow.850` `#493c00`, `900` `#312800`, `925` `#251e00`, `950` `#181400`, `975` `#0c0a00` — dark yellow loses purity and shifts toward olive / brown
- `color.orange.950` `#190d02`, `color.orange.975` `#0d0601` — hue shift
- `color.violet.975` `#07000c` — hue shift
- `color.blue.50` `#edecff`, `75` `#e3e2ff`, `100` `#dad8ff`, `150` `#c8c5ff`, `200` `#b5b1ff` — hue shift in the light steps (a typical effect of a white overlay in sRGB)
- `color.blue.975` `#04030d` — hue shift

## High contrast (draft)

Generated, not from Figma. Goal: primary and inverse text ≥ 7:1, secondary and muted ≥ 4.5:1, the least-extreme step that still meets the threshold. The brand is not recolored and is not softened in the dark theme. Shadows are one step harder than in base.

| Theme | Canvas | primary | secondary / muted | inverse text |
| --- | --- | --- | --- | --- |
| light | `#ffffff` | neutral 600 (7.76:1) | neutral 500 (5.69:1) | 300 on black |
| dark | `#000000` | neutral 300 (8.36:1) | neutral 400 (5.87:1) | 600 on white |

Background index-2 / index-4 differ slightly from the canvas so layers stay distinct. Theme-file status is `draft`.

## What is not a final invention

- **Questionable palette steps** (yellow 850–975, orange 950–975, violet 975, blue 50–200 and 975) stay marked. Values were not changed. Evgeny will review them (t19u).
- **High contrast** stays a `draft` (t19u).
- **`brand.color.hover`** is not added (t18u).
- **Control paddings and radius** (`control.padding-inline` 12, `padding-block` 6, `control.border.radius` 6, `disabled-opacity` 0.5) were carried over from the previous placeholder and bound to the existing size scale; this is not a decision from a button mock.
- **Shadow hairlines** on the higher indexes were also raised by one step (as in t16u #9). The intake had a separate cautious suggestion not to raise hairline above opacity/13 — it was not applied and can be revisited.
- The `@goodlam/react` button is not wired to the variables yet.
- The **border-width** scale is generated from size and hairline, not from Figma, and can be revised after a later intake.

## Showcase

Fumadocs in `apps/docs`: Overview, Color, Size, Border width, Radius, Opacity, Shadow, Typography, Display modes. Theme, mode, and viewport switchers apply to the whole document. Data is read from the JSON and the generated files. The Display modes page lists the accepted breakpoint scale; Border width has its own page.

## Interaction state layers

Accepted in t31u (2026-12-03). See also [09 — Component rules standard](09-component-rules-standard.md#shared-state-layer-pattern) and rule `state-layer-overlay`.

Hover and pressed do not add colors to the palette. They reuse the existing opacity scale as layer opacity on a state-layer overlay (`state-layer.opacity.hover` = 0.13, `state-layer.opacity.pressed` = 0.18). The overlay color is a palette alias, not a mixed hex.

In the dark theme, the accent button default fill is one palette step lighter than the previous inversion: `color.neutral.0` instead of `color.neutral.25`. Hover and pressed are the same overlays on that lighter fill, so they also read half a tone lighter. Disabled and skeleton are unchanged (`color.neutral.800` fill, `color.neutral.600` disabled label).
