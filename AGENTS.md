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

CSS and TypeScript in `@goodlam/tokens/generated` are outputs. After a JSON change, run `pnpm --filter @goodlam/tokens generate`. Do not edit generated files by hand.

When a host can call MCP, use `@goodlam/mcp` (stdio: `node packages/mcp/dist/cli.js`). Tools: `get_tokens`, `get_roles`, `get_rules`, `get_anti_slop`, `get_reasoning`, `check_violations`, `stop_on_missing_data`. A result with `"stop": true` means stop and ask. The Agent Skill at `skills/goodlam-ds/SKILL.md` reads the same JSON or those tools. Details are in [docs/08-mcp-and-skill.md](docs/08-mcp-and-skill.md).

## Stop on missing data

If a token, component contract, rule, or other fact is not in the source of truth, **stop and ask**. Do not invent a color, font, spacing, copy, state, or API. This is a standing product rule, not a style preference.

The same applies to drafts and marks: `draft`, `questionable`, `generated`, and `placeholder-mapped` are not invitations to finish the value.

## Must

- Read the JSON (or a Goodlam MCP / skill that reads it) before choosing a token or a component variant.
- Scenarios and screens use components or role tokens only, never base tokens directly (decision 2026-12-03, t27u/t28u). Reference tokens as CSS variables with the `--gd-` prefix, or through the generated TypeScript map.
- Keep layering: role aliases base or typography; component tokens alias base, role, or typography and never hold raw values; scenarios and screens consume only components or role.
- Follow `rules.json` and `anti-slop.json`. Rules with status `accepted` are binding. Rules with status `proposal` need confirmation before you treat them as required.
- Ask before adding a token, a scale step, a theme, or a component variant that is not already specified.
- After token or schema changes, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm validate`, `pnpm build`, and `pnpm size`.
- Leave push, remotes, npm publish, and docs deploy until Evgeny gives an explicit yes.

## Must not

- Do not invent missing tokens or “improve” Figma values, questionable colors, or the high-contrast draft.
- Do not hard-code hex, px, or font families in component styles when a token exists — or in order to avoid creating a token you were not asked to add.
- Do not alias component tokens to base primitives (`color.green.500` and the like). Use `brand.color.default` and other role tokens.
- Do not add decorative UI, extra states, or lorem-ipsum content that is not in `components.json`.
- Do not copy rules from the separate Antislop product.
- Do not change license, pricing, or public-repo decisions.
- Do not put `var()` into CSS media queries for breakpoints; `@theme --breakpoint-*` values must be static lengths that match the tokens.

## How to pick a token

1. Prefer a **component** token if the component already has one (for example `button.accent.background.color.default`).
2. Otherwise use a **role** token (for example `text.color.default`, `background.color.default`).
3. Do not reach into **base** from a component (`color.green.500`, `size.12`) unless you are authoring a role token.
4. If the name you want does not exist, stop and ask. Do not invent `brand.color.hover` or extra border-width steps.

## Checks

Anti-slop and layering are also enforced where a machine can do it today: `pnpm validate` rejects a component alias to base, and contrast pairs are tested in `@goodlam/tokens`. Those checks do not replace the stop-on-missing-data rule.
