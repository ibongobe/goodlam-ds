# 09 — Component rules standard

Updated 3 December 2026 (Europe/Moscow) after t23u, t24u, t25u, t31u, and t34u.

**Status**

- Per-component sibling rules files: **accepted** (t24u).
- Shared layout and composition JSON: **structure only, pending review**. No rule content has been written.
- The component-rules schema is registered (t34u): `packages/spec/schemas/component-rules.schema.json`, checked by `validate.mjs`, read by MCP `check_violations` (group input) and rendered in Fumadocs (`/docs/button-rules`).
- The layout-rules draft schema stays unregistered until the layout document is agreed.

The goal is to keep agents and humans consistent, and to make anti-slop enforceable at the component level, without inventing variants, sizes, or visuals before the Figma workflow below is complete.

Stage 1 covers primitives, ordered from most primitive to most complex. Complex components and widgets belong in Pro.

## What stays where

Do not duplicate structural facts.

| Concern | Source of truth | Notes |
| --- | --- | --- |
| Anatomy, variants, states, token bindings, RAC primitive, a11y contract | `packages/spec/examples/components.json` (existing schema) | Axes come from the Figma workflow below. Do not pre-invent `sm` / `md` / `lg` or other axes. |
| System rules (layers, typography pairings, modes, contrast) | `packages/spec/examples/rules.json` | Component and layout files may cite rule ids; they do not copy the rule text. |
| System anti-slop | `packages/spec/examples/anti-slop.json` | Files cite accepted ids (for example `no-decoration-without-binding`, `no-generic-lorem-in-states`) and say how the rule applies. |
| Usage, when not to use, content rules, do / don’t, component-specific prohibitions, agent instructions | One file per component: `packages/spec/examples/component-rules/<id>.rules.json` | **Accepted** (t24u). Validated by the registered schema below (t34u). |
| Layout, composition, and other cross-component rules and prohibitions | One shared file, proposed path `packages/spec/examples/layout-rules.json` | **Structure only.** Draft schema below. No entries until rules are formed with Evgeny. |
| Generated docs page | Fumadocs output, not the source | Built from `components.json`, the component rules file, and relevant layout-rules entries. |
| React implementation | `@goodlam/react` | Follows the Figma workflow below. Tokens in the components layer alias base or role. Providers are an exception: see below. |

`components.json` is not replaced. A component rules file points at a `componentId` that must already exist (or be added in the same change) in `components.json`.

## Per-component rules file (accepted)

Schema (registered in t34u): [`packages/spec/schemas/component-rules.schema.json`](../packages/spec/schemas/component-rules.schema.json). Optional `groupRules` entries carry `class` (`strict` checked by MCP, or `recommendation`), `status`, `mcpCheck`, and live `do` / `dont` examples rendered in the showcase. Optional `variantUsage` / `sizeUsage` say when to use each axis value (validated against `components.json`).

**Which file is for what (t44u).**

- `packages/spec/rules/<id>.rules.md` — hand-maintained **source of truth for placement rules** for humans and agents: when to use, choosing a variant and size, allowed, forbidden (STRICT), recommendations, anti-patterns, agent instructions. Served as-is at `/rules/<id>.rules.md` on the docs site ("Download rules for agents").
- `packages/spec/examples/component-rules/<id>.rules.json` — **machine mirror** of the MD for MCP `check_violations` (STRICT ids) and the live Do / Don't examples in the showcase. `pnpm validate` fails when rule ids, classes, statuses, summaries, or usage texts differ from the MD.
- Tokens (`button.*`, including `button.group.gap.N`) and `components.json` describe **styles only** (types, sizes, colors, states). They hold no placement rules.

Each file is one component. Required sections:

