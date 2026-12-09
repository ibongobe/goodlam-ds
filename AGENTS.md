# Goodlam DS — agent guide

This file tells an agent how to work with Goodlam DS. Read it before changing tokens, components, docs, or generated code. The design principles are in [DESIGN.md](DESIGN.md). The JSON source of truth is described in [docs/04-json-source-of-truth.md](docs/04-json-source-of-truth.md).

Documentation, code, and design are written in **English**.

## Source of truth

Use only these documents, in `@goodlam/spec`:

- `examples/tokens.json` (manifest) and `examples/tokens/*.tokens.json` (base, role, components, themes)
- `examples/components.json`
- `examples/rules.json`
- `examples/anti-slop.json`
- `examples/reasoning.json`
- `examples/component-rules/<id>.rules.json` (machine mirror of the rules MD)
- `rules/<id>.rules.md` — **source of truth for placement rules** (when to use, allowed, forbidden, recommendations, anti-patterns) for humans and agents, for example `rules/button.rules.md` (served at `/rules/button.rules.md`) `rules/text-field.rules.md` (served at `/rules/text-field.rules.md`) `rules/form-layout.rules.md` (form layout, served at `/rules/form-layout.rules.md`) and `rules/layout.rules.md` (app layouts, served at `/rules/layout.rules.md`)

CSS and TypeScript in `@goodlam/tokens/generated` are outputs. After a JSON change, run `pnpm --filter @goodlam/tokens generate`. Do not edit generated files by hand.

When a host can call MCP, use `@goodlam/mcp` (stdio: `node packages/mcp/dist/cli.js`). Tools: `get_tokens`, `get_roles`, `get_rules`, `get_anti_slop`, `get_reasoning`, `get_component_rules`, `list_components`, `check_violations`, `stop_on_missing_data`. `get_component_rules` returns a component's rules MD, its JSON mirror, and its API contract from `components.json`. A result with `"stop": true` means stop and ask. The Agent Skill at `skills/goodlam-ds/SKILL.md` reads the same JSON or those tools. Details are in [docs/08-mcp-and-skill.md](docs/08-mcp-and-skill.md).

## Stop on missing data

If a token, component contract, rule, or other fact is not in the source of truth, **stop and ask**. Do not invent a color, font, spacing, copy, state, or API. This is a standing product rule, not a style preference.

The same applies to drafts and marks: `draft`, `questionable`, `generated`, and `placeholder-mapped` are not invitations to finish the value.

## Must

