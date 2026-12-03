# @goodlam/mcp

stdio MCP server for Goodlam DS. It reads the JSON source of truth in `@goodlam/spec` and serves tokens, role tokens, rules, anti-slop, reasoning, a layering / raw-value check, and stop-on-missing-data. It does not invent values.

This package is part of the open core. There is no publish or deploy in this stage.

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
| `get_tokens` | Tokens from the JSON, optionally filtered by `layer` (`base`, `role`, `component`) or path prefix |
| `get_roles` | Role-layer tokens only |
| `get_rules` | `rules.json`, or one rule by `id` |
| `get_anti_slop` | `anti-slop.json`, or one rule by `id` |
| `get_reasoning` | `reasoning.json` entries, by `id` or `component`. If nothing matches, the result is stop-on-missing-data |
| `check_violations` | Audit current component aliases, and optionally a proposed `alias` or `rawValue` |
| `stop_on_missing_data` | Look up a token, component, rule, anti-slop rule, or reasoning entry. If it is missing, returns `{ "stop": true, "reason": "missing-data", ... }` and no substitute |

Agents should treat `stop: true` as a hard stop: ask a human, do not invent the missing fact.

The same lookup functions are exported from `@goodlam/mcp` for tests and for the Agent Skill, which can also read the JSON files directly.