- `meta` — `documentType: "component-rules"`, `status` (`proposal` until that file’s rules are accepted), `version`, `notes`. Example or proposal entries must be labelled as such, same as the other catalogs.
- `componentId` — kebab-case id matching `components.json`.
- `purpose` — short summary and `whenToUse`.
- `whenNotToUse` — cases plus, when known, a `useInstead` component id. If the alternative is not in the approved set, say so and stop; do not invent a substitute.
- `contentRules` — allowed and forbidden content (labels, titles, descriptions, icons, invented data).
- `do` / `dont` — short, testable bullets for authors and agents.
- `antiSlop` — references to ids in `anti-slop.json`, with `howItApplies` for this component.
- `prohibitions` — component-specific bans, each with `id`, `status`, `severity`, and `summary`. Ids should be prefixed with the component id (for example `button-no-…`) so they do not collide with the global catalog or with `layout-rules.json`.
- `agentInstructions` — `must`, `mustNot`, and `stopWhen` (incomplete Figma, missing tokens, missing copy, or an unconfirmed variant). `"stop": true` remains the standing product rule: do not invent.
- `docs` — intended Fumadocs path, for example `/docs/components/button`.

The generated docs page also includes, from `components.json`, anatomy, variants / sizes / states, token bindings (role or components layer only), and the RAC accessibility contract. Those blocks are not repeated in the rules file.

The first filled file is `packages/spec/examples/component-rules/button.rules.json` (t34u, status proposal): four group rules come from Evgeny, the rest are derived from UX heuristics and wait for review.

## Shared layout and composition JSON (structure only)

Evgeny also asked for one shared JSON for layouts, composition rules, prohibitions, and other cross-component rules (t24u). This is not a substitute for the per-component files, and it is not a second copy of `rules.json` (token scales, pairings, modes, contrast).

Draft schema (not registered in validation): [`packages/spec/schemas/drafts/layout-rules.schema.json`](../packages/spec/schemas/drafts/layout-rules.schema.json).

Proposed document shape, with no rule entries yet:

- `meta` — `documentType: "layout-rules"`, `status`, `version`, `notes`.
- `layouts` — rules about arrangement, spacing, and alignment between components or regions. Each entry has `id`, `status`, `summary`, optional `appliesTo` (component ids or region names), optional `notes`.
- `composition` — what may or may not be combined or nested. Each entry has `id`, `status`, `summary`, optional `components`, optional `allowed` / `forbidden` lists of component ids, optional `notes`.
- `prohibitions` — cross-component bans, with `id`, `status`, `severity`, `summary`, optional `appliesTo`, optional `notes`. Ids should be prefixed `layout-` so they do not collide with `anti-slop.json` or per-component prohibitions.
- `rules` — other shared rules that are not layouts, composition, or prohibitions, same field shape as `prohibitions`.

Arrays may be empty until Evgeny and the developer write the rules together. No example values are included, so composition policy is not invented here.

After this structure is accepted, validation should check that cited component ids exist, that cited `anti-slop.json` / `rules.json` ids exist, and that prohibition ids are unique across catalogs. MCP can expose the document (for example `get_layout_rules`) and treat a missing needed entry as missing data.

## Validation and MCP (after the layout structure is accepted)

Not implemented yet:

- Register the layout-rules draft schema in `@goodlam/spec` and require one rules file per accepted component (component-rules is registered since t34u).
- Check `componentId`, cited ids, unique prohibition ids, and that token bindings in `components.json` still alias base, role, or components.
- Expose the files through MCP (`get_component_rules`, `get_layout_rules`) and through `check_violations` / `stop_on_missing_data`.
- Generate Fumadocs pages from the JSON. Do not hand-edit generated pages.

## Figma and implementation workflow

Recorded (t24u), for components that have a visual Figma step:

1. Evgeny draws the visual look of the component.
2. The developer builds states and variants on Goodlam variables in Figma.
3. Evgeny and the developer form the rules together (the per-component file, and any new shared layout entries).
4. Then the component is coded (tokens in the components layer, React, tests, docs, MCP).

Do not invent visuals, states, or variants before those steps. Intake details still follow [06 — How to set Figma up so it matches the JSON](06-figma-to-json-guide.md): property names match the JSON; JSON stays primary on a conflict.

