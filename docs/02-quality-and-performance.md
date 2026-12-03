# Goodlam DS — code quality and performance

Document for task 0.1, per Evgeny’s requirement: a high code standard in the components, a minimal size, and a fast render “in all browsers”. Date: 30 November 2026 (Europe/Paris).

The requirement for a high code standard, a minimal size, and a fast render is recorded. The Tailwind v4 browser floor (Chrome 111+, Safari 16.4+, Firefox 128+) is **recorded** (from Evgeny’s answer). The tools and numeric limits below were accepted as the working baseline (Evgeny’s reply “a”, without an explicit “I confirm”) — we mark them as **working, not explicitly confirmed**.

## 1. Code standard

Working set of tools and rules (not explicitly confirmed):

- TypeScript: `strict: true`, `noUncheckedIndexedAccess`, no `any` (`noExplicitAny`). Public props are explicit types, without `React.FC` as a required pattern.
- Formatting and lint: **Biome** (one tool instead of ESLint + Prettier) plus Biome’s a11y rules. If some a11y rule is missing, add ESLint with `eslint-plugin-jsx-a11y` in a targeted way. React hooks / exhaustive-deps belong in the same pipeline.
- React 19: `ref` is passed as a regular prop, **without** `forwardRef`. Components support controlled and uncontrolled modes where React Aria has them (value/defaultValue, onChange).
- Styles: **no runtime CSS-in-JS** (no styled-components / Emotion at runtime). Classes are static Tailwind v4; variants use **tailwind-variants** (`tv`). Why not CVA: official Tailwind examples for React Aria already use `tailwind-variants`.
- Dependencies: React, React DOM, and `react-aria-components` are **peerDependencies** (a single RAC context instance). Do not add heavy direct dependencies to core without a separate decision. RAC imports go through a subpath, for example `react-aria-components/Button`, so we do not rely on tree-shaking alone.
- Our package build (proposal): ESM as the primary format, `sideEffects` only for CSS (as in RAC: `["*.css"]`), `preserveModules` / a separate entry per component so size-limit and tree-shaking work. CJS only if, after the npm scope is confirmed, it turns out consumers need it; the default proposal is ESM-first.
- Tests in v0: **Vitest** + **Testing Library** + an a11y check (**axe**, for example `@axe-core/react` / `vitest-axe`) on every interactive component (keyboard, roles, name). Visual regression (Playwright / Chromatic) is **not in the required v0 set**; we add it later.

## 2. Bundle size

