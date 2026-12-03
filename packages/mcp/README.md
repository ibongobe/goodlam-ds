# @goodlam/mcp

stdio MCP server for Goodlam DS. It reads the JSON source of truth in `@goodlam/spec` and serves tokens, role tokens, rules, anti-slop, reasoning, a layering / raw-value check, and stop-on-missing-data. It does not invent values.

This package is part of the open core. It is prepared for npm (t46u) but not published yet; publishing waits for an explicit yes.

## Run

From the monorepo, after `pnpm install` and `pnpm --filter @goodlam/mcp build`:

```bash
node packages/mcp/dist/cli.js
```

The process waits on stdin. Logs go to stderr; stdout is the MCP JSON-RPC stream. An example Cursor / Claude MCP config:

```json
{
  "mcpServers": {
    "goodlam-ds": {
      "command": "node",
      "args": ["packages/mcp/dist/cli.js"]
    }
  }
}
```

(Run the command from the repository root, or pass an absolute path to `cli.js`.)

## Tools

| Tool | Purpose |
| --- | --- |
| `get_tokens` | Tokens from the JSON, optionally filtered by `layer` (`base`, `typography`, `role`, `component`) or path prefix. Paged: `detail` (`summary` default, or `full`), `limit` (default 100, max 500), `offset`; returns `total` and `nextOffset` |
| `get_roles` | Role-layer tokens only. Paged like `get_tokens` |
| `get_rules` | `rules.json`, or one rule by `id` |
| `get_anti_slop` | `anti-slop.json`, or one rule by `id` |
| `get_reasoning` | `reasoning.json` entries, by `id` or `component`. If nothing matches, the result is stop-on-missing-data |
| `get_component_rules` | One component's placement rules: the agent rules MD (`rules/<id>.rules.md`, source of truth for placement), its JSON mirror (`component-rules/<id>.rules.json`), and the `components.json` API contract. `include` selects parts |
| `list_components` | Component ids in `components.json`, with import path and whether a rules MD exists |
| `check_violations` | Audit current component aliases, and optionally a proposed `alias` or `rawValue` |
| `stop_on_missing_data` | Look up a token, component, rule, anti-slop rule, or reasoning entry. If it is missing, returns `{ "stop": true, "reason": "missing-data", ... }` and no substitute |

Agents should treat `stop: true` as a hard stop: ask a human, do not invent the missing fact.

The same lookup functions are exported from `@goodlam/mcp` for tests and for the Agent Skill, which can also read the JSON files directly.
