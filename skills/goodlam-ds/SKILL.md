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
- [DESIGN.md](../../DESIGN.md)
- [AGENTS.md](../../AGENTS.md)

CSS and TypeScript in `packages/tokens/generated` are outputs. After a JSON change, run `pnpm --filter @goodlam/tokens generate`. Do not edit generated files by hand.

If the host has the Goodlam MCP server (`@goodlam/mcp`, stdio command `node packages/mcp/dist/cli.js`), use its tools instead of guessing: `get_tokens`, `get_roles`, `get_rules`, `get_anti_slop`, `get_reasoning`, `check_violations`, `stop_on_missing_data`.

## Stop on missing data

If a token, component contract, rule, or other fact is not in those files (or the MCP result has `"stop": true`), stop and ask. Do not invent a color, font, spacing, copy, state, or API.

This includes names that look obvious, such as `brand.color.hover` — that token was explicitly not added.

## Must

- In scenarios and screens use components or role tokens, never base primitives such as `color.green.500` directly. Component tokens may alias base or role; role aliases base.
- Use long, specific names and the `--gd-` CSS prefix (or the generated TypeScript map).
- Treat `accepted` rules as binding. Treat `proposal`, `draft`, `questionable`, `generated`, and `placeholder-mapped` as not final.
- Ask before adding a token, scale step, theme, or component variant.

## Must not

- Do not “fix” Figma values, questionable palette steps, or the high-contrast draft.
- Do not hard-code hex, px, or font families in component styles when a token exists — or in order to avoid creating a token you were not asked to add.
- Do not copy rules from the separate Antislop product.
- Do not push, publish, or deploy without an explicit yes.

## How to pick a token

1. Prefer a **component** token if the component already has one.
2. Otherwise use a **role** token (for example `text.color.default`, `brand.color.default`).
3. Do not reach into **base** from a component unless you are authoring a role token.
4. If the name you want does not exist, stop and ask.