The RAC reality: it is a monopackage. The full package on Bundlephobia (the version the service indexes): **967.5 kB** minified and **272.6 kB** min+gzip — that is the *entire* library, not what will ship in an app with correct tree-shaking. Source: [bundlephobia.com/package/react-aria-components](https://bundlephobia.com/package/react-aria-components). The package has `sideEffects: ["*.css"]` and subpath exports (`react-aria-components/Button`); see [release v1.17.0](https://react-aria.adobe.com/releases/v1-17-0).

Our own measurement (30 November 2026, Europe/Paris), **not invented figures**:

- `react-aria-components@1.22.1`, esbuild 0.28.2, `minify` + ESM, gzip level 9;
- `react` and `react-dom` are external (they are not included in the size);
- import through a subpath, except a control build of Button from the root entry.

| Build | minify | minify+gzip |
| --- | ---: | ---: |
| Button (`/Button`) | 36.7 kB | 12.8 kB (13073 B) |
| Button from the root `react-aria-components` | 36.7 kB | 12.8 kB (13066 B) |
| Link | 32.9 kB | 11.4 kB |
| TextField (with Label, Input, TextArea, FieldError) | 33.2 kB | 11.3 kB |
| Checkbox | 42.8 kB | 14.6 kB |
| Switch | 41.0 kB | 14.1 kB |
| RadioGroup + Radio | 51.6 kB | 17.3 kB |
| Tooltip | 37.1 kB | 13.5 kB |
| ProgressBar | 11.0 kB | 4.5 kB |
| Dialog (Dialog, DialogTrigger, Heading) | 25.2 kB | 9.1 kB |
| Modal + ModalOverlay | 55.4 kB | 18.7 kB |
| Dialog + Modal together | 66.9 kB | 22.5 kB |
| Popover | 68.3 kB | 23.3 kB |
| Breadcrumbs | 58.4 kB | 19.4 kB |
| Tabs | 98.9 kB | 30.9 kB |
| Menu (without a separate Button) | 150.4 kB | 48.1 kB |
| Select | 177.4 kB | 57.0 kB |
| Table | 197.0 kB | 56.8 kB |
| Combined set of v0 RAC primitives (Button, Link, TextField, Checkbox, RadioGroup, Switch, Select, Dialog, Popover, Tooltip, Menu, Tabs, Breadcrumbs, ProgressBar, Table) | 270.4 kB | 80.6 kB (82547 B) |

Important: the individual rows **must not be added together** — the shared RAC runtime overlaps. To estimate “all of v0”, look at the combined-build row (80.6 kB gzip without React and without our wrapper code and CSS). In this environment esbuild shook Button equally well from the subpath and from the barrel; the subpath is still proposed as a rule (better for tools without tree-shaking, and for tests).

**Working size-limit budgets in CI** (not explicitly confirmed) (they include RAC + our wrapper JS; React/React DOM remain external; CSS is separate, and we do not set a CSS limit yet — there is no measurement). The figures have headroom over the measurement and **need confirmation**:

- simple controls (Button, Link, TextField, Checkbox, Switch, Tooltip, ProgressBar, Dialog without Modal): ≤ 20 kB gzip per entry;
- RadioGroup, Breadcrumbs: ≤ 25 kB gzip;
- Popover, Dialog+Modal: ≤ 30 kB gzip;
- Tabs: ≤ 40 kB gzip;
- Select, Menu, Table: ≤ 70 kB gzip;
- a combined entry of all RAC-backed v0 components: ≤ 100 kB gzip.

Crossing a budget in CI is a red build, not a warning. Revisit the budgets after the first real wrapper builds if the headroom turns out too small or too large.

## 3. Render speed

Proposals:

- Theme and contrast are CSS variables only (`@theme` / custom properties). Switching light/dark/contrast must not re-render the component tree; it should only change a class/`data-theme` on the root.
- Do not memoize everything by default. `React.memo` only if profiling shows extra re-renders (expensive lists, Table, Menu). Stable callbacks where they actually enter children’s dependencies.
- Support controlled/uncontrolled as in RAC; do not duplicate state “just in case”.
- Animations are CSS (`transform` / `opacity`), without laying out in JS. Honour `prefers-reduced-motion`.
- Avoid layout thrash: do not read layout and immediately write styles in the same tick; do not animate `width`/`top` without need.
- Check: React Profiler in dev and a simple render benchmark of key components (Button, TextField, Table, Menu) are not required in the first commit, but we document the scenarios and run them before the v0 release.

## 4. Browsers and RTL

Official **Tailwind CSS v4.0** minimum ([compatibility](https://tailwindcss.com/docs/compatibility), [upgrade guide](https://tailwindcss.com/docs/upgrade-guide)):

- Chrome 111 (March 2023);
- Safari 16.4 (March 2023);
- Firefox 128 (July 2024).

v4.1 added fallbacks for some properties in older browsers, but “designed for” is still Safari 16.4+. If browsers below this floor are needed, Tailwind recommends staying on v3.4. The Goodlam DS stack is already recorded as Tailwind v4.

The v0 matrix is recorded: the official Tailwind floor + current Chrome/Edge (Chromium) and iOS Safari of the same line as Safari 16.4+. RTL is done with CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`), `dir` from the React Aria locale, and no separate “mirrored” themes.

**Decision.** — recorded (from Evgeny’s answer): for v0, “all browsers” = the official Tailwind v4 minimum (Chrome 111+, Safari 16.4+, Firefox 128+). Older browsers are not a target.

## 5. CI gates (proposal)

Every PR into core:

1. `tsc --noEmit` (strict);
2. Biome lint + format check;
3. Vitest + Testing Library + axe;
4. package build;
5. **size-limit** against the budgets above — fail on overflow;
6. checks for `any`, runtime CSS-in-JS, and imports from the RAC root barrel (if we adopt the subpath rule) — via a linter or a simple script.

Visual regression and a full perf benchmark are not v0 CI blockers; that stage comes later.
