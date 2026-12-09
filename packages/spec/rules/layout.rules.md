# Layout rules for agents

> **What this file is.** The source of truth for app layouts: the AppShell, sidebar, top bar, page header, cards, container and grid, the two layout styles (rounded, sharp) and densities (standard, compact), and how screens adapt from phone to wide desktop. Give it to your coding agent.
> Layout **values** live in the `layout.*` tokens (breakpoints, columns, gutters, paddings, radii, surfaces, motion) and in `components.json` (app-shell, sidebar, top-bar, page-header, card, grid).
> `packages/spec/examples/component-rules/layout.rules.json` is the machine mirror of this file for MCP `check_violations` (input: `layout`); `pnpm validate` fails if the two disagree or if a value differs from its token.

Status: accepted by Evgeny (t73u): compact controls are 32 px, boards scroll sideways on phones, the maximum content width is 1536 px, and sharp-style buttons stay Rounded in Figma (radius 6 in code). Every other rule here is a **proposal** (t72u, t73u) and waits for Evgeny. The form layout rules inside forms are accepted (16 px between fields, 32 px before actions and between sections, buttons aligned to the field box).

## When to use

- Building an app screen with navigation: dashboards, boards, lists, finance and admin tools.
- Deciding how a screen adapts between phone, tablet and desktop.
- Choosing the layout style (rounded or sharp) and the density (standard or compact).

## When not to use

- Spacing inside a form (see the form layout rules).
- Spacing inside one component (the component owns it).
- Marketing pages and landing pages (not designed yet, stop and ask).

## Styles and densities

The style and the density are set once on `AppShell` (`layoutStyle`, `density`) and flow down as `layout.style.<style>.*` / `layout.density.<density>.*` tokens and `useLayout()`.

| Part | Rounded (Oxtra reference) | Sharp (Vigil reference) |
| --- | --- | --- |
| Sidebar | White, no border, 224 px | Subtle gray, 1 px border, 224 px |
| Content panel | Inset 8 px, radius 16, gray background | Full-bleed, square, page background |
| Cards | Radius 14, 1 px border; KPI strip: gray strip + inner white card radius 10 | Radius 6, 1 px border; KPI strip is flat |
| Active nav item | White raised pill (radius full, border, shadow drop 1) | Flat gray fill, radius 4, no shadow |
| Buttons and fields | Pill buttons, field radius by size | Rounded buttons; field, select, textarea and button radius 6 (in Figma the sharp buttons use the Rounded shape by hand) |

| Density | Controls | Gutters (phone / tablet / desktop) | Page padding | Card padding | Nav row | Rail |
| --- | --- | --- | --- | --- | --- | --- |
| Standard | 40 | 16 / 16 / 24 | 16 / 24 / 32 | 16 | 36 | 64 |
| Compact | 32 | 12 / 12 / 16 | 16 / 16 / 24 | 12 | 32 | 56 |

Phones use 44 px controls and 44 px nav rows in both densities.

## Responsive behaviour

| Tier | Width (AppShell) | Columns | Gutter std / compact | Page padding std / compact | Sidebar | Header | Controls |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Phone | < 768 | 4 | 16 / 12→16* | 16 | drawer (288) | top bar 56, primary pinned (48) | 44 |
| Tablet | 768 – 1023 | 8 | 16 / 12 | 24 / 16 | icon rail (64 / 56) | secondary → overflow | 40 / 32 |
| Desktop | 1024 – 1279 | 12 | 24 / 16 | 32 / 24 | expanded (224), collapsible | all actions inline | 40 / 32 |
| Wide | ≥ 1280 | 12 | 24 / 16 | 32 / 24 | expanded (224), collapsible | all actions inline | 40 / 32 |

\* Phones keep a 16 px page padding in both densities; the compact gutter is 12.

- Kanban: sideways scroll at every width; phone columns 85% wide with scroll snap; from 768 px columns at least 272 px.
- Dashboard: KPI 4 / 2 / 1 per row (≥ 1024 / ≥ 640 / below); chart 8 + side 4 columns from 1280, stacked below; side cards 2 per row from 768 to 1279.
- Finance: tables from 768 px, two-line lists below.
- Touch targets: 44 x 44 px below 768 px; 24 x 24 px minimum with a fine pointer.

