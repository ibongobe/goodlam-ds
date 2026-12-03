# 08 — MCP server and Agent Skill

Document for task 0.6. The basic MCP server and the Agent Skill both live in the open core (t18u). They read the same JSON source of truth and must not invent missing data.

## Packages and files

- `@goodlam/mcp` (`packages/mcp`) — official TypeScript MCP SDK (`@modelcontextprotocol/server`), served over stdio.
- `skills/goodlam-ds/SKILL.md` — Agent Skill instructions that point at the same JSON (and at the MCP tools when a host can call them).
- Principles: [DESIGN.md](../DESIGN.md), [AGENTS.md](../AGENTS.md).
- Catalog: `packages/spec/examples/anti-slop.json`.

## Behaviour

- Tools: `get_tokens`, `get_roles`, `get_rules`, `get_anti_slop`, `get_reasoning`, `get_component_rules`, `list_components`, `check_violations`, `stop_on_missing_data`. `get_component_rules` returns a component's agent rules MD (`rules/<id>.rules.md`, the source of truth for placement), its JSON mirror, and the API contract. `get_tokens` is paged (`detail`, `limit`, `offset`) and its `layer` filter accepts `typography`.
- A missing token, component, rule, or reasoning entry returns a structured stop (`reason: "missing-data"`). The server does not invent a color, name, or rationale.
- `check_violations` can flag a component alias to a base token and a raw hex / px value. It does not rewrite tokens.
- `reasoning.json` is still an example/proposal draft. If nothing matches a query, the tool stops rather than fabricating a justification.

## How to run

Build, then start the stdio server from the repository root:

```bash
pnpm --filter @goodlam/mcp build
node packages/mcp/dist/cli.js
```

Details and a host config example are in [packages/mcp/README.md](../packages/mcp/README.md). The showcase page is `/docs/mcp`.
