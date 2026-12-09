import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  type Catalog,
  type CatalogKind,
  type ComponentRulesResult,
  checkViolations,
  findComponent,
  findReasoning,
  getComponentRules,
  listComponentIds,
  listTokens,
  loadCatalog,
  resolveOrStop,
  type TokenLayer,
  type TokenRecord,
} from "./catalog";

const layerSchema = z.enum(["base", "typography", "role", "component"]);
const kindSchema = z.enum([
  "token",
  "component",
  "rule",
  "anti-slop",
  "reasoning",
]);

function summarizeToken(token: TokenRecord, full: boolean) {
  if (full) return token;
  return {
    path: token.path,
    layer: token.layer,
    type: token.type,
    value: token.value,
  };
}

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
  "get_component_rules",
  "list_components",
  "check_violations",
  "stop_on_missing_data",
] as const;

export function createServer(catalog: Catalog = loadCatalog()): McpServer {
  const server = new McpServer({
    name: "goodlam-ds",
    version: "0.1.0",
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
        'Return Goodlam DS tokens from the JSON source of truth. Filter by layer (base, typography, role, component) or token path prefix. Responses are paged: `detail: "summary"` (default) returns path, layer, type and alias/value only; `detail: "full"` adds description and extensions. Use `limit` (default 100, max 500) and `offset` to page; the result includes `total` and `nextOffset`.',
      inputSchema: z.object({
        layer: layerSchema.optional(),
        path: z
          .string()
          .optional()
          .describe("Exact token path or prefix, for example brand.color"),
        detail: z
          .enum(["summary", "full"])
          .optional()
          .describe(
            "summary (default): compact records. full: include description and extensions.",
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(500)
          .optional()
          .describe("Page size, default 100, max 500"),
        offset: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe(
            "Start index, default 0. Use nextOffset from the previous page.",
          ),
      }),
      ...readOnly,
    },
    async ({ layer, path, detail, limit, offset }) => {
      const all = listTokens(catalog, layer as TokenLayer | undefined, path);
      const start = offset ?? 0;
      const size = limit ?? 100;
      const page = all.slice(start, start + size);
      const full = detail === "full";
      return jsonResult({
        total: all.length,
        offset: start,
        limit: size,
        nextOffset: start + size < all.length ? start + size : null,
        detail: full ? "full" : "summary",
        tokens: page.map((token) => summarizeToken(token, full)),
      });
    },
  );

  server.registerTool(
    "get_roles",
    {
      description:
        "Return role-layer (semantic) tokens. Scenarios and screens use these or components, not base primitives. Paged like get_tokens (detail, limit, offset).",
      inputSchema: z.object({
        path: z.string().optional().describe("Exact token path or prefix"),
        detail: z.enum(["summary", "full"]).optional(),
        limit: z.number().int().min(1).max(500).optional(),
        offset: z.number().int().min(0).optional(),
      }),
      ...readOnly,
    },
    async ({ path, detail, limit, offset }) => {
      const all = listTokens(catalog, "role", path);
      const start = offset ?? 0;
      const size = limit ?? 100;
      const page = all.slice(start, start + size);
      const full = detail === "full";
      return jsonResult({
        total: all.length,
        offset: start,
        limit: size,
        nextOffset: start + size < all.length ? start + size : null,
        detail: full ? "full" : "summary",
        tokens: page.map((token) => summarizeToken(token, full)),
      });
    },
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
    "get_component_rules",
    {
      description:
        "Return one component's (or the form-layout pattern's) placement rules and API contract: the agent rules MD (packages/spec/rules/<id>.rules.md, the source of truth for placement: when to use, allowed, forbidden STRICT, recommendations, anti-patterns), its machine JSON mirror (component-rules/<id>.rules.json), the components.json entry (anatomy, variants and defaults, states, token bindings, a11y, package import), and for Button and TextField the shared size table (sizeScale: size -> text -> icon -> padding -> radius). Use `include` to return only some parts. Unknown component: stop-on-missing-data with the list of known components.",
      inputSchema: z.object({
        component: z.string().describe("Component id, for example button"),
        include: z
          .array(z.enum(["markdown", "json", "api"]))
          .optional()
          .describe("Parts to return. Default: all three."),
      }),
      ...readOnly,
    },
    async ({ component, include }) => {
      const result: ComponentRulesResult = getComponentRules(
        catalog,
        component,
      );
      if (result.stop || !include) return jsonResult(result);
      const want = new Set(include);
      return jsonResult({
        ...result,
        rulesMarkdown: want.has("markdown") ? result.rulesMarkdown : undefined,
        rulesJson: want.has("json") ? result.rulesJson : undefined,
        api: want.has("api") ? result.api : undefined,
      });
    },
  );

  server.registerTool(
    "list_components",
    {
      description:
        "List the component ids in components.json, with package import and whether an agent rules MD exists.",
      inputSchema: z.object({}),
      ...readOnly,
    },
    async () =>
      jsonResult({
        components: listComponentIds(catalog).map((id) => {
          const c = findComponent(catalog, id) as
            | Record<string, unknown>
            | undefined;
          return {
            id,
            name: c?.name,
            status: c?.status,
            import: c?.import,
            rulesMarkdown: catalog.componentRulesMd[id]
              ? `packages/spec/rules/${id}.rules.md`
              : null,
            rulesJson: catalog.componentRules[id]
              ? `packages/spec/examples/component-rules/${id}.rules.json`
              : null,
          };
        }),
      }),
  );

  server.registerTool(
    "check_violations",
    {
      description:
        "Check current component tokens, and an optional proposed alias or raw value, against accepted anti-slop and layering rules (components alias base or role; scenarios use components or role, never base). With `group`, check a button group against the STRICT rules in component-rules/button.rules.json (one emphasis per group, emphasis companions, single supporting style, same size, gap token by size, one danger, one loading). Icon-only buttons are allowed. With `textField`, check a TextField against the STRICT rules in component-rules/text-field.rules.json (designed sizes 48-28, icon size follows text, same size in a form row). Buttons in `group` may pass iconSize (button-icon-size-follows-text). With `formLayout`, check the gaps of a vertical form (16 px between inputs and text, form.gap.vertical), a horizontal row (input + button: button group gap; input + text: at least 16 px), the actions and section gaps (32 px) and the row alignment (button to the field box, STRICT). With `layout`, check an app screen against the layout rules (breakpoints 768/1024/1280, 4/8/12 columns and density gutters, sidebar expanded/rail/drawer, 44 px touch targets on phones, one control size per row, one layout style, tables as lists on phones, no faked high contrast; proposals, so warnings). With `component`, check a primitive (Label, Badge, Checkbox, Radio, Switch, Avatar, AvatarGroup) against its STRICT rules: designed variant values, no style overrides, group item limits. Does not invent a fix.",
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
                  label: z.string().optional(),
                  iconSize: z
                    .number()
                    .optional()
                    .describe("Icon size used, px; must match the size"),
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
        textField: z
          .object({
            size: z
              .string()
              .optional()
              .describe("TextField size: 48, 44, 40, 36, 32, or 28"),
            height: z
              .union([z.string(), z.number()])
              .optional()
              .describe("Any custom height applied to the field, px or CSS"),
            iconSize: z
              .number()
              .optional()
              .describe("Icon size used in the field, px"),
            row: z
              .array(
                z.object({
                  component: z.enum(["text-field", "button"]),
                  size: z.string(),
                }),
              )
              .optional()
              .describe("Other fields and buttons in the same form row"),
          })
          .optional()
          .describe("A TextField to check against the STRICT TextField rules"),
        textArea: z
          .object({
            size: z
              .string()
              .optional()
              .describe("Textarea size: 48, 44, 40, 36, 32, or 28"),
            cssHeight: z
              .union([z.string(), z.number()])
              .optional()
              .describe(
                "Any height, min-height, max-height or rows set with CSS on the field",
              ),
            minHeight: z.number().optional().describe("minHeight prop, px"),
            maxHeight: z.number().optional().describe("maxHeight prop, px"),
            hasLabel: z
              .boolean()
              .optional()
              .describe("A visible or visually hidden label is present"),
            ariaLabel: z.boolean().optional().describe("aria-label is present"),
            customCounter: z
              .boolean()
              .optional()
              .describe("A limit is shown without the maxLength prop"),
            customTransition: z
              .boolean()
              .optional()
              .describe("Own transition, animation, duration or easing"),
            highContrastOverride: z
              .boolean()
              .optional()
              .describe(
                "Colors, borders or shadows set on the field to fake high contrast",
              ),
          })
          .optional()
          .describe("A Textarea to check against the STRICT Textarea rules"),
        formLayout: z
          .object({
            direction: z.enum(["vertical", "horizontal"]).optional(),
            between: z
              .enum(["input-button", "input-text"])
              .optional()
              .describe(
                "In a horizontal row: input + button (button group gap) or input + text (at least 16 px)",
              ),
            size: z
              .string()
              .optional()
              .describe("Size of the field and button in a row (default 40)"),
            gaps: z
              .array(z.union([z.string(), z.number()]))
              .optional()
              .describe(
                "Gaps between stacked inputs and text, px or {form.gap.vertical}",
              ),
            actionsGap: z
              .union([z.string(), z.number()])
              .optional()
              .describe("Gap from the last field to the form actions (32 px)"),
            sectionGap: z
              .union([z.string(), z.number()])
              .optional()
              .describe("Gap between form sections (32 px)"),
            buttonAlignment: z
              .enum(["field-box", "label", "block"])
              .optional()
              .describe(
                "In a row, what the button is aligned to; only field-box is allowed (STRICT)",
              ),
          })
          .optional()
          .describe(
            "A form layout to check against the STRICT form-layout rule",
          ),
        layout: z
          .object({
            width: z
              .number()
              .optional()
              .describe("AppShell or viewport width in px"),
            breakpoints: z
              .array(z.number())
              .optional()
              .describe("Breakpoints (px) the screen changes at"),
            columns: z
              .number()
              .optional()
              .describe("Grid columns used at width"),
            gutter: z
              .number()
              .optional()
              .describe("Grid gutter in px at width"),
            density: z.enum(["standard", "compact"]).optional(),
            controlSizes: z
              .array(z.union([z.string(), z.number()]))
              .optional()
              .describe("Sizes of controls in one header, filter row or card"),
            sidebar: z
              .enum(["expanded", "rail", "drawer", "hidden"])
              .optional()
              .describe("How the sidebar is shown at width"),
            hasMenuButton: z
              .boolean()
              .optional()
              .describe("Phones: is there a menu button that opens the drawer"),
            minTarget: z
              .number()
              .optional()
              .describe("Smallest interactive target in px"),
            styles: z
              .array(z.string())
              .optional()
              .describe("Layout styles used on one screen (rounded, sharp)"),
            overrides: z
              .array(z.string())
              .optional()
              .describe(
                "Style properties overridden on cards, panels or sidebar rows",
              ),
            table: z
              .enum(["table", "list", "scroll"])
              .optional()
              .describe("How a data table is shown at width"),
            fakesHighContrast: z
              .boolean()
              .optional()
              .describe(
                "Colors or borders added by hand to fake high contrast",
              ),
          })
          .optional()
          .describe(
            "An app screen layout to check against the layout rules (layout.rules.json, all proposals: warnings)",
          ),
        component: z
          .object({
            id: z
              .string()
              .describe(
                "Component id, for example label, badge, checkbox, radio, switch, avatar, avatar-group, hotkey, list-item, popover, select, multiselect, tabs, tooltip",
              ),
            props: z
              .record(
                z.string(),
                z.union([z.string(), z.number(), z.boolean()]),
              )
              .optional()
              .describe(
                'Variant axis values, for example { "size": "20", "variant": "danger" }',
              ),
            overrides: z
              .array(z.string())
              .optional()
              .describe(
                "Style properties overridden on the component, for example font-size",
              ),
            count: z
              .number()
              .optional()
              .describe("Item count for group components"),
          })
          .optional()
          .describe(
            "A primitive (Label, Badge, Checkbox, Radio, Switch, Avatar, AvatarGroup) to check against its STRICT rules",
          ),
      }),
      ...readOnly,
    },
    async ({
      tokenPath,
      alias,
      rawValue,
      scope,
      group,
      textField,
      textArea,
      formLayout,
      layout,
      component,
    }) =>
      jsonResult(
        checkViolations(catalog, {
          tokenPath,
          alias,
          rawValue,
          scope,
          group,
          textField,
          textArea,
          formLayout,
          layout,
          component,
        }),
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