## Allowed

- Wrap the screen in one AppShell and set layoutStyle and density there.
- Place content with Container, Grid and GridItem spans per breakpoint.
- Take control sizes from useLayout().controlSize.
- Example screens use real product copy and plausible data, not “Label”, lorem or 0.00.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `layout-breakpoints-from-tokens` — STRICT · proposal

Change the layout only at the layout breakpoints: 768 px (tablet), 1024 px (desktop) and 1280 px (wide), plus 640 px for pairing KPI cards. Measure them on the AppShell width, not on a card. Do not add other breakpoints.

Why: One set of breakpoints keeps every screen changing at the same widths. The values are the approved Tailwind breakpoints (t18u) behind layout.breakpoint.*; measuring the shell makes an app pane or a docs preview behave like a window of that width.

Correct — Dashboard switches to 12 columns at 1024 px: AppShell measured at 1100 px: desktop layout, 12 columns, expanded sidebar.

### `layout-grid-columns` — STRICT · proposal

Place page content on the layout grid: 4 columns below 768 px, 8 from 768 px, 12 from 1024 px, with the density gutter (standard 16 / 16 / 24 px, compact 12 / 12 / 16 px). Spans are set per breakpoint and never exceed the columns.

Why: A shared grid makes the three example screens line up and lets cards reflow by span instead of by custom widths. Column counts are the common 4 / 8 / 12 system; the gutters follow the 4 px spacing scale.

Correct — KPI card spans: GridItem span mobile 4, tablet 4, desktop 3: one, two and four cards per row.

### `layout-sidebar-behavior` — STRICT · proposal

The sidebar is expanded from 1024 px (the user may collapse it to the icon rail), an icon rail from 768 to 1023 px (the user may expand it), and an off-canvas drawer below 768 px opened by the menu button in the top bar. Never squeeze the expanded sidebar onto a phone and never hide navigation without a menu button.

Why: Expanded, rail, drawer is the request (t72u). The rail keeps every destination one tap away on tablets; the drawer gives phones the full width. The collapse state resets when the breakpoint tier changes so a tablet preference does not leak into desktop.

Correct — Tablet at 900 px: Icon rail 64 px with icons and counts in the accessible names; the toggle expands it.

### `layout-touch-targets` — STRICT · proposal

Below 768 px every interactive target is at least 44 x 44 px: buttons, sidebar rows, tabs, icon actions. Compact density does not apply on phones. With a fine pointer the minimum is 24 x 24 px (WCAG 2.5.8).

Why: 44 px is the common touch minimum (Apple HIG, WCAG 2.5.5 AAA); 24 px is the WCAG 2.2 AA minimum. useLayout().controlSize returns 44 on phones in both densities. Checkbox and Switch keep their visual size and extend their own hit area to 44 px on coarse pointers (t73u, proposal; see checkbox-touch-hit-area and switch-touch-hit-area).

Correct — Phone filters: Select and Tabs at size 44, sidebar rows 44 px in the drawer.

### `layout-style-from-tokens` — STRICT · proposal

Set the layout style (rounded or sharp) and the density (standard or compact) once, on the AppShell. Do not mix styles on one screen and do not override radius, shadow, border or surface colors on a card, panel or sidebar row.

Why: Evgeny (t72u) wants the style as a theme or layout-level setting, not separate components. All style values live in layout.style.* and layout.density.*; the parts read only those.

Correct — Sharp finance screen: AppShell layoutStyle sharp: flat 1 px borders, radius 6 cards, square full-bleed panel.

### `layout-density-control-size` — STRICT · accepted

Size the controls in page headers, filter rows, cards and toolbars from the density: 40 in standard, 32 in compact, 44 on phones (useLayout().controlSize). One size per row: buttons, fields, selects and tabs in a row share it.

Why: Evgeny (t73u): compact controls are 32 px (not 36). The standard 40 and the phone 44 are derived (proposal). Taking the size from the layout keeps a row aligned, as the accepted Button and TextField same-size rules require.

Correct — Compact filter row: Three Select at 32 and a secondary Button at 32 in one row.

### `layout-tables-become-lists` — STRICT · proposal

