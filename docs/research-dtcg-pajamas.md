# Research: DTCG 2025.10 and GitLab Pajamas

Date: 1 December 2026, Europe/Berlin. Read and analysis only; code, Notion, and commits were not touched.

Sources are recorded as of this date. The current stable DTCG specification is Technical Reports 2025.10 (Final Community Group Report, 28 October 2025). No newer TR version has been published on designtokens.org.

---

## A. DTCG 2025.10

Official module index: <https://www.designtokens.org/tr/2025.10/>

The set includes only three modules:

- Format: <https://www.designtokens.org/tr/2025.10/format/>
- Color: <https://www.designtokens.org/tr/2025.10/color/>
- Resolver: <https://www.designtokens.org/tr/2025.10/resolver/>

This is a Final Community Group Report, “considered stable”, but not a W3C standard. Typography, shadows, borders, and other composite types are described in Format; there is no separate typography module.

### File and token

- A file is ordinary JSON (RFC 8259). Recommended extensions: `.tokens` or `.tokens.json`. Preferred MIME: `application/design-tokens+json` (`application/json` is also allowed).
- A token is an object with a required `$value`. The token name is the parent’s key.
- Token and group names must not start with `$` and must not contain `{`, `}`, or `.`. Names are case-sensitive; differing only by case is discouraged.
- Optional token properties: `$type`, `$description`, `$extensions`, `$deprecated`.
- `$type` does not have to be written on every token: the type is taken from the alias, otherwise from the nearest parent group. If the type cannot be determined, the token is invalid. Tools must not guess the type from the contents of the value.

### Types

Atomic (Format + Color):

| `$type` | Value |
| --- | --- |
| `color` | object `{ colorSpace, components, alpha?, hex? }` — see the Color Module |
| `dimension` | `{ "value": number, "unit": "px" \| "rem" }`. There are no other units. `unit` is required even when `value: 0` |
| `fontFamily` | a string or an array of strings (from more preferred to fallback) |
| `fontWeight` | a number 1–1000 or predefined strings (`thin`, `regular`, `bold`, …) |
| `duration` | `{ "value": number, "unit": "ms" \| "s" }` |
| `cubicBezier` | an array of four numbers |
| `number` | a number (for example a line-height multiplier) |

Composite types — an object or an array with a fixed structure; sub-values may be literals or `{alias}`:

| `$type` | Structure |
| --- | --- |
| `typography` | `fontFamily`, `fontSize` (dimension), `fontWeight`, `letterSpacing` (dimension), `lineHeight` (number, SHOULD as a fontSize multiplier). The spec has no other fields. An open question remains in the module text (issue 102) on whether lineHeight is a number, a dimension, or a separate type |
| `shadow` | one object or an array of objects: `color`, `offsetX`, `offsetY`, `blur`, `spread`, optionally `inset` |
| `border` | `color`, `width`, `style` |
| `strokeStyle` | a stroke style (for border.style) |
| `transition` | `duration`, `delay`, `timingFunction` |
| `gradient` | an array of stops `{ color, position }` (position 0–1) |

### Color (Color Module)

- `colorSpace` (required) and `components` (required). A components element is a number or the keyword `none`.
- `alpha` is optional, 0–1; if omitted it is treated as 1.
- `hex` is an optional fallback: strictly a 6-digit CSS hex (`#ff00ff`), so it does not conflict with `alpha`. Three-digit `#fff` does not match the spec.
- Supported spaces include srgb, srgb-linear, hsl, hwb, lab, lch, oklab, oklch, display-p3, a98-rgb, prophoto-rgb, rec2020, xyz-d65, xyz-d50.
- In a non-normative part of the Color Module a three-layer naming model is recommended: Base (palette), Alias (semantics such as `color.background.error`), Component (component bindings). Abbreviations such as `bg` are not recommended.

### Aliases, `$ref`, groups, `$extends`

- The primary alias syntax is `{group.token}` — a reference to another token’s `$value`, not to a group. Chains are allowed; cycles are forbidden.
- Tools MUST support JSON Pointer (RFC 6901) through the `$ref` property, for example `{ "$ref": "#/colors/blue/$value" }` or `{ "$ref": "#/base" }`. Curly braces are recommended for references to a whole token; `$ref` is for pointed access and document references.
- A group is an object without `$value`. Group properties: `$description`, `$type` (inherited by children), `$extends`, `$deprecated`, `$extensions`.
- The reserved name `$root` gives a group’s “root” token (`{color.accent.$root}`). A reference to the group itself (`{color.accent}`) is invalid.
- `$extends` is syntactic sugar over JSON Schema `$ref`: a deep merge; local tokens fully replace inherited ones with the same path. `$extends` must not reference a token, only a group. Cycles are forbidden.

