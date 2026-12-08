# 0.3. JSON source of truth

Schemas and the JSON source of truth live in the `@goodlam/spec` package (`packages/spec`), not in `@goodlam/tokens`. The source of truth includes five documents (tokens, components, rules, anti-slop, reasoning); the tokens package is a *consumer* of the tokens (CSS/TS generation and the runtime brand helper), not the owner of every schema.

Validation: JSON Schema draft 2020-12 and ajv 8. Card 0.3 also named Zod as an option; a single schema source (JSON Schema) was chosen so the files can be checked outside TypeScript. Zod was not generated from the schemas — later, if needed.

Check: `pnpm validate` (schemas and the generator check). Wired into local CI.

## Tokens: manifest and collections

Token values are aligned with the [DTCG Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) and the [Color Module](https://www.designtokens.org/tr/2025.10/color/) (recorded):

- a token is an object with `$value` (required) and optional `$type`, `$description`, `$extensions`, `$deprecated` (`true`, `false`, or a string with an explanation);
- names must not start with `$` and must not contain `{`, `}`, or `.`;
- color is `{ "colorSpace", "components", "alpha"?, "hex"? }`, not a “bare” hex string; `components` are only the color-space channels (three numbers for sRGB); transparency lives in `alpha`, not as a fourth component; `hex` is strictly six digits (`#ffffff`, not `#fff`);
- dimension is `{ "value", "unit" }`, and the unit may only be `px` or `rem`;
- `$type` uses the official DTCG 2025.10 types (atomic `color`, `dimension`, `fontFamily`, `fontWeight`, `duration`, `cubicBezier`, `number` and composite `typography`, `shadow`, `border`, `strokeStyle`, `transition`, `gradient`). Non-spec `strokeWidth` / `borderRadius` are not used: those are `dimension`;
- a composite `typography` contains only `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing`, `lineHeight` (no color or spacing);
- references are `{group.token}`.

The Goodlam envelope: `examples/tokens.json` is a **manifest**. It describes `meta`, the display axes (`axes`: theme, mode, viewport), links to the three collections, and the theme/mode combinations. The token trees themselves live in separate files:

- `examples/tokens/base.tokens.json`
- `examples/tokens/role.tokens.json`
- `examples/tokens/components.tokens.json`
- overlays: `examples/tokens/themes/dark-base.tokens.json`, `light-high-contrast.tokens.json`, `dark-high-contrast.tokens.json` (there is no separate file for light/base: those are the collection defaults).

The `theme` axis is `light` | `dark`. The `mode` axis is `base` | `high-contrast` and is intended to be extensible (inclusive modes, for example for types of colour blindness, can be added later). The old CSS names `standard` / `high` are kept as synonyms (`data-contrast`). The Format Module has no first-class layers; themes in the standard are described by the [Resolver Module 2025.10](https://www.designtokens.org/tr/2025.10/resolver/). A separate `resolver.json` is not used in v0. Modes are **not** placed inside `$value`.

### Layers and names

- **base** — primitives (palette, size, radius, border-width, breakpoints, font family and weight, shadows). Theme-independent.
- **typography** — the type scale by role: `typography.size`, `typography.line-height`, `typography.gap`, `letter-spacing` (`tokens/typography.tokens.json`). Aliases base. Only display and heading roles adapt across desktop/tablet/mobile.
- **role** — semantics. This is where the swappable `brand.color.default` lives (`$extensions.com.goodlam.userEditable: true`), aliased by default to `color.aqua.500` (Aqua `#00a3b2`, t54u). Brand hover was not defined in this Figma intake, so there is no `brand.color.hover` token. Names are long and specific, in the Pajamas style: `fg.color.default`, `bg.color.subtle`. They are easier to search for in code.
- **component** — Button bindings, also with long names: `button.accent.background.color.hover`. Component tokens **alias base or role** (decision change 2026-12-03, t27u/t28u; they used to alias role only). The validator checks that component tokens are aliases, never raw values. Role tokens are scenario tokens (backgrounds, foregrounds, brand) and alias base. Scenarios and screens use components or role tokens only, never base directly (rule `scenarios-must-not-use-base`, checked by the MCP `check_violations` tool with `scope: scenario`).

In Figma these are four Variables collections (`base` / `typography` / `role` / `components`). The Component collection is hidden from library publishing (`hiddenFromPublishing`) so designers in projects do not see extra component variables. The mapping is recorded in the manifest (`collections.*.figma`).

### Typography

- The default family is Inter variable from Google Fonts (`font.family.sans`), per the t16u decision. In Figma CORE it was Rooftop; the JSON uses Inter.
- Five weights: `font.weight.light|regular|medium|semibold|bold` (300–700).
- 12 roles with adaptive `typography.size.*` and `typography.line-height.*` (desktop / tablet / mobile from the `.typography` variables). Adaptivity lives in `$extensions.com.goodlam.viewport`. The typography mapping is accepted: mobile < 768, tablet 768–1023, desktop ≥ 1024. The underlying breakpoint scale is the Tailwind set (sm 640, md 768, lg 1024, xl 1280, 2xl 1536).
- Tracking is the `letter-spacing.*` tokens of type `number`: a percent of the font size (as in Figma). In CSS this is `em` (`-2.3` → `-0.023em`).
- Composite styles `typography.style.{role}.{weight}` — official DTCG `typography` (12 roles × 5 weights).
- `rules.json` holds the accepted pairing rules (display/heading + `body-primary` medium), adaptive gaps from board 19:87, and the scale formulas. Details are in [07](07-token-scales-and-modes.md).

### Themes and brand

Themes: `light` and `dark`. Display modes: **base** and **high-contrast** (a draft, generated from contrast rules). Collection values correspond to light / base (Figma day); the other combinations supply overrides. Neutral comes from Figma variables; discrepancies with the board are listed in [07](07-token-scales-and-modes.md) and in `figma-intake-notes.md`.

`fg.color.on-brand` in JSON is only a fallback until the runtime calculation (black, because on Aqua `#00a3b2` it contrasts better than white: 6.9:1 against 3.0:1). On-brand text color is computed by `applyBrand` (see [05](05-codegen.md)).

RTL: recorded in 0.1. The strategy in `meta.rtl` is CSS logical properties. Spacing tokens are named `padding-inline` / `padding-block`.

Base holds the Aqua scale (brand source) and the Green scale, both taken from the Figma palette (t54u: green 500 is now `#00cc3d`). The brand is set in role.

### Sync with Figma

Sync between Figma and JSON goes both ways, but **JSON is primary**: on a conflict, JSON wins. Changes from Figma enter the JSON only after review. The rule is recorded in `meta.sync.figma`. Process details are in [06](06-figma-to-json-guide.md).

## components.json

Only the existing Button is described: anatomy (`root` is the RAC `Button`; there are no separate icon slots), variants `primary` / `secondary` / `ghost` (as in the code), RAC states (`hovered`, `pressed`, `focused`, `focus-visible`, `disabled`, `pending`), token bindings (including hover), a11y, and the `react-aria-components/Button` primitive.

There is **no size** axis in the file: button sizes will be defined in Figma and then appear in the JSON. Invented sm/md/lg values were removed.

## rules / anti-slop / reasoning

`rules.json` holds accepted rules for scales, pairings, gaps, modes, and contrast from the Figma intake and t16u. `anti-slop.json` is the token-level catalog from 0.7: accepted rules are derived from standing product decisions; unconfirmed ones are marked `proposal`. `reasoning.json` is still a draft with example/proposal entries. Rules from the separate Antislop product were not copied over. Design principles and agent behaviour are in the root [DESIGN.md](../DESIGN.md) and [AGENTS.md](../AGENTS.md).

## Checks beyond JSON Schema

The script `packages/spec/scripts/validate.mjs` additionally:

- assembles the manifest, collections, and theme files into one document;
- resolves alias references across layers and for each theme (an error if the target is missing or there is a cycle);
- requires `brand.color.default` with `userEditable: true`;
- forbids component tokens from aliasing base;
- checks that example/proposal entries in rules, anti-slop, and reasoning are explicitly labelled EXAMPLE / PROPOSAL / PLACEHOLDER.

Contrast-pair tests (text on background, text on brand, primary button) run for every theme × mode combination in `@goodlam/tokens` (`tests/contrast-pairs.test.ts`).

## Deferred (does not block 0.3)

- Schema `$id` values use `https://goodlam-ds.vercel.app/schemas/<name>.schema.json` (t18u). Deploy of that host still waits for an explicit yes.
- Zod from JSON Schema — only if it is needed later.
- A full DTCG `*.resolver.json` — if compatibility with external resolvers is needed; in v0 the manifest and theme files are enough.
