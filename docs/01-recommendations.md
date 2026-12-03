# Goodlam DS — recommendations on the Pro model, components, and the docs stack

Document for task 0.1. Public pages were checked on 30 November 2026 (Europe/Paris). Prices are given in USD only where they were visible on official pages that day.

Recorded by Evgeny: the license model (MIT for core, proprietary for Pro, perpetual with 1 year of updates), the v0 starter component set (section 2), demo/docs on Next.js + Fumadocs, repository `goodlam-ds` and npm scope `@goodlam`. The exact Pro price comes later; the preliminary ballpark is $199 one-time (not recorded as a decision).

## 1. License, core/Pro contents, price, distribution

### Comparison of analogues

| Product | Core | Pro / paid | Payment model (verified) | Pro distribution | Sources |
| --- | --- | --- | --- | --- | --- |
| HeroUI | OSS, Apache-2.0 | Components and blocks, templates, Pro AI (Skills and MCP), design systems, support | One-time, perpetual: Web Hero $299, Mobile Hero $299, Super Hero $399 (bundle, $199 saving). Includes 1 year of updates; renewal is optional at $99/year (Web/Mobile) or $129/year (Super Hero). Team is per-seat, minimum 2 seats (there is no public Team price). Enterprise is custom | CLI `npx heroui-pro install`, a license, artifact download; the `@heroui-pro/react` package on npm is marked UNLICENSED. Internal wrappers/design systems on a private registry are allowed; public redistribution of Pro sources is not | [pricing](https://heroui.com/pricing), [licensing](https://heroui.pro/docs/react/getting-started/licensing), [terms](https://heroui.pro/terms), [install](https://heroui.pro/docs/react/getting-started/installation), [LICENSE v3](https://raw.githubusercontent.com/heroui-inc/heroui/v3/LICENSE), [npm @heroui-pro/react](https://www.npmjs.com/package/@heroui-pro/react) |
| Untitled UI React | MIT, free OSS components | Extended components and 250+ page examples (dashboards, settings, marketing) | One-time, lifetime updates: React PRO SOLO $349 (1 user), STUDIO $999 (up to 8), BUSINESS $2,499 (up to 20), ENTERPRISE $8,999 (unlimited + SSO). Struck-through “old” prices on the page are higher | CLI, source; private GitHub repo + Storybook — in ENTERPRISE | [react](https://www.untitledui.com/react), [pricing](https://www.untitledui.com/pricing), [license](https://www.untitledui.com/license), [GitHub OSS](https://github.com/untitleduico/react) |
| shadcn/ui (official) | MIT, open source, free blocks | There is no official paid Pro on [ui.shadcn.com/docs/official](https://ui.shadcn.com/docs/official). Third-party block kits (for example [pro.shadcn.co](https://pro.shadcn.co/pricing), [shadcnblocks.com](https://www.shadcnblocks.com/pricing)) exist, but they are not the official shadcn/ui product | The official product is free | Copying sources / CLI / registry | [official](https://ui.shadcn.com/docs/official), [blocks](https://ui.shadcn.com/blocks) |
| Tailwind Plus / Catalyst | Tailwind CSS is MIT and continues to be developed | A commercial set of blocks, templates, and Catalyst (React UI kit). Closed to new buyers since 9 September 2026; access is retained for existing customers | Historically a one-time lifetime license (this is confirmed by the [rebrand post](https://tailwindcss.com/blog/tailwind-plus)). The current price on the public page after registrations closed was not verified — we do not state a figure here | Account / zip, not an npm package (per third-party Catalyst reviews; the official showcase is now behind a login) | [Tailwind Labs joining Shopify](https://tailwindcss.com/blog/tailwind-is-joining-shopify), [Tailwind UI → Plus](https://tailwindcss.com/blog/tailwind-plus) |
| MUI Core / MUI X | Material UI and MUI X Community — MIT, free | MUI X Pro / Premium / Enterprise: advanced data components (Data Grid and others), not “landing blocks” | Annual license per developer (there is also a perpetual option with a year of updates). Pro $299/dev, Premium $599/dev — from the official store. The [pricing page](https://mui.com/pricing/) also lists a $1,399/dev plan (Enterprise, from 15 seats, priority support). License is per concurrent front-end developer; there are single-app and multi-app options | Commercial npm packages (`@mui/x-data-grid-pro` and so on), license key | [pricing](https://mui.com/pricing/), [Pro store](https://mui.com/store/items/mui-x-pro/), [Premium store](https://mui.com/store/items/mui-x-premium/), [licensing](https://mui.com/x/introduction/licensing), [EULA](https://mui.com/legal/mui-x-eula/) |
| Radix Themes | MIT, no paid tier | — | Free | Public npm `@radix-ui/themes` | [docs](https://www.radix-ui.com/themes/docs/overview/getting-started), [GitHub LICENSE](https://github.com/radix-ui/themes/blob/main/LICENSE) |
| Park UI | MIT, component sources | No official paid tier | Free | CLI or copying from the documentation, not a closed npm UI package | [introduction](https://park-ui.com/docs/introduction), [LICENSE](https://raw.githubusercontent.com/chakra-ui/park-ui/HEAD/LICENSE) |
| Mantine | MIT, no official paid library tier | — | Free | Public npm | [Mantine](https://mantine.dev/), [LICENSE](https://raw.githubusercontent.com/mantinedev/mantine/master/LICENSE) |

Closest in spirit to Goodlam DS: **HeroUI** (OSS + Pro, and Pro is exactly where Skills/MCP live) and **Untitled UI React** (MIT core, React Aria + Tailwind v4 stack, one-time per-seat licenses). MUI is useful as a model of “the foundation is in core, complex data components are in Pro”. Tailwind Plus is a precedent for a one-time license, but the product is closed to new customers. Official shadcn/ui is a model of a free open core without its own Pro.

### Recommendation for Goodlam DS

**License.** — recorded (from Evgeny’s answer): core is **MIT**; Pro is a separate **proprietary** commercial license (not MIT): it may be included in a customer’s products, Pro sources may not be redistributed as a library/kit, and a competing UI kit may not be made from them.

**What is in core (public repository + public npm):**

- the JSON source of truth, CSS-variable and TypeScript-type generators, token layers, light/dark theme and contrast, a neutral placeholder, and a swappable brand color;
- the v0 starter component set (see section 2);
- a basic MCP / Agent Skill: reading JSON, rules, anti-slop, stop-on-missing-data;
- DESIGN.md, AGENTS.md, core documentation;
- RTL and (if confirmed) React Aria’s `I18nProvider`.

It makes sense to keep basic agent capabilities in core: this is the differentiator, and it should already work on the open part, otherwise OSS does not demonstrate the product. HeroUI does the same: MCP/skills exist in open source and are extended in Pro.

**What is in Pro (a private repository under `ibongobe` + a private npm/registry):**

- additional and complex components: ComboBox, DatePicker/Calendar, NumberField, Slider, TagGroup, Tree, an advanced table (sorting, filters, virtualization), Command Palette, Toast, file upload, chart wrappers;
- blocks and templates for cabinets, settings, and marketing pages;
- extended agent skills / MCP (generation from JSON, anti-slop checks, later a Figma link);
- premium themes/token packs, once Evgeny has prepared the brand;
- priority support.

**Price.** The payment model is recorded (from Evgeny’s answer): a one-time perpetual payment, 1 year of updates included, then optional renewal (like HeroUI, not MUI’s required subscription and not Untitled UI’s lifetime updates). This is easier to sell to startups than an annual “development subscription” in the MUI style, and more sustainable for MCP development than lifetime updates. Evgeny’s preliminary ballpark is **$199 one-time** (not recorded as a decision, “we’ll decide later”). Earlier the comparison mentioned a corridor around $299 (Web Hero); the current ballpark is lower. Team and seats are not approved. Enterprise is not designed in v0.

**Pro distribution.** In line with the “core public, PRO private” decision:

1. a private GitHub repository under `ibongobe` — Pro sources;
2. a private npm (GitHub Packages or an npm org) — installing the package into customer projects;
3. access: an invitation to the repository and/or a license token for the registry.

Pro sources should not be published to public npm. A licensed CLI (as in HeroUI) can be added later; GitHub + a private registry is enough to start.

## 2. v0 starter component set

Criteria: a short list; everything interactive rests on existing [React Aria Components](https://react-spectrum.adobe.com/react-aria/getting-started.html); enough to assemble the skeleton of an AI-first cabinet/dashboard and to keep an agent from inventing empty/error states; complexity goes to Pro, by analogy with MUI X.

**v0 starter set — recorded (from Evgeny’s answer):**

- Infrastructure: `ThemeProvider` (light/dark + contrast), and `I18nProvider` if confirmed.
- Interactive (RAC): Button, Link, TextField, TextArea, Checkbox, RadioGroup, Switch, Select, Dialog, Popover, Tooltip, Menu, Tabs, Breadcrumbs, ProgressBar.
- Presentational: Card, Badge, Avatar, Separator, Heading/Text.
- Anti-slop patterns (required): EmptyState, LoadingState, ErrorState — with title + description, without “No data” / “Oops”.
- Cabinet shell: one composite `AppShell` (Sidebar + Navbar), a basic `Table` (no virtualization, Excel export, or complex grids).

**Do not include in v0 (candidates for Pro / the next stage):** ComboBox, DatePicker and Calendar, NumberField, Slider, SearchField, TagGroup, Tree, ColorPicker, Accordion, an advanced Data Grid, charts, Command Palette, a Toast system, file upload, ready-made marketing blocks and settings templates.

Why this is compact: the set is enough for a form, navigation, modals, and a table in a cabinet; the state patterns close the main anti-slop risk; dates, comboboxes, and “heavy” tables are separate Pro value.

## 3. Next.js vs Vite for demo/docs

This is about the documentation site and landing (task 0.8), not about building the library itself.

| Option | Pros | Cons |
| --- | --- | --- |
| Next.js + Fumadocs | A docs framework on Next.js, MDX, search, i18n/RTL, RSC for content, easy to combine landing and docs in one app. Has TypeScript docs generation | Needs the App Router; interactive RAC components still require `"use client"` |
| Next.js + Nextra | Simpler and more “out of the box” | Less control and fewer built-in capabilities such as TypeScript docs / OpenAPI; see the [Fumadocs comparison](https://fumadocs.dev/docs/next/comparisons) |
| Vite + Storybook | Convenient for isolated component development; RAC has Storybook starter kits | This is not the landing or the docs site of task 0.8 |
| Starlight (Astro) | Good docs, RTL | A second framework outside React, unnecessary complexity for a React-only system |

On RSC: the [React Aria documentation](https://react-spectrum.adobe.com/react-aria/getting-started.html) shows components with `"use client"`. This is compatible with Next.js, but interactivity cannot be rendered as a pure Server Component. That is not an argument against Next.js.

**Decision.** — recorded (from Evgeny’s answer): a monorepository (pnpm workspaces); core packages are built with Vite or tsup; the `apps/docs` app is **Next.js + Fumadocs**. Storybook is not part of v0; Nextra remains a fallback only if the stack is revisited later.
