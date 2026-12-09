# Goodlam DS — design principles

Goodlam DS is a commercial, AI-first design system for React only. JSON is the single source of truth (`tokens.json` and the collection files, `components.json`, `rules.json`, `anti-slop.json`, `reasoning.json`). CSS variables and TypeScript types are generated from those files. The differentiator is anti-slop rules plus agents (MCP / skills): agents take tokens, components, and states only from the system and do not invent what is missing.

This document records accepted design principles. Details of scales, intake marks, and drafts live in [docs/07-token-scales-and-modes.md](docs/07-token-scales-and-modes.md). The generator contract is in [docs/05-codegen.md](docs/05-codegen.md). Agent behaviour is in [AGENTS.md](AGENTS.md). Documentation, code, and design are written in English.

## Source of truth and sync

- The JSON in `@goodlam/spec` is authoritative.
- Figma sync is bidirectional, but JSON wins on a conflict. Changes from Figma enter the JSON only after review.
- Do not copy values into docs or components by hand. Read the JSON or the generated CSS/TS.
- Schema `$id` values and the docs `metadataBase` use `https://goodlam-ds.vercel.app`. Deploy of that host waits for an explicit yes.

## Token layers

Three layers, with long, specific names (for example `fg.color.default`, `button.accent.background.color.default`):

1. **base** — primitives (palette, size, radius, border-width, breakpoints, font, shadows). Theme-independent.
2. **role** — semantic tokens, including the user-editable brand color (`brand.color.default`, default `{color.aqua.500}`).
3. **component** — bindings for a component. Hidden from Figma library publishing.

A `typography` layer holds the type scale (size, line height, gap, tracking; only display and heading roles adapt by viewport), the font family/weight/size aliases and the composite text styles. Role tokens (scenarios: bg, fg, brand, fixed) alias base, typography, or another role token. A component token aliases a **base**, **role**, or **typography** token (or another component token) and never holds a raw value. Scenarios and screens use components or role tokens only, never base tokens directly. *Decision change 2026-12-03 (t27u, clarified t28u): this replaces the earlier rule “components alias role only, never base.”*

## Role groups (t54u)

- `bg.color.*` — backgrounds of layouts and surfaces when building screens and flows (`bg.color.default`, `index-0`…`index-4`, `subtle`, `inverse`, `transparent`).
- `fg.color.*` — text and icons (`fg.color.default`, `secondary`, `muted`, `inverse`, `on-brand`, `brand`). `fg.color.brand` is Aqua 600 (`{color.aqua.600}`, t58u). A `bg` brand color may be added later if needed; it does not exist yet.
- `brand.color.default` — the user-editable brand, by default Aqua (`{color.aqua.500}`, `#00a3b2`).
- `fixed.color.dark` / `fixed.color.light` — colors that do not change with the theme or mode (`{color.neutral.1000}` / `{color.neutral.0}`).
- `control.*`, `state-layer.*` — shared control metrics and state-layer opacities.
- Brand (primary) buttons: the label, icons and spinner use `fixed.color.light` (fixed white) in every theme and in the shown states (Evgeny, t57u). This replaces the automatic black/white on-brand choice for brand buttons. Trade-off accepted by Evgeny: white on Aqua 500 is 3.05:1, below AA 4.5:1 for normal text. Disabled and skeleton keep the shared disabled colors.
- Font family, weight and size aliases (`typography.font.*`) and the composite text styles (`typography.style.<role>.<weight>`) live in the **typography** layer, not in role.

Renamed in t54u: `background.color.*` → `bg.color.*`, `text.color.*` → `fg.color.*`, `text.font.*` → `typography.font.*`, `text.style.*` → `typography.style.*` (CSS `--gd-background-color-*` → `--gd-bg-color-*`, and so on).

## Color, type, and scales