### `$extensions` and `$deprecated`

- `$extensions` is an object of vendor metadata. Keys are recommended in reverse-domain form (`com.goodlam`, `com.figma`). Tools MUST preserve extensions they do not understand. Data without which `$value` cannot be understood should not be placed here.
- `$deprecated`: `true`, an explanation string, or `false` (to override a group deprecation).

### Themes and modes: Resolver Module

There is no theme in Format. For light/dark, high contrast, size, reduced motion, and so on, a separate `.resolver.json` document is intended:

- Required fields: `version` (currently strictly `"2025.10"`) and `resolutionOrder`.
- `sets` — unconditionally included sources (files via `{ "$ref": "base/color.json" }` or inline tokens). Several sources are merged in order; the last one wins.
- `modifiers` — conditional sets with a `contexts` map (for example `theme.light`, `theme.dark`, `theme.lightHighContrast`, `theme.darkHighContrast` — this example is in the spec itself) and an optional `default`.
- Resolver input: `{ "theme": "darkHighContrast" }`. The number of permutations is the product of the number of contexts of all modifiers.
- Order of work: validate the input → assemble by `resolutionOrder` (later overrides earlier) → then resolve aliases.
- `$ref` in the resolver is a JSON Pointer / URI to a file or fragment. Cycles are forbidden. A modifier may reference a set, but not another modifier.

### What of this Goodlam already has

Aligned (see `docs/04-json-source-of-truth.md` and `packages/spec/examples/tokens.json`):

- `$value` / `$type` / `$description` / `$extensions`
- color as `{ colorSpace, components, hex?, alpha? }` in srgb
- dimension as `{ value, unit }`
- `{group.token}` aliases
- base / role / component layers inside a single `tokens.json` envelope
- light/dark × standard/high themes in the `themes` block (not through resolver.json — a conscious v0 decision)

Divergences from the spec are in section C.

---

## B. GitLab Pajamas

“Pajamas” in the request is GitLab Pajamas, not GitHub Primer.

### Where the source lives

The `gitlab-org/gitlab-ui` repository is archived; development moved to the Pajamas monorepo:

- <https://gitlab.com/gitlab-org/gitlab-services/design.gitlab.com>
- the `@gitlab/ui` package (version in the tree at the time of the research: 143.1.0) — `packages/gitlab-ui`
- tokens: `packages/gitlab-ui/src/tokens/`
- build: `packages/gitlab-ui/mise-tasks/tokens.mjs` + `mise-tasks/lib/build_tokens_*.js`, command `yarn build-tokens` (`mise run //packages/gitlab-ui:tokens`)
- Style Dictionary `^5.8.0`

Monorepo commit inspected: `f3bd1405674ce23537ac5fc8562b8f26bf70a25f`, 30 November 2026, 19:17 UTC−6 (1 December 2026, 02:17 Europe/Berlin).

Documentation (updated 2–3 November 2026):

- Overview: <https://design.gitlab.com/product-foundations/design-tokens>
- Authoring: <https://design.gitlab.com/product-foundations/design-tokens-authoring>
- Usage: <https://design.gitlab.com/product-foundations/design-tokens-using>
- Color: <https://design.gitlab.com/product-foundations/color/>
- Sync into Figma (internal guide): `packages/gitlab-ui/doc/contributing/design_tokens.md`

### File format

Tokens are written in DTCG-like `*.tokens.json` files (not JSON5). On 1 December 2026 the sources had 63 files and 1120 tokens.

Actual `$type` values in the sources: `color` (964), `dimension` (91), `typography` (29), `number` (19), `fontWeight` (8), `string` (4), `shadow` (3), `fontFamily` (2). There are no `duration`, `cubicBezier`, `border`, `transition`, `gradient`, or `strokeStyle` types in the sources.

Colors are generally in the Color Module format (`colorSpace: "srgb"`, `components` 0–1, `hex`, `alpha`). Two constant colors use the three-digit hex `#fff` — this diverges from the spec (six digits are required).

Aliases use curly braces: `"{color.neutral.800}"`, `"{text.color.heading}"`.

`$deprecated: true` is used widely (163 tokens); the description often names a replacement. Deprecated tokens are not synced into Figma.

`$extensions.com.figma.scopes` is an array of scopes from the Figma Plugin API (`TEXT_FILL`, `SHAPE_FILL`, `FRAME_FILL`, `STROKE_COLOR`, `CORNER_RADIUS`, `FONT_FAMILY`, `FONT_SIZE`, …). It limits where a variable can be applied in Figma.

