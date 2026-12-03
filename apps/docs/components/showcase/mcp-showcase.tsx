import { Badge, ShowcaseSection } from "./ui";

const TOOLS = [
  {
    name: "get_tokens",
    body: "Tokens from the JSON, optionally filtered by layer or path prefix.",
  },
  {
    name: "get_roles",
    body: "Role-layer tokens only. Components should use these, not base primitives.",
  },
  {
    name: "get_rules",
    body: "rules.json, or one rule by id.",
  },
  {
    name: "get_anti_slop",
    body: "anti-slop.json, or one rule by id. proposal is not binding.",
  },
  {
    name: "get_reasoning",
    body: "reasoning.json by id or component. If nothing matches, the result is a stop.",
  },
  {
    name: "check_violations",
    body: "Audit component aliases to base, and an optional proposed alias or raw value.",
  },
  {
    name: "stop_on_missing_data",
    body: "Look up a token, component, rule, anti-slop rule, or reasoning entry. Missing data returns stop: true — do not invent a substitute.",
  },
];

export function McpShowcase() {
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Both the MCP server (@goodlam/mcp, official TypeScript SDK, stdio) and
        the Agent Skill (skills/goodlam-ds/SKILL.md) live in core. They read the
        same JSON and must not invent missing data. How to run the server is in
        docs/08-mcp-and-skill.md and packages/mcp/README.md.
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="ok">MCP</Badge>
        <Badge tone="ok">Agent Skill</Badge>
        <Badge>stdio</Badge>
      </div>
      <div className="space-y-3">
        {TOOLS.map((tool) => (
          <article
            key={tool.name}
            className="rounded-[var(--gd-radius-8)] p-4"
            style={{ background: "var(--gd-background-color-index-2)" }}
          >
            <div className="mb-2">
              <code className="text-xs">{tool.name}</code>
            </div>
            <p className="text-sm">{tool.body}</p>
          </article>
        ))}
      </div>
    </ShowcaseSection>
  );
}