Below 768 px a data table becomes a list: one row per item with the main text, a secondary line (date, id, source), the amount on the right and the status under it. Do not scroll a table sideways on a phone and do not drop the status or the amount.

Why: Sideways tables hide columns behind a gesture people rarely find. A two-line list keeps the same data in the reading order of a phone (the finance example).

Correct — Transactions on a phone: List rows: coin avatar, “Bought BTC” and “Today, 14:20 · Card”, “+0.012 BTC” right, Badge Completed under it.

### `layout-high-contrast` — STRICT · proposal

When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows. Layouts follow the theme: card borders and hairlines switch to fg.color.muted, the flat active item gets a border, and spacing, radius and breakpoints stay the same. Never add colors, borders or shadows to fake or switch off high contrast.

Why: Evgeny (t60u): high contrast is a theme-level accessibility mode (data-mode=high-contrast on the root). layout.divider.color and the sharp active-item border have high-contrast overrides in the theme files.

Correct — Sharp dashboard in high contrast: Same layout; borders at 3:1 or more, the active row outlined.


## Recommendations

### `layout-header-adapts` — RECOMMENDATION · proposal

From 1024 px the page header shows the title on the left and all actions on the right. From 768 to 1023 px the secondary actions collapse into one overflow button and the primary action stays. Below 768 px a top bar shows the menu (or back) button, the title and at most two icon actions; the primary action is pinned full-width at the bottom (size 48).

Why: Keeps the main action visible at every width without wrapping a header into three lines (Oxtra desktop header, Vigil mobile screens).

Correct — Dashboard at 900 px: Title, an overflow button (Export, Share) and “Add product”.

### `layout-kanban-mobile-snap` — RECOMMENDATION · accepted

A kanban board scrolls sideways at every width. Below 768 px each column takes 85% of the width with scroll snap, so the next column peeks in; from 768 px columns are at least 272 px wide and the board scrolls when they do not fit. Do not squeeze columns to fit and do not stack them on phones.

Why: Evgeny (t73u): a board scrolls sideways on phones (not stacked, no column switch). The snap and the 85% column width are derived (proposal): snap keeps one column readable and the peek shows there is more.

Correct — Board on a phone: Column “In progress” at 85% width, “Review” peeking at the right edge.

### `layout-dashboard-reflow` — RECOMMENDATION · proposal

KPI cards go four per row from 1024 px, two per row from 640 px and one per row below. The main chart and the side column sit side by side from 1280 px (8 + 4 columns) and stack below it; the side cards go two per row from 768 to 1279 px.

Why: Spans follow the grid, so the KPI values keep a readable width and the chart keeps its aspect ratio (Oxtra layout).

Correct — Dashboard at 900 px: KPI cards 2 x 2, the chart full width, Visitors and Recent orders side by side.

### `layout-container-width` — RECOMMENDATION · accepted

Use the wide container (up to 1536 px) for dashboards, the narrow one (up to 1024 px) for forms, settings and reading pages, and the full width for boards. Center the container on wider screens and keep the page padding of the density.

Why: Evgeny (t73u): the maximum content width of 1536 px is accepted. The narrow 1024 px container is derived (proposal). Long lines and very wide forms are hard to scan; boards need all the width they can get.

Correct — Finance settings form: Container narrow, 1024 px max, centered.

### `layout-panel-full-bleed-mobile` — RECOMMENDATION · proposal

On phones the content is full-bleed in both styles: no panel inset and no panel radius. Cards keep their own radius and the page padding of 16 px.

Why: An inset panel wastes 16 px of a 390 px screen and doubles the rounded corners next to the device corners.

Correct — Rounded style on a phone: Gray content area edge to edge, white cards with radius 14 inside.

### `layout-motion` — RECOMMENDATION · proposal

Animate only the sidebar width and the drawer slide, with the layout motion tokens (motion.duration.base, motion.easing.emphasized). Colors change over motion.duration.fast. prefers-reduced-motion turns them off. Do not animate page content on navigation.

Why: Motion through tokens was accepted for components (t62u); layout motion reuses the same scale.

Correct — Sidebar collapse: Width 224 → 64 px over 200 ms with emphasized easing; instant with reduced motion.

### `layout-forms-follow-form-layout` — RECOMMENDATION · proposal