### Layers: constant / semantic / contextual

The documentation says explicitly: categories organize tokens, but they are not part of the name.

- **constant** — primitives (palettes `color.neutral.*`, `color.blue.*`, brand, data-viz, spacing-scale, fonts, radius, z-index, shadow constants). Not intended for direct use in UI. Values do not change with the theme.
- **semantic** — global decisions: `text.color.default`, `background.color.subtle`, `border`, `icon`, `status`, `feedback`, `action`, `control`, `focus-ring`, `highlight`, heading typography. These are what produce the light/dark theme.
- **contextual** — component or pattern bindings: `button.default.primary.foreground.color.default`, `alert.warning.title.color`, `avatar.fallback.background.purple`. They may alias both semantic and constant.

This is close to our base / role / component triple and to the non-normative Color Module recommendation (Base / Alias / Component).

### Themes: only default (light) and dark

There is **no** high contrast, colorblind, or dimmed mode in Pajamas. The usage guide says explicitly: manual `dark:` overrides do not scale; “if we add high contrast, we will also need a `high-contrast:` modifier”.

Modes are not set by the Resolver Module or by separate theme files, but by an extension inside `$value`:

```json
"$value": {
  "default": "{color.neutral.800}",
  "dark": "{color.neutral.50}"
}
```

447 tokens have this pair. This is **not** the Color Module format (there `$value` is `{colorSpace, components, …}`). Style Dictionary preprocessors `gitlab/select-default-value` and `gitlab/select-dark-value` pick one branch and build two artifact sets.

Switching in the product is done with CSS classes, not `prefers-color-scheme` as the primary mechanism (`packages/gitlab-ui/src/tokens/color_mode.js`):

- light: `:root, .gl-light-scope`
- dark: `:root.gl-dark, .gl-dark-scope`

The `.gl-dark` selector inside component rules is marked as deprecated.

### Build (Style Dictionary)

`tokens.mjs` runs three configurations: default, dark, then Tailwind. Output is committed to `src/tokens/build/` (css, scss, js, json, tailwind, docs, figma). CI (`bin/check_tokens_build.sh`) rebuilds and fails if the git diff is not empty — the same principle as our `pnpm --filter @goodlam/tokens check`.

The prefix is `gl` everywhere: `--gl-text-color-default`, `$gl-text-color-default`, `GL_TEXT_COLOR_DEFAULT`.

Aliases in CSS are kept as `var(--gl-…)` (`outputReferences: true`).

Typography is expanded on CSS/JS output (`expand: include: ['typography']`) into separate properties.

A `{value, unit}` dimension is concatenated by a preprocessor into the string `16px` / `0.25rem`. A color object becomes `hex` or `rgba(...)`.

### Naming

Template (only the needed parts are included):

`[group].[component].[variant/category].[element].[position].[relationship].[property].[type].[scale].[state]`

Rules from the authoring guide: start with context; semantic and contextual must have an “object” (text, background, button); do not abbreviate (`background`, not `bg`).

Examples: `text.color.subtle`, `background.color.default`, `status.brand.background.color`, `button.default.primary.background.color.hover`.

In CSS, dots become hyphens: `button.default.primary.foreground.color.default` → `--gl-button-default-primary-foreground-color-default`.

### Typography, spacing, shadows

- The spacing scale is constant `spacing-scale.{0,px,1,2,…}` in `px` or `rem` (both units are official in DTCG).
- `font.family.regular` / `monospace` are `fontFamily` arrays. However, CSS expressions such as `var(--default-regular-font, 'GitLab Sans')` are inserted into the array — that is no longer a pure font name per the spec.
- Some font sizes are `$type: "string"` with a `clamp(...)` value. There is no official `string` type in DTCG. For Figma the `convert-clamp-string-to-dimension` preprocessor takes the upper clamp bound and makes `{value, unit}`.
- Composite `typography` (heading.display, heading.1, …) contains the official fields plus **non-spec** `color`, `marginTop`, `marginBottom`.
- Composite `shadow` is an array of layers, generally per Format; some offset/spread values are a bare number `0`, not `{value, unit}`.

### Figma

Sync direction: **code → Figma**, one-way, through the Figma REST API Variables (`yarn sync-tokens`, `bin/figma_sync_tokens.mjs`). It is run from the `main` branch into a separate Figma-file branch, then reviewed by the Design System team.

Two collections:

1. **Constants** — one mode, primitives.
2. **Mode** — modes `default` and `dark`; semantic and contextual tokens go here.

Deprecated tokens are not exported to Figma; an already existing variable must be moved by hand into a “deprecated” group after deprecation.