## Per-component pipeline checklist

Repeatable checklist for every component, derived from the Button cycle (t45u audit, t46u, t50u). Every Stage 1 component card follows these steps.

1. Evgeny draws the visual look in Figma.
2. Dev builds variants × sizes × states on Goodlam variables in Figma.
3. Figma intake into JSON tokens (component layer), marked by source and status; no raw values.
4. `components.json` contract: anatomy, variants, defaults, states, token bindings, RAC base, a11y (including accessible names for icon-only); status set to accepted when done.
5. Code defaults match JSON defaults (`pnpm validate` checks this).
6. React component on RAC + tokens, with unit and axe tests (and RTL), within the size budget.
7. Showcase: component page and rules page with live Do / Don't examples.
8. Agent rules MD (`packages/spec/rules/<id>.rules.md`, source of truth for placement) + JSON mirror (`component-rules/<id>.rules.json`) + parity check in `pnpm validate`.
9. MCP: component in `list_components`, rules reachable via `get_component_rules`, STRICT checks implemented.
10. Layout and composition relationships of the component added to `layout-rules.json`.
11. Scenario linter rules added for the component (code-aware check).
12. Reference scenario / pattern using the component.
13. Visual regression baseline (4 theme × mode combinations × 3 viewports).
14. Add a changeset (`pnpm changeset`) describing the user-facing change, and commit the file in `.changeset/`. The release workflow on master opens or updates the Version Packages PR; publishing happens when that PR is merged.
15. Agent entry points updated (AGENTS.md, skill, llms.txt, README); consumer install verified in a clean app; reasoning entry; Notion card to Done with materials.


**Providers** (`ThemeProvider`, `I18nProvider`) use a light checklist (t25u): API, usage rules, tests, and a Fumadocs page. There is no Figma intake and no component-layer tokens for them.

## Open

- Accept the `layout-rules.json` draft structure as written, or amend the sections?
- Whether Popover, Select, Menu, and Dialog stay in Stage 1 (kept for now) or move to Pro is listed on those cards and in the Stage 1 plan, not decided here.

## Shared state-layer pattern

Accepted in t31u (2026-12-03). Rule: `state-layer-overlay` in `rules.json`.

Hover and pressed are not new solid fills and must not use off-palette hex values. The default fill stays in place. A state-layer (an overlay or mask) sits on top of it:

- **Color** aliases a palette step, chosen so the overlay is visible on that variant’s default fill. On the accent button this is `color.neutral.0` (white) in light and `color.neutral.1000` (black) in dark.
- **Opacity** aliases a step on the existing base opacity scale (`1, 3, 5, 8, 13, 18, 25, 40, 50, 66, 77, 85, 95`). Hover and pressed use different steps; pressed is stronger. The shared role tokens are `state-layer.opacity.hover` (0.13) and `state-layer.opacity.pressed` (0.18). Component tokens alias them, for example `button.accent.state-layer.opacity.hover`.

The same overlay mechanism will be used for later variants such as secondary: a different overlay color, the same opacity steps. Do not invent a per-state solid color when an overlay on the default fill is enough.

In Figma the state-layer is a full-size rectangle inside the component, corner radius bound to the button radius, fill and opacity bound to the tokens, stacked under the label and icons. In code, implement the same stack (for example a pseudo-element); do not bake a flattened hover hex into a single background token.

### Button types (t32u, t33u)

The Figma Button set has a Type axis: Accent, Primary, Secondary, Outline, Danger, Ghost. Each type has six sizes and seven states. Every type reuses the state-layer pattern above with its own overlay color token (`button.<type>.state-layer.color`). Primary takes its fill from `brand.color.default` and its text from `text.color.on-brand`. Outline adds `button.outline.border.color.*` and `button.outline.border.width.default`. Disabled, skeleton, and focus-ring tokens of the other types alias the accent tokens.