Forms inside a layout follow the accepted form layout rules: 16 px between fields, 32 px before the actions and between sections, buttons aligned to the field box.

Why: Accepted by Evgeny (t60u, t66u); the layout does not change form spacing in either density.

Correct — Transfer form in a card: Fields 16 px apart, Send 32 px below the last field.


### `layout-sharp-buttons` — RECOMMENDATION · accepted

In the sharp style buttons and fields use a 6 px radius (Button shape rounded) set by the layout style tokens; the rounded style uses pill buttons. Figma cannot switch the Button shape with a variable, so sharp layouts in Figma use the Rounded shape variant of Button by hand. Do not set the shape or radius on buttons in a layout.

Why: Evgeny (t73u): sharp-style buttons stay Rounded in Figma because the shape cannot be driven by the layout-style variable; in code the radius is 6 (layout.style.sharp.control-radius).

Correct — Sharp finance screen: Buttons with radius 6 from AppShell layoutStyle="sharp"; in Figma, Button shape Rounded.

### `layout-status-data-tokens` — RECOMMENDATION · proposal

Color statuses, deltas, money in / out and alerts with the status tokens (status.success, warning, danger, info, neutral: foreground for text and icons, background for the tint, solid for dots, bars and progress) and chart series with the categorical tokens viz.1 to viz.8 (viz.8 is neutral, for “Other” and comparison series). Do not borrow Badge tokens or raw colors for data, and never carry meaning by color alone: add text, a sign, an icon or a direct label. In the light themes viz.3 (orange) and viz.6 (yellow) use clean saturated steps that are below 3:1 on the surface (about 2.4:1 and 1.5:1 on white); always give them a label, a direct value or a pattern (stripes, dots), and do not use them for thin lines or small dots on white.

