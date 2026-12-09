import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * Agent-readable markdown for the docs pages. The HTML pages render React
 * showcases, so the processed MDX only contains tags such as `<ButtonShowcase />`.
 * These helpers append the real source-of-truth text (agent rules MD, rule
 * catalogs, AGENTS.md, DESIGN.md, MCP README, skill) to the markdown export.
 */

function repoRoot(): string {
  let dir = process.cwd();
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    const parent = dirname(dir);
    if (parent === dir)
      throw new Error(`repo root not found from ${process.cwd()}`);
    dir = parent;
  }
}

function repoFile(rel: string): string {
  return readFileSync(join(repoRoot(), rel), "utf8");
}

type Json = Record<string, unknown>;

function readJson(rel: string): Json {
  return JSON.parse(repoFile(rel)) as Json;
}

function stripFrontmatter(md: string): string {
  return md.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
}

/** Shift headings down so included documents nest under the page title. */
function demoteHeadings(md: string, by = 1): string {
  let inFence = false;
  return md
    .split("\n")
    .map((line) => {
      if (/^\s*```/.test(line)) inFence = !inFence;
      if (!inFence && /^#{1,6} /.test(line)) return `${"#".repeat(by)}${line}`;
      return line;
    })
    .join("\n");
}

function asArray(value: unknown): Json[] {
  return Array.isArray(value)
    ? (value.filter((v) => typeof v === "object" && v !== null) as Json[])
    : [];
}

function ruleList(rules: Json[]): string {
  return rules
    .map((r) => {
      const meta = [r.status, r.severity].filter(Boolean).join(", ");
      const notes = typeof r.notes === "string" ? ` ${r.notes}` : "";
      return `- \`${r.id}\`${meta ? ` (${meta})` : ""}: ${r.summary ?? ""}${notes}`;
    })
    .join("\n");
}

function walkTokens(
  node: unknown,
  parts: string[],
  out: Array<{ path: string; value: string; description?: string }>,
) {
  if (typeof node !== "object" || node === null) return;
  const obj = node as Json;
  if (Object.hasOwn(obj, "$value")) {
    const v = obj.$value;
    let value: string;
    if (typeof v === "string" || typeof v === "number") value = String(v);
    else if (typeof v === "object" && v !== null && "hex" in (v as Json))
      value = String((v as Json).hex);
    else if (typeof v === "object" && v !== null && "value" in (v as Json)) {
      const d = v as Json;
      value = `${d.value}${typeof d.unit === "string" ? d.unit : ""}`;
    } else value = JSON.stringify(v);
    out.push({
      path: parts.join("."),
      value,
      description:
        typeof obj.$description === "string" ? obj.$description : undefined,
    });
    return;
  }
  for (const [k, child] of Object.entries(obj)) {
    if (k.startsWith("$")) continue;
    walkTokens(child, [...parts, k], out);
  }
}

function tokenTable(files: string[]): string {
  const rows: Array<{ path: string; value: string; description?: string }> = [];
  for (const f of files) walkTokens(readJson(f), [], rows);
  return [
    "| Token | Value / alias | Description |",
    "| --- | --- | --- |",
    ...rows.map(
      (r) =>
        `| \`${r.path}\` | \`${r.value.replace(/\|/g, "\\|")}\` | ${(r.description ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ")} |`,
    ),
  ].join("\n");
}

const T = "packages/spec/examples/tokens";

/** Drop a leading H1 (the page title already names the document). */
function dropLeadingH1(md: string): string {
  return md.replace(/^# [^\n]*\n+/, "");
}

function componentRulesMd(id: string): string {
  return demoteHeadings(
    dropLeadingH1(
      stripFrontmatter(repoFile(`packages/spec/rules/${id}.rules.md`)),
    ),
  );
}

function buttonRulesMd(): string {
  return componentRulesMd("button");
}

function rulesJsonList(): string {
  const doc = readJson("packages/spec/examples/rules.json");
  return ruleList(asArray(doc.rules));
}

/** Primitives with a rules MD (Label, Badge, Checkbox, Radio, Switch, Avatar, Hotkey, ListItem, Popover, Select, Multiselect, Tabs, Tooltip). */
const PRIMITIVES: Array<[id: string, name: string]> = [
  ["label", "Label"],
  ["badge", "Badge"],
  ["checkbox", "Checkbox"],
  ["radio", "Radio"],
  ["switch", "Switch"],
  ["avatar", "Avatar"],
  ["avatar-group", "AvatarGroup"],
  ["hotkey", "Hotkey"],
  ["list-item", "ListItem"],
  ["popover", "Popover"],
  ["select", "Select"],
  ["multiselect", "Multiselect"],
  ["tabs", "Tabs"],
  ["tooltip", "Tooltip"],
];

const PAGE_EXTRAS: Record<string, () => string> = {
  ...Object.fromEntries(
    PRIMITIVES.map(([id, name]) => [
      `/docs/${id}`,
      () => `## ${name} rules for agents\n\n${componentRulesMd(id)}`,
    ]),
  ),
  "/docs": () =>
    [
      "## For agents",
      "",
      "- Agent guide: `AGENTS.md` (repository root).",
      "- Agent Skill: `skills/goodlam-ds/SKILL.md`.",
      "- MCP server: `@goodlam/mcp` (stdio). Tools: `get_tokens`, `get_roles`, `get_rules`, `get_anti_slop`, `get_reasoning`, `get_component_rules`, `list_components`, `check_violations`, `stop_on_missing_data`.",
      "- Button placement rules for agents (source of truth): [/rules/button.rules.md](/rules/button.rules.md) (JSON mirror: [/rules/button.rules.json](/rules/button.rules.json)).",
      "- TextField rules for agents (source of truth): [/rules/text-field.rules.md](/rules/text-field.rules.md) (JSON mirror: [/rules/text-field.rules.json](/rules/text-field.rules.json)).",
      "- Textarea rules for agents (source of truth): [/rules/text-area.rules.md](/rules/text-area.rules.md) (JSON mirror: [/rules/text-area.rules.json](/rules/text-area.rules.json)).",
      "- Form layout rules for agents (source of truth): [/rules/form-layout.rules.md](/rules/form-layout.rules.md) (JSON mirror: [/rules/form-layout.rules.json](/rules/form-layout.rules.json)).",
      "- App layout rules for agents (proposals): [/rules/layout.rules.md](/rules/layout.rules.md) (JSON mirror: [/rules/layout.rules.json](/rules/layout.rules.json)).",
      ...PRIMITIVES.map(
        ([id, name]) =>
          `- ${name} rules for agents (source of truth): [/rules/${id}.rules.md](/rules/${id}.rules.md) (JSON mirror: [/rules/${id}.rules.json](/rules/${id}.rules.json)).`,
      ),
    ].join("\n"),
  "/docs/avatar": () =>
    `## Avatar rules for agents\n\n${componentRulesMd("avatar")}\n\n## AvatarGroup rules for agents\n\n${componentRulesMd("avatar-group")}`,
  "/docs/button": () => `## Button rules for agents\n\n${buttonRulesMd()}`,
  "/docs/button-rules": () =>
    `## Button rules for agents\n\n${buttonRulesMd()}`,
  "/docs/text-field": () =>
    `## TextField rules for agents\n\n${componentRulesMd("text-field")}`,
  "/docs/textarea": () =>
    `## Textarea rules for agents\n\n${componentRulesMd("text-area")}`,
  "/docs/form-layout": () =>
    `## Form layout rules for agents\n\n${componentRulesMd("form-layout")}`,
  "/docs/layouts": () =>
    `## App layout rules for agents\n\n${componentRulesMd("layout")}`,
  "/docs/agents": () =>
    `## AGENTS.md\n\n${demoteHeadings(dropLeadingH1(stripFrontmatter(repoFile("AGENTS.md"))))}`,
  "/docs/principles": () =>
    `## DESIGN.md\n\n${demoteHeadings(dropLeadingH1(stripFrontmatter(repoFile("DESIGN.md"))))}\n\n## System rules (rules.json)\n\n${rulesJsonList()}`,
  "/docs/mcp": () =>
    `## MCP README\n\n${demoteHeadings(dropLeadingH1(stripFrontmatter(repoFile("packages/mcp/README.md"))))}\n\n## Agent Skill\n\n${demoteHeadings(dropLeadingH1(stripFrontmatter(repoFile("skills/goodlam-ds/SKILL.md"))))}`,
  "/docs/anti-slop": () =>
    `## Anti-slop rules\n\n${ruleList(asArray(readJson("packages/spec/examples/anti-slop.json").rules))}`,
  "/docs/color": () =>
    `## Base color tokens\n\n${tokenTable([`${T}/base.tokens.json`])}`,
  "/docs/size": () =>
    `## Size tokens\n\n${tokenTable([`${T}/base.tokens.json`])}`,
  "/docs/radius": () =>
    `## Radius tokens\n\n${tokenTable([`${T}/base.tokens.json`])}`,
  "/docs/border": () =>
    `## Border-width tokens\n\n${tokenTable([`${T}/base.tokens.json`])}`,
  "/docs/opacity": () =>
    `## Opacity tokens\n\n${tokenTable([`${T}/base.tokens.json`])}`,
  "/docs/shadow": () =>
    `## Shadow tokens\n\n${tokenTable([`${T}/base.tokens.json`])}`,
  "/docs/modes": () => {
    const manifest = readJson("packages/spec/examples/tokens.json");
    return `## Themes and modes (tokens.json manifest)\n\n\`\`\`json\n${JSON.stringify(
      { axes: manifest.axes, themes: manifest.themes },
      null,
      2,
    )}\n\`\`\``;
  },
  "/docs/typography": () =>
    `## Typography tokens\n\n${tokenTable([`${T}/typography.tokens.json`])}\n\n## Typography rules\n\n${ruleList(
      asArray(readJson("packages/spec/examples/rules.json").rules).filter((r) =>
        String(r.id).startsWith("typography-"),
      ),
    )}`,
};

/** Pages whose token tables should be narrowed to one base group. */
const TOKEN_GROUP: Record<string, string[]> = {
  "/docs/color": ["color."],
  "/docs/size": ["size."],
  "/docs/radius": ["radius."],
  "/docs/border": ["border-width."],
  "/docs/opacity": ["opacity."],
  "/docs/shadow": ["shadow."],
};

export function pageMarkdownExtra(url: string): string | null {
  const extra = PAGE_EXTRAS[url];
  if (!extra) return null;
  let text = extra();
  const groups = TOKEN_GROUP[url];
  if (groups) {
    text = text
      .split("\n")
      .filter(
        (line) =>
          !line.startsWith("| `") ||
          groups.some((g) => line.startsWith(`| \`${g}`)),
      )
      .join("\n");
  }
  return text;
}

// Processed MDX keeps only short placeholder tags for React showcases
// (`<ButtonShowcase />`, `<n />`, `<i />`). They carry no text for agents.
const SHOWCASE_TAG = /^<[A-Za-z][A-Za-z]*\s*\/>\s*$/gm;

export function withAgentText(url: string, processed: string): string {
  const extra = pageMarkdownExtra(url);
  const body = processed.replace(SHOWCASE_TAG, "").trim();
  return extra ? `${body}${body ? "\n\n" : ""}${extra}` : body;
}

export function llmsIndexExtras(): string {
  return [
    "",
    "## Rules and agent files",
    "",
    "- [Button rules for agents (.md)](/rules/button.rules.md): source of truth for Button placement rules — when to use, allowed, forbidden (STRICT), recommendations, anti-patterns",
    "- [Button rules machine mirror (.json)](/rules/button.rules.json): used by MCP `check_violations`",
    "- [TextField rules for agents (.md)](/rules/text-field.rules.md): source of truth for TextField usage rules — when to use, allowed, forbidden (STRICT), recommendations, anti-patterns",
    "- [TextField rules machine mirror (.json)](/rules/text-field.rules.json): used by MCP `check_violations`",
    "- [Textarea rules for agents (.md)](/rules/text-area.rules.md): source of truth for Textarea usage rules — when to use, allowed, forbidden (STRICT), recommendations, anti-patterns",
    "- [Textarea rules machine mirror (.json)](/rules/text-area.rules.json): used by MCP `check_violations`",
    "- [Form layout rules for agents (.md)](/rules/form-layout.rules.md): source of truth for how inputs, text and buttons are laid out in forms — accepted 16 px vertical gap, proposals, rules, anti-patterns",
    "- [Form layout rules machine mirror (.json)](/rules/form-layout.rules.json): used by MCP `check_violations`",
    "- [App layout rules for agents (.md)](/rules/layout.rules.md): breakpoints, grid, sidebar, header, kanban, dashboard and table reflow, touch targets, styles and density (proposals)",
    "- [App layout rules machine mirror (.json)](/rules/layout.rules.json): used by MCP `check_violations` (`layout` input)",
    ...PRIMITIVES.flatMap(([id, name]) => [
      `- [${name} rules for agents (.md)](/rules/${id}.rules.md): source of truth for ${name} usage rules`,
      `- [${name} rules machine mirror (.json)](/rules/${id}.rules.json): used by MCP \`check_violations\``,
    ]),
    "- [Full text of all pages](/llms-full.txt)",
    "",
  ].join("\n");
}
