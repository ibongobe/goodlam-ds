---
name: goodlam-ds
description: Use when working with the Goodlam DS design system — tokens, components, rules, anti-slop, or generated CSS/TypeScript. Stops and asks when the source of truth has no data. Do not invent tokens, copy, or component states.
---

# Goodlam DS

You are working with Goodlam DS, a React design system whose JSON is the single source of truth. Read this skill before choosing tokens or writing components. Documentation, code, and design are in English.

## Source of truth

Prefer these files (paths are from the monorepo root):

- `packages/spec/examples/tokens.json` and `packages/spec/examples/tokens/*.tokens.json`
- `packages/spec/examples/components.json`
- `packages/spec/examples/rules.json`
- `packages/spec/examples/anti-slop.json`
- `packages/spec/examples/reasoning.json`
- `packages/spec/rules/<id>.rules.md` — **source of truth for placement rules** (when to use, allowed, forbidden, recommendations, anti-patterns), for example `packages/spec/rules/button.rules.md` (live: `/rules/button.rules.md`) and `packages/spec/rules/text-field.rules.md` (live: `/rules/text-field.rules.md`)
- `packages/spec/examples/component-rules/<id>.rules.json` — machine mirror of the rules MD
- [DESIGN.md](../../DESIGN.md)
- [AGENTS.md](../../AGENTS.md)

CSS and TypeScript in `packages/tokens/generated` are outputs. After a JSON change, run `pnpm --filter @goodlam/tokens generate`. Do not edit generated files by hand.

If the host has the Goodlam MCP server (`@goodlam/mcp`, stdio command `node packages/mcp/dist/cli.js`), use its tools instead of guessing: `get_tokens`, `get_roles`, `get_rules`, `get_anti_slop`, `get_reasoning`, `get_component_rules`, `list_components`, `check_violations`, `stop_on_missing_data`. `get_component_rules` returns a component's rules MD, its JSON mirror, and its API contract.

## Stop on missing data

If a token, component contract, rule, or other fact is not in those files (or the MCP result has `"stop": true`), stop and ask. Do not invent a color, font, spacing, copy, state, or API.

This includes names that look obvious, such as `brand.color.hover` — that token was explicitly not added.

## Must

- In scenarios and screens use components or role tokens, never base primitives such as `color.green.500` directly. Component tokens may alias base, role, or typography; role aliases base or typography.
- Use long, specific names and the `--gd-` CSS prefix (or the generated TypeScript map).
- Treat `accepted` rules as binding. **STRICT rules are binding errors even when their status is `proposal`** (t46u). RECOMMENDATION rules with status `proposal` are advice until confirmed. Treat `draft`, `questionable`, `generated`, and `placeholder-mapped` values as not final.
- Ask before adding a token, scale step, theme, or component variant.
- After a user-facing change to a publishable package, add a changeset (`pnpm changeset`) and commit the file in `.changeset/`. The release workflow on `master` opens a Version Packages PR; packages are published when that PR is merged (t50u).

## Must not

- Do not “fix” Figma values, questionable palette steps, or the high-contrast draft.
- Do not hard-code hex, px, or font families in component styles when a token exists — or in order to avoid creating a token you were not asked to add.
- Do not copy rules from the separate Antislop product.
- Do not push, publish, or deploy without an explicit yes.

## Icons

- The icon set is **Tabler Icons**, package `@tabler/icons-react` (Evgeny, t46u). It is recorded in `components.json` (top-level `icons`).
- Icon slots (for example Button `iconBefore` / `iconAfter`) accept any React node. Pass Tabler icons, for example `<IconPlus />`.
- `@tabler/icons-react` is an optional peer dependency of `@goodlam/react`: it is not bundled, and consumers install it only when they use icons.

## Role groups (t54u)

- `bg.color.*` — backgrounds of layouts and surfaces when building screens and flows (`bg.color.default`, `index-0`…`index-4`, `subtle`, `inverse`, `transparent`).
- `fg.color.*` — text and icons (`fg.color.default`, `secondary`, `muted`, `inverse`, `on-brand`, `brand`). `fg.color.brand` is Aqua 600 (`{color.aqua.600}`, t58u). A `bg` brand color may be added later if needed; it does not exist yet.
- `brand.color.default` — the user-editable brand, by default Aqua (`{color.aqua.500}`, `#00a3b2`).
- `fixed.color.dark` / `fixed.color.light` — colors that do not change with the theme or mode (`{color.neutral.1000}` / `{color.neutral.0}`).
- `control.*`, `state-layer.*` — shared control metrics and state-layer opacities.
- Brand (primary) buttons: the label, icons and spinner use `fixed.color.light` (fixed white) in every theme and in the shown states (Evgeny, t57u). This replaces the automatic black/white on-brand choice for brand buttons. Trade-off accepted by Evgeny: white on Aqua 500 is 3.05:1, below AA 4.5:1 for normal text. Disabled and skeleton keep the shared disabled colors.
- Font family, weight and size aliases (`typography.font.*`) and the composite text styles (`typography.style.<role>.<weight>`) live in the **typography** layer, not in role.

Renamed in t54u: `background.color.*` → `bg.color.*`, `text.color.*` → `fg.color.*`, `text.font.*` → `typography.font.*`, `text.style.*` → `typography.style.*` (CSS `--gd-background-color-*` → `--gd-bg-color-*`, and so on).

## How to pick a token

1. Prefer a **component** token if the component already has one.
2. Otherwise use a **role** token (for example `fg.color.default`, `brand.color.default`).
3. In scenarios and screens, do not reach into **base**. A component token may alias base, role, or typography.
4. If the name you want does not exist, stop and ask.