Why: Evgeny (t73u, layouts question 4: “do what you think is right”): data colors were borrowed from the tinted Badge tokens, which ties charts to a component. Dedicated role tokens keep charts and statuses independent, have light, dark and high-contrast values from the palette, and reach WCAG contrast (text 4.5:1, marks and series 3:1; 7:1 and 4.5:1 in high contrast), tested in packages/tokens. Series order and hues are derived and wait for review. Evgeny (t76u): replace the muddy orange and yellow with cleaner hues and accept lower contrast on those two series. Light and light high contrast: viz.3 orange.500 (#ff7f17), viz.6 yellow.500 (#f4c900). Dark and dark high contrast stay orange.400 and yellow.400, which are already clean and reach 3:1. The contrast test records the lower floors for these two series in the light themes.

Correct — Revenue delta and channel split: +12.4% in status.success.foreground with the sign; a channel bar in viz.1 to viz.4 with the name and the percent in a legend.

### `layout-rail-search` — RECOMMENDATION · proposal

When the sidebar is an icon rail, the search field becomes a Search icon button (Tabler search, accessible name “Search”) under the collapse button. It expands the sidebar and moves focus to the search field. In the drawer and in the expanded sidebar the field is shown as usual. Do not hide the search in the rail without the icon.

Why: Evgeny (t73u, layouts question 6): try the search as an icon in the collapsed sidebar and keep it if it looks good. Checked in the tablet and collapsed desktop screenshots: it fits the rail rhythm and keeps search one tap away.

Correct — Tablet rail: Icon button Search below the logo; press it and the 224 px sidebar opens with the field focused.

### `layout-part-imports` — RECOMMENDATION · proposal

Import layout parts from their own entry points (@goodlam/react/app-shell, /sidebar, /top-bar, /page-header, /card, /grid) or from the package root; both are tree-shaken. Each part has its own size limit (AppShell 37, Sidebar 24, TopBar 22, PageHeader 1, Card 1, Grid 1 kB gzip, React Aria included), and the whole layout is 39 kB.

Why: Evgeny (t73u, layouts question 8: “what is better?”): per-part entry points, so a screen that needs only Card and Grid pays about 1 kB instead of the 38 kB layout bundle. AppShell contains the phone drawer (React Aria Modal and Dialog) and the default TopBar (a Button), so it stays the largest part. Verified by pnpm --filter @goodlam/react size:treeshake. Evgeny (t76u): do not split the default TopBar out of AppShell; keep the API. AppShell stays about 35 kB (limit 37 kB).

Correct — A settings page: import { Card } from "@goodlam/react/card" and Grid from "@goodlam/react/grid" inside an existing shell.

## Anti-patterns

General:

- Do not add breakpoints, column counts or gutters outside the layout tokens.
- Do not style cards, panels or sidebar rows directly; change the layout style instead.
- Do not hide navigation on phones without a menu button and a drawer.

By rule (live examples on /docs/layouts):

- `layout-breakpoints-from-tokens` (STRICT) — A custom 900 px breakpoint for one card: The card reflows at 900 px while the grid changes at 768 and 1024, so the screen has three different jumps.
- `layout-grid-columns` (STRICT) — Fixed 300 px card widths: Cards with a fixed width leave a gap on the right at 1100 px and overflow at 390 px.
- `layout-sidebar-behavior` (STRICT) — Expanded 224 px sidebar on a 390 px phone: The content is left with 166 px; text truncates and the grid breaks.
- `layout-touch-targets` (STRICT) — Compact 32 px buttons on a phone: Icon buttons of 32 px in the top bar; easy to miss with a thumb.
- `layout-style-from-tokens` (STRICT) — A rounded KPI card in a sharp screen: One card keeps radius 14 and a gray strip while the rest is flat: two styles on one screen.
- `layout-density-control-size` (STRICT) — Mixed 40 and 32 in one header: Export at 40, Add product at 32, the period Tabs at 36.
- `layout-tables-become-lists` (STRICT) — Six-column table in a 390 px frame: Columns cut at the edge; the amount needs a sideways scroll.
- `layout-high-contrast` (STRICT) — A per-screen “HC” class: A wrapper that adds black borders to cards only on one screen.
- `layout-header-adapts` (RECOMMENDATION) — Four buttons wrapped under the title on a phone: Bell, period switch, Export and Add product stack into two rows above the content.
- `layout-kanban-mobile-snap` (RECOMMENDATION) — Four columns squeezed into 390 px: Cards 80 px wide; titles cut after one word.
- `layout-dashboard-reflow` (RECOMMENDATION) — Four KPI cards in one row on a phone: Each card is 80 px wide; the values truncate.
- `layout-container-width` (RECOMMENDATION) — Form fields stretched to 1600 px: A 1500 px email field on a wide monitor.
- `layout-panel-full-bleed-mobile` (RECOMMENDATION) — Rounded inset panel on a phone: 8 px gaps around a radius 16 panel inside the device frame.
- `layout-motion` (RECOMMENDATION) — Cards sliding in on every page change: Each navigation replays a 600 ms entrance.
- `layout-forms-follow-form-layout` (RECOMMENDATION) — Compact density shrinks form gaps to 8 px: Density changes the control size, not the accepted form gaps.
- `layout-sharp-buttons` (RECOMMENDATION) — Pill buttons in a sharp layout: A Button with shape="pill" inside AppShell layoutStyle="sharp".
- `layout-status-data-tokens` (RECOMMENDATION) — Color-only series: Five unlabeled colored bars with no legend, or a red and a green line told apart only by hue.
- `layout-rail-search` (RECOMMENDATION) — Search missing in the rail: The field is hidden and no icon replaces it; search is reachable only after expanding by hand.
- `layout-part-imports` (RECOMMENDATION) — Layout barrel for one part: import { Card } from "@goodlam/react/layout" in a component that is loaded on every page and a bundler without tree shaking.

## Agent instructions

Must:
- Wrap every app screen in AppShell and choose layoutStyle and density once (proposal).
- Use the 768 / 1024 / 1280 breakpoints and the 4 / 8 / 12 grid (proposal).
- Make every target at least 44 x 44 px below 768 px (proposal).
- Turn tables into two-line lists below 768 px (proposal).
- Follow the accepted form layout rules inside forms.

Must not:
- Mix the rounded and sharp styles on one screen.
- Squeeze the expanded sidebar or a multi-column table onto a phone.
- Override card, panel or sidebar styles per screen.

Stop and ask when:
- The screen needs another breakpoint, column count, sidebar width or navigation pattern (tabs bar, bottom navigation).
- A marketing or landing layout is requested.
- Data for an example screen is missing and cannot be made plausible.
