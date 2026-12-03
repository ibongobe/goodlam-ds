# 0.4. Standard for generating CSS and TypeScript from JSON

This document records how the JSON source of truth becomes CSS variables and TypeScript types, and how brand-related colors are computed at runtime. Components are **not** wired to these variables yet: first the standard and the Figma work, then component assembly from the mocks.

In `@goodlam/tokens` the generator reads the `tokens.json` manifest, the collections, and the theme files from `@goodlam/spec` (tokens from the Figma intake and the t16u decisions) and writes CSS/TS. Alongside it is the JS brand helper `applyBrand`.

## CSS variable names

The prefix is `--gd-` (recorded; it used to be `--gl-`). A dot in the token path becomes a hyphen.

| Token in JSON | CSS variable |
| --- | --- |
| `color.neutral.900` | `--gd-color-neutral-900` |
| `brand.color.default` | `--gd-brand-color-default` |
| `text.color.default` | `--gd-text-color-default` |
| `text.color.on-brand` | `--gd-text-color-on-brand` |
| `button.accent.background.color.hover` | `--gd-button-primary-background-color-hover` |
| `button.padding-inline` | `--gd-button-padding-inline` |

A `{color.neutral.900}` reference in JSON becomes `var(--gd-color-neutral-900)`.

Separately (a runtime convention, not a token path):

- `--gd-brand` — the original brand color set by the user (or the default from the tokens);
- `--gd-brand-used` — the color that actually goes into the fill (in the light theme it matches `--gd-brand`; in the dark theme it may be softened, see below);
- `--gd-on-brand` — the text color on that fill (computed automatically: black or white).

`brand.color.default` aliases `var(--gd-brand-used)`. `text.color.on-brand` aliases `var(--gd-on-brand)`.

## Layers

- **base** (primitives: palette, spacing, radius, atomic typography) is written to `:root` and is **theme-independent**.
- **role** (meaning: background, text, border, focus, brand, semantic typography and radius aliases) and **component** (button bindings) are set for the light standard theme on `:root`, and in other themes only the differences are set.

This matches the layers in the manifest and the collection files. Component tokens alias base or role; scenarios use components or role only (decision 2026-12-03).

## Theme and display mode

The theme is switched with the `data-theme="light"` or `data-theme="dark"` attribute on the page (for example, on `<html>`). For compatibility with the Fumadocs/Tailwind dark theme, the `html.dark` class is also honoured if `data-theme` is not set to `light`.

Display mode is a separate axis:

- explicit: `data-mode="base"` or `data-mode="high-contrast"`;
- compatibility: `data-contrast="standard"` = base, `data-contrast="high"` = high-contrast;
- system setting: `@media (prefers-contrast: more)` enables high-contrast **if** the page itself has not set `data-mode` or `data-contrast`.

The architecture allows mode values (for example, modes for colour blindness) to be added later without changing the theme axis.

Typography and pairing gaps adapt via `data-viewport` or the accepted typography mapping: tablet `max-width: 1023px`, mobile `max-width: 767px` (md 768 / lg 1024). The full breakpoint scale (sm 640, md 768, lg 1024, xl 1280, 2xl 1536) is emitted as `--gd-breakpoint-*` and as Tailwind `@theme` `--breakpoint-*` keys. Typography does not change at sm, xl, or 2xl.

Composite `typography` tokens are written as a `font` value (weight size / line-height family) plus `--gd-text-style-…-letter-spacing`. Shadows are written as `box-shadow`. `letter-spacing.*` in CSS is `em`. Smooth corners: `--gd-radius-corner-shape` is `round` and becomes `squircle` only inside `@supports (corner-shape: squircle)`.

On our browser floor (Chrome 111+, Safari 16.4+, Firefox 128+) `color-mix()`, `oklch`, and `prefers-contrast` are supported. The following are not in the floor and are therefore **not used**:

- `contrast-color()` — missing across the entire floor;
- CSS relative color (`oklch(from var(--gd-brand) …)`) — from Chrome 119, so not from 111.

Therefore on-brand text and brand softening in the dark theme are computed **in JavaScript** (the `resolveBrand` / `applyBrand` helper in `@goodlam/tokens`). Until JS has run, the CSS keeps the fallback values from the JSON.

## Brand at runtime

How to change the brand in a product: call `applyBrand` (or set the variables by hand from the result of `resolveBrand`). The generator **does not overwrite** `--gd-brand` in the dark and high-contrast themes: the user’s original choice is preserved. Only `--gd-brand-used` may change.

### Hover

There is no `brand.color.hover` token in this Figma intake. We do not invent a hover formula. When a value appears in Figma, it can be added to role / themes separately. If the user replaces `--gd-brand` at runtime, a separate hover does not automatically follow it.

### Text on brand (recorded)

The text color on the brand fill is computed automatically: **black `#000000` or white `#ffffff`**, whichever is more contrasty.

The chosen algorithm is the **WCAG 2 contrast ratio** (the same as in WCAG 2.1/2.2, success criterion 1.4.3 / 1.4.6):

1. Take the relative luminance of the fill (`--gd-brand-used`) and compare it with black and with white.
2. Formula: `(L1 + 0.05) / (L2 + 0.05)`, where L is WCAG 2 sRGB relative luminance, L1 ≥ L2.
3. The larger ratio wins. On a tie (fill luminance ≈ 0.179) we take **black**.