- Read the JSON (or a Goodlam MCP / skill that reads it) before choosing a token or a component variant.
- Scenarios and screens use components or role tokens only, never base tokens directly (decision 2026-12-03, t27u/t28u). Reference tokens as CSS variables with the `--gd-` prefix, or through the generated TypeScript map.
- Keep layering: role aliases base or typography; component tokens alias base, role, or typography and never hold raw values; scenarios and screens consume only components or role.
- Follow `rules.json`, `anti-slop.json`, and the component rules MD (`rules/<id>.rules.md`).
- Rules with status `accepted` are binding.
- **STRICT rules are binding errors even when their status is `proposal`** (Evgeny, t46u). MCP `check_violations` reports them as `severity: "error"`.
- RECOMMENDATION rules with status `proposal` are advice, not requirements, until confirmed.
- Ask before adding a token, a scale step, a theme, or a component variant that is not already specified.
- After token or schema changes, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm validate`, `pnpm build`, and `pnpm size`.
- After a user-facing change to a publishable package, add a changeset (`pnpm changeset`) and commit the file in `.changeset/`. The release workflow on `master` opens a Version Packages PR; packages are published when that PR is merged (t50u).
- Leave push, remotes, a manual npm publish, and docs deploy until Evgeny gives an explicit yes.

## Must not

- Do not invent missing tokens or “improve” Figma values, questionable colors, or the high-contrast draft.
- Do not hard-code hex, px, or font families in component styles when a token exists — or in order to avoid creating a token you were not asked to add.
- Scenarios and screens: do not use base primitives (`color.green.500`, `size.16`) or the base font primitives (`font.*`) directly; use a component, a role token, or the semantic typography tokens (`typography.style.*`, `typography.font.*`, t54u). Component tokens themselves may alias base, role, or typography.
- Do not add decorative UI, extra states, or lorem-ipsum content that is not in `components.json`.
- Do not copy rules from the separate Antislop product.
- Do not change license, pricing, or public-repo decisions.
- Do not put `var()` into CSS media queries for breakpoints; `@theme --breakpoint-*` values must be static lengths that match the tokens.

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

1. Prefer a **component** token if the component already has one (for example `button.accent.background.color.default`).
2. Otherwise use a **role** token (for example `fg.color.default`, `bg.color.default`).
3. In scenarios and screens, do not reach into **base** (`color.green.500`, `size.12`). A component token may alias base, role, or typography.
4. If the name you want does not exist, stop and ask. Do not invent `brand.color.hover` or extra border-width steps.

## Size dependencies (t59u)

One table drives Button and TextField: component size → text → icon → padding → radius. It lives in `packages/spec/examples/components.json` (`sizeScale`), MCP `get_component_rules` returns it for both components, and `pnpm validate` checks the `button.size.*` and `text-field.size.*` tokens against it.

- Font family is Inter everywhere (Evgeny, t59u).
- Body text is 13 px (`typography.size.body-secondary`, Evgeny, t59u). The other body steps follow it: micro 9/14, small 11/18, body 13/20, primary 15/22, marketing 17/24. Odd font sizes live in base `font.size.*`, not on the spacing size scale.
- **13 px text pairs with an 18 px icon** (Evgeny, t59u). 11 px text → 16 px icon and 15 px text → 20 px icon keep the same ratio (accepted by Evgeny, t60u). Paddings and radii per size are accepted too (t60u). The label is 13/20 at every size; the helper stays 11/18.
- Do not resize icons inside a component; the size sets the icon (`button-icon-size-follows-text`, `text-field-icon-size-follows-text`, STRICT).
- TextField uses the Button heights 48, 44, 40, 36, 32, 28 (default 40). Fields and buttons in one form row use one size (proposal). Button `shape="rounded"` has the field radius of the same size and may be used anywhere (Evgeny, t60u).
- The icon sits closer to the label in a Button: distance = `gap` + label padding, about 8 px at size 40 (Evgeny, t60u; was 14). Gap tokens: 2, 2, 2, 2, 2, 0 for sizes 48, 44, 40, 36, 32, 28 (only 40 is Evgeny's value).
- TextField element order (Figma node 111:578): icon before, slot before, input, clear, slot after, icon after. `iconAfter` (decorative icon) and `slotAfter` (any node) are separate.
- **Textarea** (`rules/text-area.rules.md`, t68u): the TextField, taller. Same sizes, paddings, radius and type (`text-area.size.N` aliases `text-field.size.N`; the block padding equals the field padding). Height range `text-area.height.min` 80 px to `text-area.height.max` 256 px (proposal), set by the user with a drag handle at the bottom-right (a focusable separator; ArrowUp / ArrowDown / Home / End). `maxLength` shows a counter at the right of the helper row (`42/200`); it is a soft limit that turns the counter and the field danger when exceeded (`isLimitEnforced` also sets the native limit). The label is optional (`isLabelHidden`, or `aria-label`). Colors and strokes animate through the motion tokens (`text-area.transition.*`). Import `@goodlam/react/textarea`.
- **Form layout** (`rules/form-layout.rules.md`, t60u, t66u): 16 px (`form.gap.vertical`) vertical between stacked inputs and text, measured between whole field blocks including helper text; input + button in a row: the button group gap (`form.gap.row` = `button.group.gap.N`, 8 px at 40); input + text in a row: at least 16 px (`form.gap.input-text`); last field to form actions 32 px (`form.gap.actions`); sections 32 px (`form.gap.section`); a button in a row always aligns to the field box, never to the label (STRICT).
- **App layouts** (`rules/layout.rules.md`, t72u, t73u; accepted: compact controls 32, sideways kanban on phones, max content 1536, sharp buttons Rounded in Figma; everything else is a proposal; live `/rules/layout.rules.md`, docs `/docs/layouts`): `AppShell`, `Sidebar`/`SidebarSection`/`SidebarItem`, `TopBar`, `PageHeader`, `Card` (default | strip), `Container`, `Grid`/`GridItem` from `@goodlam/react/layout` (all) or one entry per part: `/app-shell`, `/sidebar`, `/top-bar`, `/page-header`, `/card`, `/grid`. Statuses and charts use `--gd-status-<success|warning|danger|info|neutral>-<foreground|background|solid>` and `--gd-viz-1`…`--gd-viz-8` (proposals), never color alone. The icon rail shows search as an icon button. Style (`rounded` | `sharp`) and density (`standard` | `compact`) are AppShell props that switch `--gd-layout-*` tokens; never restyle cards, panels or sidebar rows per screen. Breakpoints are measured on the AppShell: mobile < 768 (4 columns, off-canvas drawer, 56 px top bar, primary action pinned at the bottom at 48, 44 px targets, compact ignored), tablet 768–1023 (8 columns, icon rail), desktop ≥ 1024 (12 columns, expanded 224 px sidebar, collapsible), wide ≥ 1280. Controls 40 standard / 32 compact. Header: secondary actions go to an overflow menu below 1024. Tables become two-line lists below 768; kanban scrolls sideways with snap (85 % columns on phones, ≥ 272 px from 768); KPI cards 4 / 2 / 1 per row. Forms inside follow the form-layout rule. MCP: `check_violations` with `layout`.
- **Tooltip** (`rules/tooltip.rules.md`, t75u; all proposals except the shared high-contrast and motion rules; docs `/docs/tooltip`): `Tooltip` from `@goodlam/react/tooltip`. `variant="plain"` (default): short text only on the inverse surface, role tooltip referenced by the trigger's `aria-describedby`; never put links, Buttons, inputs or images in it and never make it the only copy of important information. `variant="rich"`: `TooltipMedia` (one image or one short muted video), `TooltipTitle`, `TooltipBody`, `TooltipActions` (at most 2 Buttons size 32, at most one accent) in that order, on the Popover surface; a non-modal dialog named by the title (or `aria-label`), reachable with Tab, closes on Escape. Wrap exactly one focusable trigger; no tooltip on disabled controls, no nested tooltips. Placement `top` (default) / `bottom` / `left` / `right` with ` start` / ` end`; flip and shift are automatic. Delays (proposal): plain 500 / 100 ms, rich 300 / 300 ms. Never restyle; every style comes from `--gd-tooltip-*`. MCP: `check_violations` with `component: { id: "tooltip", props, overrides, count }` (count = action Buttons).
- **High contrast** (t60u): when high contrast mode is enabled (it applies to the whole theme at the top level, `data-mode="high-contrast"`), components use higher-contrast colors and harder shadows. TextField and Button follow it through theme tokens (`layers.component` in the HC theme files); never set colors, borders or shadows on a component to fake or to switch it off. The HC component values are derived and wait for review.

| Size | Text | Icon | Button padding | TextField padding | Radius (field, button rounded) |
| --- | --- | --- | --- | --- | --- |
| 48 | body-primary 15/22 | 20 | 16 | 12 | 14 |
| 44 | body-primary 15/22 | 20 | 16 | 12 | 14 |
| 40 | body-secondary 13/20 | 18 | 14 | 10 | 12 |
| 36 | body-secondary 13/20 | 18 | 12 | 8 | 10 |
| 32 | body-secondary 13/20 | 18 | 12 | 8 | 10 |
| 28 | body-small 11/18 | 16 | 10 | 6 | 8 |

## Icons

- The icon set is **Tabler Icons**, package `@tabler/icons-react` (Evgeny, t46u). It is recorded in `components.json` (top-level `icons`).
- Icon slots (for example Button `iconBefore` / `iconAfter`, TextField `iconBefore` / `iconAfter` / `slotBefore` / `slotAfter`) accept any React node. Pass Tabler icons, for example `<IconPlus />`.
- `@tabler/icons-react` is an optional peer dependency of `@goodlam/react`: it is not bundled, and consumers install it only when they use icons.

## Checks

Anti-slop and layering are also enforced where a machine can do it today: `pnpm validate` rejects component tokens that hold raw values (they must alias base, role, or typography) and checks that React default props match `components.json`; MCP `check_violations` with `scope: "scenario"` reports base tokens used in a scenario; contrast pairs are tested in `@goodlam/tokens`. Those checks do not replace the stop-on-missing-data rule.