In the usage guide: variables with scopes are already GA; library components are bound to them; the mode is set on the page or a parent frame (Auto inherits). Palette constants do not switch in the dark mode — that is why mocks and code are recommended to use semantics for UI, not `purple-400`.

For the Figma format, Style Dictionary supports the types: color, dimension, fontWeight, fontFamily, duration, number, string. Composite typography does not go into Figma as a single type (it is either expanded or not exported as a variable).

### How components consume tokens

Preference order in the guide: 1) ready-made components, 2) Tailwind CSS utilities on custom properties, 3) `var(--gl-…)` itself.

Vue components (for example `src/components/base/button/button.scss`) write states like this:

```scss
background-color: var(--gl-button-default-primary-background-color-default);
color: var(--gl-button-default-primary-foreground-color-default);
border: $gl-border-size-1 solid var(--gl-button-default-primary-border-color-default);
```

Utilities such as `.gl-text-subtle`, `.gl-bg-default` also sit on semantic variables. Direct scale utilities (`.gl-text-green-900`, `.gl-bg-white`) are declared deprecated, because constants have no meaning for the dark theme.

Custom product exceptions are suggested to live in `:root` / `:root.gl-dark` in a separate file, rather than inflating the DS.

### Contrast

Automated contrast tests across all semantic token pairs (button text/background and so on) were not found in `@gitlab/ui`.

There are point checks:

- `src/utils/charts/palette_contrast.spec.js` — WCAG 2 contrast ratio ≥ 3:1 for the chart palette (criterion 1.4.11).
- `bin/generate_theme_ramps.mjs` / Leonardo Contrast Colors — generation of color ramps against fixed WCAG 2 targets.

There is no high-contrast theme; system `prefers-contrast` is not used in the token layer.

---

## C. Comparison with Goodlam DS and recommendations

References: `packages/spec/examples/tokens.json`, `packages/spec/schemas/tokens.schema.json`, `docs/04-json-source-of-truth.md`, `docs/05-codegen.md`, `docs/06-figma-to-json-guide.md`.

### Where we diverge from DTCG 2025.10

1. The `meta` + `layers` + `themes` envelope in a single `tokens.json` is neither a Format document nor a Resolver. The inner token trees are generally aligned. This is already recorded in 04 as a v0 decision.
2. The token schema has `additionalProperties: false` and no `$deprecated` — official `$deprecated` will be rejected by the schema.
3. The `$type` enum includes non-spec `strokeWidth` and `borderRadius`. Official `cubicBezier`, `border`, `transition`, `gradient`, and `strokeStyle` are missing. `typography` and `shadow` are in the enum, but `typedValue` has no composite forms for them — such values are not currently validated by structure.
4. `dimension.unit` in the schema is any string; in the spec only `px` and `rem`.
5. `color.components` allows 4 numbers; in the spec the components depend on the space (3 for srgb), and alpha lives in `alpha`. The keyword `none` is not allowed by the schema.
6. The validator understands only `{a.b}` aliases; JSON Pointer `$ref` is not described (curly-brace is enough for v0, but this differs from the MUST in Format).
7. `$extends` exists in the group schema; `$root` as a reserved token name does not.

### What is worth adopting from Pajamas

The constant/semantic/contextual layers already match our base/role/component in meaning. There is no need to repeat their names if we do not want to break the recorded envelope.

Useful:

- A ban on using primitives directly in components and utilities; UI only through role/component (in Pajamas — semantic/contextual).
- Naming as “object + property + role”: `text.color.default`, `background.color.subtle` — more unambiguous than the short `text.primary`, and closer to the Color Module recommendation not to abbreviate `background`.
- Button states as separate tokens (`…color.default|hover|focus|active`) in the contextual layer, not only in `components.json`.
- `$deprecated` and an explicit replacement in the description.
- A committed generate + a CI drift check (we already have this).
- `$extensions` with Figma scopes, when an export to Variables appears.
- Automated contrast tests of token pairs (text/background, accent/canvas) after real palettes arrive. Pajamas does this narrowly (charts); it is more useful for us to cover semantic pairs, plus the already accepted runtime calculation of on-brand text.
- Pajamas’ warning: do not solve the dark theme with manual `dark:` overrides of constants. Our `data-theme` + `data-contrast` attributes and the overrides in `themes.*` scale to high contrast, which they do not have yet. Keep this.

### What does not fit

