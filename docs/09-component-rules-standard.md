# 09 — Component rules standard

**Status: PROPOSAL.** Written 3 December 2026 (Europe/Moscow) for Stage 2, after Evgeny asked for per-component usage rules and prohibitions (t23u). This is not an accepted decision. Do not wire the draft schema into `validate.mjs`, MCP, or the Fumadocs build until Evgeny accepts it.

The goal is to keep agents and humans consistent, and to make anti-slop enforceable at the component level, without inventing variants, sizes, or visuals before Figma is ready.

## Why a file per component

Global catalogs already exist: `rules.json` (scales, pairings, layers, contrast) and `anti-slop.json` (system-wide prohibitions). `components.json` already describes structure: anatomy, variants, states, token bindings, and accessibility.

That is not enough once components are built. An agent still needs to know when to use Button versus Link, what content is allowed in EmptyState, and which decorations are forbidden. Evgeny’s request was a usage-and-prohibitions file for each component. That helps if the file is JSON (source of truth), validated, referenced from MCP, and rendered into a docs page — not if it is a free-form markdown note that can drift from the code.

## What stays where

Do not duplicate structural facts.

| Concern | Source of truth | Notes |
| --- | --- | --- |
| Anatomy, variants, states, token bindings, RAC primitive, a11y contract | `packages/spec/examples/components.json` (existing schema) | Variants and sizes are taken from Evgeny’s Figma. Do not pre-invent `sm` / `md` / `lg` or other axes. |
| System rules (layers, typography pairings, modes, contrast) | `packages/spec/examples/rules.json` | Component files may cite rule ids; they do not copy the rule text. |
| System anti-slop | `packages/spec/examples/anti-slop.json` | Component files cite accepted ids (for example `no-decoration-without-binding`, `no-generic-lorem-in-states`) and say how the rule applies here. |
| Usage, when not to use, content rules, do / don’t, component-specific prohibitions, agent instructions | One file per component, proposed path `packages/spec/examples/component-rules/<id>.rules.json` | Validated by the draft schema below. |
| Generated docs page | Fumadocs output, not the source | Built from `components.json` + the component rules file. |
| React implementation | `@goodlam/react`, only after Evgeny says the Figma for that component is ready | Tokens in the components layer alias role, never base. |

`components.json` is not replaced. The rules file points at a `componentId` that must already exist (or be added in the same change) in `components.json`.

## Proposed file shape

Draft schema (not registered in validation): [`packages/spec/schemas/drafts/component-rules.schema.json`](../packages/spec/schemas/drafts/component-rules.schema.json).

Each file is one component. Required sections:

- `meta` — `documentType: "component-rules"`, `status` (`proposal` until accepted), `version`, `notes`. Example or proposal entries must be labelled as such, same as the other catalogs.
- `componentId` — kebab-case id matching `components.json`.
- `purpose` — short summary and `whenToUse`.
- `whenNotToUse` — cases plus, when known, a `useInstead` component id. If the alternative is not in the approved v0 set, say so and stop; do not invent a substitute.
- `contentRules` — allowed and forbidden content (labels, titles, descriptions, icons, invented data).
- `do` / `dont` — short, testable bullets for authors and agents.
- `antiSlop` — references to ids in `anti-slop.json`, with `howItApplies` for this component.
- `prohibitions` — component-specific bans, each with `id`, `status`, `severity`, and `summary`. Ids should be prefixed with the component id (for example `button-no-…`) so they do not collide with the global catalog.
- `agentInstructions` — `must`, `mustNot`, and `stopWhen` (missing Figma, missing tokens, missing copy, or an unconfirmed variant). `"stop": true` remains the standing product rule: do not invent.
- `docs` — intended Fumadocs path, for example `/docs/components/button`.

The generated docs page also includes, from `components.json`, anatomy, variants / sizes / states, token bindings (role or components layer only), and the RAC accessibility contract. Those blocks are not repeated in the rules file.

No filled example is checked in for Button or any other component: the current Button entry is still a placeholder, and usage rules would be invented. After this standard is accepted and Figma for a component is ready, the first real file is written as part of that component’s Stage 2 card.

## Validation and MCP (after acceptance only)

Proposal, not implemented:

- Register the schema in `@goodlam/spec` and require one rules file per accepted component.
- Check that `componentId` exists, that `antiSlop[].id` and cited `rules.json` ids exist, that `useInstead` ids exist, and that token bindings in `components.json` still alias role or components, never base.
- Expose the file through MCP (for example `get_component_rules`) and through `check_violations` / `stop_on_missing_data`. A missing rules file for a component being implemented is missing data, not a cue to improvise.
- Generate the Fumadocs page from the JSON. Do not hand-edit the generated page.

## Figma dependency

Components are coded only from Evgeny’s Figma, and only when he says that component is ready. The rules file may be drafted from the same Figma (purpose, anatomy names, variants, content) in the same card, but values, axes, and visuals are not guessed in advance. Intake follows [06 — How to set Figma up so it matches the JSON](06-figma-to-json-guide.md): variant property names match the JSON; JSON stays primary on a conflict.

## Open on this proposal

- Accept this standard and the draft schema as written?
- One file per component, as above, versus extending `components.json` with the same fields?
- Priority order for writing the first files is a Stage 2 question, not decided here.
