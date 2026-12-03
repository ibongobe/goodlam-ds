import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  type Catalog,
  type CatalogKind,
  checkViolations,
  findReasoning,
  listTokens,
  loadCatalog,
  resolveOrStop,
  type TokenLayer,
} from "./catalog";

const layerSchema = z.enum(["base", "role", "component"]);
const kindSchema = z.enum([
  "token",
  "component",
  "rule",
  "anti-slop",
  "reasoning",
]);

function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

export const TOOL_NAMES = [
  "get_tokens",
  "get_roles",
  "get_rules",
  "get_anti_slop",
  "get_reasoning",
  "check_violations",
  "stop_on_missing_data",
] as const;

export function createServer(catalog: Catalog = loadCatalog()): McpServer {
  const server = new McpServer({
    name: "goodlam-ds",
    version: "0.0.0",
  });

  const readOnly = {
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
  };

  server.registerTool(
    "get_tokens",
    {
      description:
        "Return Goodlam DS tokens from the JSON source of truth. Optionally filter by layer (base, role, component) or token path prefix.",
      inputSchema: z.object({
        layer: layerSchema.optional(),
        path: z
          .string()
          .optional()
          .describe("Exact token path or prefix, for example brand.color"),
      }),
      ...readOnly,
    },
    async ({ layer, path }) =>
      jsonResult({
        tokens: listTokens(catalog, layer as TokenLayer | undefined, path),
      }),
  );

  server.registerTool(
    "get_roles",
    {
      description:
        "Return role-layer (semantic) tokens. Components should use these, not base primitives.",
      inputSchema: z.object({
        path: z.string().optional().describe("Exact token path or prefix"),
      }),
      ...readOnly,
    },
    async ({ path }) =>
      jsonResult({ tokens: listTokens(catalog, "role", path) }),
  );

  server.registerTool(
    "get_rules",
    {
      description:
        "Return accepted design-system rules from rules.json, or one rule by id.",
      inputSchema: z.object({
        id: z.string().optional(),
      }),
      ...readOnly,
    },
    async ({ id }) => {
      if (id) return jsonResult(resolveOrStop(catalog, "rule", id));
      return jsonResult({ rules: catalog.rules });
    },
  );

  server.registerTool(
    "get_anti_slop",
    {
      description:
        "Return the token-level anti-slop catalog, or one rule by id. Rules with status proposal are not binding.",
      inputSchema: z.object({
        id: z.string().optional(),
      }),
      ...readOnly,
    },
    async ({ id }) => {
      if (id) return jsonResult(resolveOrStop(catalog, "anti-slop", id));
      return jsonResult({ rules: catalog.antiSlop });
    },
  );

  server.registerTool(
    "get_reasoning",
    {
      description:
        "Return reasoning entries from reasoning.json, optionally by id or by component. If nothing matches, the result is stop-on-missing-data — do not invent a rationale.",
      inputSchema: z.object({
        id: z.string().optional(),
        component: z
          .string()
          .optional()
          .describe("Component id, for example button"),
      }),
      ...readOnly,
    },
    async ({ id, component }) => {
      if (id && !component)
        return jsonResult(resolveOrStop(catalog, "reasoning", id));
      const entries = findReasoning(catalog, { id, component });
      if ((id || component) && entries.length === 0) {
        return jsonResult(
          resolveOrStop(
            catalog,
            "reasoning",
            id ?? `component:${component ?? ""}`,
          ),
        );
      }
      return jsonResult({ entries });
    },
  );

  server.registerTool(
    "check_violations",
    {
      description:
        "Check current component tokens, and an optional proposed alias or raw value, against accepted anti-slop and layering rules (components alias base or role; scenarios use components or role, never base). With `group`, check a button group against the STRICT rules in component-rules/button.rules.json (one emphasis per group, emphasis companions, single supporting style, same size, gap token by size, one danger, one loading, icon-only needs aria-label). Does not invent a fix.",
      inputSchema: z.object({
        tokenPath: z.string().optional(),
        alias: z
          .string()
          .optional()
          .describe(
            "Proposed alias, for example brand.color.default or {color.green.500}",
          ),
        rawValue: z
          .string()
          .optional()
          .describe("A raw CSS value to check, for example #00ff00 or 16px"),
        scope: z
          .enum(["scenario", "component"])
          .optional()
          .describe(
            "scenario: a screen or scenario using a token. Base tokens are reported (scenarios-must-not-use-base). component: a component token definition, which may alias base or role.",
          ),
        group: z
          .object({
            buttons: z
              .array(
                z.object({
                  variant: z
                    .string()
                    .describe(
                      "primary, accent, secondary, outline, danger, or ghost",
                    ),
                  size: z.string().describe("48, 44, 40, 36, 32, or 28"),
                  state: z
                    .string()
                    .optional()
                    .describe("for example loading or disabled"),
                  iconOnly: z.boolean().optional(),
                  ariaLabel: z.string().optional(),
                  label: z.string().optional(),
                }),
              )
              .min(1),
            gap: z
              .union([z.string(), z.number()])
              .optional()
              .describe("Gap token, for example {button.group.gap.40}, or px"),
          })
          .optional()
          .describe(
            "A button group to check against the STRICT button group rules",
          ),
      }),
      ...readOnly,
    },
    async ({ tokenPath, alias, rawValue, scope, group }) =>
      jsonResult(
        checkViolations(catalog, { tokenPath, alias, rawValue, scope, group }),
      ),
  );

  server.registerTool(
    "stop_on_missing_data",
    {
      description:
        "Look up a token, component, rule, anti-slop rule, or reasoning entry by id. If it is missing, return a stop result and do not invent a substitute.",
      inputSchema: z.object({
        type: kindSchema,
        id: z.string(),
      }),
      ...readOnly,
    },
    async ({ type, id }) =>
      jsonResult(resolveOrStop(catalog, type as CatalogKind, id)),
  );

  return server;
}