- Writing modes as `$value.default` / `$value.dark` — neither DTCG Color nor Resolver; it breaks a “clean” import into tools that expect a color object. Our `themes` block is also an envelope, but a token’s `$value` stays standard. That is better than copying the Pajamas approach.
- Code-first sync into Figma. We have recorded the opposite: Figma first (guide 06), then JSON (decision t9u).
- The `string` type and `clamp()` in a size token — outside the spec.
- The `color` / `marginTop` / `marginBottom` fields inside a typography token — outside Format. Our guide 06 (atomic Variables + Text styles) is closer to the spec and to Figma import limits.
- Only light/dark without high contrast — standard/high are already recorded for us.
- Inserting `var(...)` inside `fontFamily`.
- The `--gl-` prefix coincides with GitLab Pajamas (a collision if someone includes both). For us it is already recorded in 05; change it only if Evgeny wants to.

### Recommended changes

**Definite (schema and spec alignment; can be done without waiting for Figma):**

1. Add `$deprecated` (`true` | `false` | string) to the token schema.
2. Align the `$type` enum with the official list: remove `strokeWidth` and `borderRadius` (these are `dimension`; store stroke width and radius as dimension), and if needed add `cubicBezier`, `border`, `strokeStyle`, `transition`, `gradient`. Describe composite `$value` for `typography` and `shadow`.
3. Restrict `dimension.unit` to `px` and `rem`.
4. Color: `components` by the number of channels of the space (3 for srgb), `alpha` separately; `hex` only 6 digits; optionally allow `none`.
5. In 04/05, record explicitly: modes are not placed inside `$value`; the `themes` envelope (or later `resolver.json`) stays outside. Do not adopt `$value.default/$value.dark`.
6. Authoring rule: in components and utilities do not alias `layers.base`, only role/component.

**Discuss with Evgeny (design and product):**

7. Semantic names: move to the Pajamas/Color Module pattern (`text.color.default`, `background.color.subtle`, `text.color.heading`) or keep the short placeholder names (`text.primary`, `background.canvas`) and approve a vocabulary when he assembles Figma.
8. One `tokens.json` vs a set of `*.tokens.json` by category plus (later) an official `resolver.json`. For v0 the envelope is more convenient and already recorded; splitting makes sense when there are many tokens and Figma import/export by collection is needed (in 06 we have exactly three collections: Base / Role / Component).
9. Composite typography as in Pajamas, or atomic tokens + Text styles, as in guide 06. The second option fits the official typography type and Figma import better (Figma Variables do not accept an array in font family; Variables export does not capture Text styles).
10. CSS prefix `--gl-`: keep it (already in 05) or change it so it does not collide with `@gitlab/ui`.
11. Keep high contrast (Pajamas does not have it, and they themselves write that `dark:` overrides are not ready for it).
12. Keep the Figma sync direction “mock first, then JSON”, as in 06 and t9u. The reverse code→Figma, as in Pajamas, is not needed now.

---

## D. Questions for Evgeny

1. Semantic naming: like Pajamas (`text.color.default`, `background.color.subtle`) or shorter, as in the current placeholder (`text.primary`, `background.canvas`)?
2. When tokens arrive from Figma: keep one `tokens.json`, or split into files by collection/layer?
3. Confirm the Figma → JSON direction (guide 06), not an export from code into Figma, as in Pajamas?
4. The `--gl-` prefix coincides with GitLab Pajamas. Keep it or rename?
5. Do we do typography in JSON as composite tokens (`$type: typography`) or as atomic variables plus Text styles in Figma, as currently in guide 06?

I suggest not revisiting high contrast and the fact that modes do not live inside a color `$value`: this is already recorded and fits the DTCG Resolver better than the Pajamas approach.

## t13u decisions (1 December 2026, Europe/Berlin)

Evgeny answered the open questions of this research; the decisions were applied to the schemas, examples, generator, and documents 04–06. In brief:

1. Role and component token names are long and specific, in the Pajamas style (`text.color.default`, `button.primary.background.color.hover`): they are easier to search for in code.
2. Tokens are split into the collections and files `base`, `role`, `components`. In Figma there are three Variables collections; the components collection is hidden from library publishing.
3. Figma ↔ JSON sync is bidirectional, but JSON is primary: on a conflict, JSON wins; edits from Figma enter the repository only after review.
4. The Goodlam CSS variable prefix is `--gd-` (not `--gl-`, so it does not coincide with Pajamas).
5. Typography: atomic size tokens in JSON, Text styles in Figma, font pairings and the distances between them in `rules.json`. Evgeny sets the concrete values; the examples have only placeholder / example.

Also accepted from the “definite” recommendations: `$deprecated` in the schema, alignment of `$type` and the color/dimension formats with the DTCG 2025.10 specification, the “components do not alias base” rule, and a draft of contrast-pair tests.

Historical remarks above about `--gl-` refer to GitLab Pajamas, not to the current Goodlam prefix.