- Palettes and Neutral come from the Figma intake. Neutral uses Figma variables; discrepancies with the board are documented, not “fixed.” Questionable (“muddy”) steps are marked and left unchanged until Evgeny reviews them.
- Typography uses Inter variable from Google Fonts (Inter everywhere, t59u), five weights, twelve roles. Body text is 13 px (t59u). Display and heading size and line height are adaptive (desktop / tablet / mobile); body roles are fixed. A display or heading is followed by `body-primary` medium. Line height tightens slightly as size grows; the Figma table is authoritative.
- Size, radius, opacity, and shadow follow the accepted formulas in `rules.json`. Radius 38 is kept; `radius.28` is a marked fill. Smooth corners (`corner-shape: squircle`) only inside `@supports`.
- Breakpoints are the Tailwind scale: sm 640, md 768, lg 1024, xl 1280, 2xl 1536. Typography maps as mobile < 768, tablet 768–1023, desktop ≥ 1024.
- Border widths are a generated scale (0, 1, 2, 4, 8 px), marked `generated`, not from Figma. 1 is a hairline; the others alias size.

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
- **High contrast** (t60u): when high contrast mode is enabled (it applies to the whole theme at the top level, `data-mode="high-contrast"`), components use higher-contrast colors and harder shadows. TextField and Button follow it through theme tokens (`layers.component` in the HC theme files); never set colors, borders or shadows on a component to fake or to switch it off. The HC component values are derived and wait for review.

| Size | Text | Icon | Button padding | TextField padding | Radius (field, button rounded) |
| --- | --- | --- | --- | --- | --- |
| 48 | body-primary 15/22 | 20 | 16 | 12 | 14 |
| 44 | body-primary 15/22 | 20 | 16 | 12 | 14 |
| 40 | body-secondary 13/20 | 18 | 14 | 10 | 12 |
| 36 | body-secondary 13/20 | 18 | 12 | 8 | 10 |
| 32 | body-secondary 13/20 | 18 | 12 | 8 | 10 |
| 28 | body-small 11/18 | 16 | 10 | 6 | 8 |

## Theme and mode

- `theme` (light | dark) and `mode` (base | high-contrast) are independent axes. Inclusive modes may be added later on the mode axis.
- High contrast was generated from contrast rules and **remains a draft**.
- In the dark theme, `applyBrand` softens a brand color whose contrast against the canvas is above 10:1, except in high contrast, where the source brand is kept. On-brand text is computed as black or white from WCAG 2 contrast. There is no `brand.color.hover` token.

## Right to left

RTL is in v0. Use CSS logical properties (`padding-inline`, `margin-block`, `inset-inline-start`). i18n in v0 is only what React Aria already provides (`I18nProvider`, locale, `dir`), not product string catalogs.

## Must

- Use tokens and generated CSS variables (`--gd-…`), not raw hex or pixels, in component styles.
- Use long, specific token names, and alias through role when writing component tokens.
- Keep typography adaptive across desktop, tablet, and mobile.
- Follow the accepted pairings and gaps in `rules.json`.
- Meet the accepted contrast pairs (see `contrast-pairs-wcag2` in `rules.json`).
- Build interactive components on the React Aria Components primitive declared in `components.json`.
- Use logical CSS properties for directional spacing.
- Stop and ask when a needed token, rule, or component contract is missing.

## Must not

- Do not invent tokens, colors, type sizes, copy, or component states that are not in the source of truth.
- In scenarios and screens, do not use base tokens (including the `font.*` primitives) directly: use components, role tokens, or the semantic typography tokens (`typography.style.*`, `typography.font.*`). Component tokens may alias base, role, or typography.
- Do not treat high contrast, questionable palette steps, or placeholder control paddings as final.
- Do not “fix” muddy colors or rewrite Figma tables to fit a formula.
- Do not add `brand.color.hover` (explicitly not needed at this foundation stage).
- Do not silently copy rules from the separate Antislop product.
- Do not ship or deploy the docs site, or create the GitHub remote, without an explicit yes.

## Still open

- Questionable palette steps (Evgeny will review).
- High-contrast themes (draft).
- Role tokens `control.padding-inline`, `control.padding-block`, and `control.border.radius` are marked `placeholder-mapped` (no Figma source) — not an approved component decision.
- Button is wired to the generated variables (t34u); other components follow the same scheme once they are taken from Figma.
- Button heuristic group rules (status proposal) await review.
- t59u/t60u derived values still open: the body steps other than 13 px and their line heights, the Button icon-to-label gap at sizes other than 40, the low contrast of the clear x on the gray circle, the label at 13 px on every size, and the form-layout proposals (label-to-field margin). The clear circle is now the nearest solid gray (t66u: neutral 150 light, neutral 700 dark).