This must be computed at **runtime**, because the user may change the brand. The result is written to `--gd-on-brand`.

APCA (future WCAG 3) is **not used** in v0: it is not the current normative criterion, and on most colors the black/white choice matches WCAG 2. We can come back to it later if a finer model is needed. This is marked as a possible later refinement, not as a v0 decision.

Fallback CSS without JS: the static value from the JSON (for the current green `#00fb64` — black). A CSS lightness threshold in `oklch` for a live `--gd-brand` is not available on our browser floor (relative color is required).

### A too-contrasty brand in the dark theme (direction recorded, figures are a proposal)

If the user’s brand in the **dark theme** and **standard** mode glows too strongly against the canvas, it must automatically be made less contrasty. The original `--gd-brand` is left alone; the softened color goes into `--gd-brand-used`. Text is then computed from the softened fill.

The rule, with figures marked as a **proposal**:

- Background: `background.color.default` of the current dark theme (in base night this is `#0c0c0d`).
- Metric: the same WCAG 2 contrast ratio.
- Ceiling: **10:1**. If the brand-to-canvas ratio is above 10:1, lightness is reduced in **oklch** (hue and chroma stay the same, channels are clipped in sRGB) until the ratio equals the ceiling.
- Why 10:1 and not 7:1: 7:1 is the AAA *minimum* for normal text, not a ceiling for an accent fill. 10:1 cuts off “almost white on almost black” (~21:1) but still leaves a strong enough accent. The exact number can be shifted after live palettes in Figma.
- In **high-contrast** mode, softening is **not applied**: maximum contrast is exactly what is wanted there.
- There is no softening in the light theme.

Until `applyBrand` has been called, `--gd-brand-used` is simply equal to `--gd-brand` (no softening — a limitation without JS).

## Tailwind v4

The file `generated/theme.css` imports `tokens.css` and declares `@theme inline`, so Tailwind utilities point at the same CSS variables (theme and brand change on the fly). `--color-gd-brand` points at `--gd-brand-used`. Breakpoints use the standard Tailwind names (`--breakpoint-sm` … `--breakpoint-2xl`) with static pixel values, not `var()`, because CSS media queries cannot use custom properties. The values match the `breakpoint.*` tokens. Token CSS variables `--gd-breakpoint-*` still exist for JS and non-media use. Border widths are `--border-width-gd-0` … `--border-width-gd-8`.

Examples:

| CSS variable | `@theme` key | Utility example |
| --- | --- | --- |
| `--gd-brand-used` | `--color-gd-brand` | `bg-gd-brand`, `text-gd-brand` |
| `--gd-on-brand` | `--color-gd-on-brand` | `text-gd-on-brand` |
| `--gd-text-color-default` | `--color-gd-text-color-default` | `text-gd-text-color-default` |
| `--gd-size-12` | `--spacing-gd-12` | `p-gd-12` |
| `--gd-radius-16` | `--radius-gd-16` | `rounded-gd-16` |
| `--gd-typography-size-body-primary` | `--text-gd-body-primary` | `text-gd-body-primary` |
| `--gd-shadow-drop-1` | `--shadow-gd-drop-1` | `shadow-gd-drop-1` |
| `--gd-font-family-sans` | `--font-gd-sans` | `font-gd-sans` |

## TypeScript

The generator writes:

- `TokenName` — a union of token names (`"color.neutral.900" | "brand.color.default" | …`);
- `CssVarName` — a union of variable names;
- `cssVars` and `tokens` — typed maps (name → variable / CSS value for the default theme);
- from `components.json`: `ButtonVariant` (`"primary" | "secondary" | "ghost"`) and Button states. There is no size axis in the types: sizes will be defined in Figma.

Import of the generated files: `@goodlam/tokens/tokens` and `@goodlam/tokens/components`. Styles: `@goodlam/tokens/theme` or `@goodlam/tokens/css`. Brand helper: `@goodlam/tokens` (`resolveBrand`, `applyBrand`).

## Contrast pairs

In `packages/tokens/tests/contrast-pairs.test.ts`, every theme × mode combination (`light`/`dark` × `base`/`high-contrast`) checks the contrast of `text.color.default` on `background.color.default` / `background.color.subtle`, `text.color.on-brand` on `brand.color.default`, and the matching accent-button pairs (threshold 4.5:1, WCAG 2 AA). High contrast additionally targets 7:1 for primary text; that is a draft.

## Files and drift checks

Generated files live in `packages/tokens/generated/` and are **committed**: this makes the diff visible and means the generator does not have to be run just to open the repository.

If the manifest, collections, `components.json`, or the generator itself changes, run `pnpm --filter @goodlam/tokens generate`. In CI, `pnpm --filter @goodlam/tokens check` (part of `pnpm validate`) compares the git files with a fresh generation and fails on drift.

```bash
pnpm --filter @goodlam/tokens generate
pnpm --filter @goodlam/tokens check
```

## What is deliberately not done in 0.4

The `@goodlam/react` Button (t34u) is wired to the generated `--gd-button-*` variables: `buttonVars()` maps type and size onto local `--b-*` custom properties, and Tailwind classes read only those.
