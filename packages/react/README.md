# @goodlam/react

The Goodlam DS React package (React 19, React Aria Components, Tailwind v4, tailwind-variants).

Currently only `Button` is implemented: 6 types (accent, primary, secondary, outline, danger, ghost) × 6 sizes (48, 44, 40, 36, 32, 28; default 48) × 7 states, styled only by the generated `--gd-button-*` variables. Placement rules for agents: `packages/spec/rules/button.rules.md`.

```ts
import { Button } from "@goodlam/react/button";
```
