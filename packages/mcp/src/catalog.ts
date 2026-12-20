import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type TokenLayer = "base" | "typography" | "role" | "component";
export type CatalogKind =
  | "token"
  | "component"
  | "rule"
  | "anti-slop"
  | "reasoning";

export type TokenRecord = {
  path: string;
  layer: TokenLayer;
  type?: string;
  value: unknown;
  description?: string;
  extensions?: unknown;
};

export type StopResponse = {
  stop: true;
  reason: "missing-data";
  requested: { type: CatalogKind; id: string };
  message: string;
};

export type FoundResponse<T> = {
  stop: false;
  requested: { type: CatalogKind; id: string };
  data: T;
};

export type Catalog = {
  examplesDir: string;
  manifest: Record<string, unknown>;
  layers: Record<TokenLayer, Record<string, unknown>>;
  tokens: TokenRecord[];
  components: Array<Record<string, unknown>>;
  rules: Array<Record<string, unknown>>;
  antiSlop: Array<Record<string, unknown>>;
  reasoning: Array<Record<string, unknown>>;
  componentRules: Record<string, Record<string, unknown>>;
  /** components.json sizeScale: size -> text -> icon -> padding -> radius (t59u). */
  sizeScale: Record<string, unknown> | null;
  /** Agent rules MD (packages/spec/rules/<id>.rules.md), keyed by component id. */
  componentRulesMd: Record<string, string>;
  /** Per-component style JSON (packages/spec/examples/component-styles). */
  componentStyles: Record<string, Record<string, unknown>>;
};

const LAYERS: TokenLayer[] = ["base", "typography", "role", "component"];
const ALIAS = /^\{([^{}]+)\}$/;

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8")) as unknown;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function defaultExamplesDir(): string {
  const require = createRequire(import.meta.url);
  try {
    return dirname(require.resolve("@goodlam/spec/examples/tokens.json"));
  } catch {
    const fallback = fileURLToPath(
      new URL("../../spec/examples/tokens.json", import.meta.url),
    );
    if (existsSync(fallback)) return dirname(fallback);
    throw new Error("Cannot resolve @goodlam/spec examples directory.");
  }
}

function walkTokens(
  node: unknown,
  parts: string[],
  layer: TokenLayer,
  acc: TokenRecord[],
): void {
  if (!isObject(node)) return;
  if (Object.hasOwn(node, "$value")) {
    const type = node.$type;
    const description = node.$description;
    acc.push({
      path: parts.join("."),
      layer,
      type: typeof type === "string" ? type : undefined,
      value: node.$value,
      description: typeof description === "string" ? description : undefined,
      extensions: node.$extensions,
    });
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    walkTokens(child, [...parts, key], layer, acc);
  }
}

function asRecordArray(
  value: unknown,
  key: string,
): Array<Record<string, unknown>> {
  if (!isObject(value)) return [];
  const list = value[key];
  if (!Array.isArray(list)) return [];
  return list.filter(isObject);
}

export function loadCatalog(examplesDir = defaultExamplesDir()): Catalog {
  const manifest = readJson(join(examplesDir, "tokens.json"));
  if (!isObject(manifest) || !isObject(manifest.collections)) {
    throw new Error("tokens.json is missing collections.");
  }
  const layers = {} as Record<TokenLayer, Record<string, unknown>>;
  const tokens: TokenRecord[] = [];
  for (const layer of LAYERS) {
    const entry = manifest.collections[layer];
    if (!isObject(entry) || typeof entry.file !== "string") {
      throw new Error(`tokens.json is missing collections.${layer}.file.`);
    }
    const data = readJson(join(examplesDir, entry.file));
    if (!isObject(data)) {
      throw new Error(`${entry.file} is not an object.`);
    }
    layers[layer] = data;
    walkTokens(data, [], layer, tokens);
  }
  const componentsDoc = readJson(join(examplesDir, "components.json"));
  const rulesDoc = readJson(join(examplesDir, "rules.json"));
  const antiSlopDoc = readJson(join(examplesDir, "anti-slop.json"));
  const reasoningDoc = readJson(join(examplesDir, "reasoning.json"));
  return {
    examplesDir,
    manifest,
    layers,
    tokens,
    components: asRecordArray(componentsDoc, "components"),
    rules: asRecordArray(rulesDoc, "rules"),
    antiSlop: asRecordArray(antiSlopDoc, "rules"),
    reasoning: asRecordArray(reasoningDoc, "entries"),
    componentRules: loadComponentRules(examplesDir),
    sizeScale:
      isObject(componentsDoc) && isObject(componentsDoc.sizeScale)
        ? componentsDoc.sizeScale
        : null,
    componentRulesMd: loadComponentRulesMd(examplesDir),
    componentStyles: loadComponentStyles(examplesDir),
  };
}

function loadComponentRules(
  examplesDir: string,
): Record<string, Record<string, unknown>> {
  const dir = join(examplesDir, "component-rules");
  const out: Record<string, Record<string, unknown>> = {};
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".rules.json")) continue;
    const doc = readJson(join(dir, name));
    if (isObject(doc) && typeof doc.componentId === "string") {
      out[doc.componentId] = doc;
    }
  }
  return out;
}

function loadComponentStyles(
  examplesDir: string,
): Record<string, Record<string, unknown>> {
  const dir = join(examplesDir, "component-styles");
  const out: Record<string, Record<string, unknown>> = {};
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".styles.json")) continue;
    const doc = readJson(join(dir, name));
    if (isObject(doc) && typeof doc.componentId === "string") {
      out[doc.componentId] = doc;
    }
  }
  return out;
}

function loadComponentRulesMd(examplesDir: string): Record<string, string> {
  const dir = join(examplesDir, "..", "rules");
  const out: Record<string, string> = {};
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".rules.md")) continue;
    out[name.slice(0, -".rules.md".length)] = readFileSync(
      join(dir, name),
      "utf8",
    );
  }
  return out;
}

/** Component ids known to the source of truth (components.json). */
export function listComponentIds(catalog: Catalog): string[] {
  return catalog.components
    .map((c) => (typeof c.id === "string" ? c.id : undefined))
    .filter((id): id is string => Boolean(id));
}

export type ComponentRulesResult =
  | StopResponse
  | {
      stop: false;
      componentId: string;
      sourceOfTruth: string;
      rulesMarkdown: string | null;
      rulesJson: Record<string, unknown> | null;
      stylesJson: Record<string, unknown> | null;
      api: Record<string, unknown> | null;
      /** Shared size dependencies (components.json sizeScale), for sized components. */
      sizeScale: Record<string, unknown> | null;
    };

/**
 * Rules (agent rules MD = source of truth, JSON = machine mirror) and the API
 * contract (components.json entry) of one component.
 */
export function getComponentRules(
  catalog: Catalog,
  componentId: string,
): ComponentRulesResult {
  const requested = componentId.trim().toLowerCase();
  const component = findComponent(catalog, requested);
  const id = String(component?.id ?? requested);
  const rulesJson = catalog.componentRules[id] ?? null;
  const rulesMarkdown = catalog.componentRulesMd[id] ?? null;
  if (
    !rulesJson ||
    !rulesMarkdown ||
    !catalog.componentStyles[id] ||
    (!component && id !== "form-layout")
  ) {
    const known = listComponentIds(catalog);
    return {
      ...stopResponse("component", componentId),
      message: `component "${componentId}" is unknown or has an incomplete Goodlam DS contract. Stop and ask. Do not invent it. Known components: ${known.join(", ") || "(none)"}.`,
    };
  }
  return {
    stop: false,
    componentId: id,
    sourceOfTruth: `packages/spec/rules/${id}.rules.md`,
    rulesMarkdown,
    rulesJson,
    stylesJson: catalog.componentStyles[id] ?? null,
    api: component ?? null,
    sizeScale: SIZED.has(id) ? catalog.sizeScale : null,
  };
}

const SIZED = new Set([
  "button",
  "text-field",
  "text-area",
  "select",
  "multiselect",
  "tabs",
]);

type SizeRow = { icon?: number };
/** Icon size (px) for a component size from components.json sizeScale. */
export function iconSizeFor(
  catalog: Catalog,
  size: string,
): number | undefined {
  const sizes = (catalog.sizeScale?.sizes ?? {}) as Record<string, SizeRow>;
  return sizes[String(size)]?.icon;
}

export type ButtonInGroup = {
  variant: string;
  size: string;
  state?: string;
  iconOnly?: boolean;
  label?: string;
  /** Icon size actually used, px (t59u: must match sizeScale for the size). */
  iconSize?: number;
};

export type ButtonGroupInput = {
  buttons: ButtonInGroup[];
  /** Token used for the gap, for example {button.group.gap.40}, or a px number. */
  gap?: string | number;
};

const EMPHASIS = new Set(["primary", "accent"]);
const SUPPORTING = new Set(["tinted", "secondary", "ghost"]);
const DESTRUCTIVE = new Set(["danger", "danger-tinted"]);

/**
 * STRICT button group rules from component-rules/button.rules.json (t34u).
 * Rule ids match the prohibitions in that file.
 */
export function checkButtonGroup(
  catalog: Catalog,
  group: ButtonGroupInput,
): Violation[] {
  const v: Violation[] = [];
  const rules = catalog.componentRules.button;
  const strict = new Set(
    (Array.isArray(rules?.prohibitions) ? rules.prohibitions : [])
      .filter(isObject)
      .map((r) => String(r.id)),
  );
  const push = (rule: string, message: string) => {
    if (strict.has(rule)) v.push({ rule, severity: "error", message });
  };
  const buttons = group.buttons ?? [];
  const component = findComponent(catalog, "button") as
    | {
        variants?: {
          variant?: { values?: string[] };
          size?: { values?: string[] };
        };
      }
    | undefined;
  const variants = new Set(component?.variants?.variant?.values ?? []);
  const sizes = new Set(component?.variants?.size?.values ?? []);
  for (const b of buttons) {
    if (!variants.has(b.variant))
      v.push({
        rule: "stop-on-missing-data",
        severity: "error",
        message: `Unknown button variant "${b.variant}". Use one of: ${[...variants].join(", ")}.`,
      });
    if (!sizes.has(String(b.size)))
      v.push({
        rule: "stop-on-missing-data",
        severity: "error",
        message: `Unknown button size "${b.size}". Use one of: ${[...sizes].join(", ")}.`,
      });
  }
  const emphasis = buttons.filter((b) => EMPHASIS.has(b.variant));
  if (emphasis.length > 1)
    push(
      "button-group-one-emphasis",
      `The group has ${emphasis.length} emphasis buttons (${emphasis.map((b) => b.variant).join(", ")}). Keep one primary OR one accent.`,
    );
  if (emphasis.length > 0) {
    const bad = buttons.filter(
      (b) => !EMPHASIS.has(b.variant) && !SUPPORTING.has(b.variant),
    );
    if (bad.length)
      push(
        "button-group-emphasis-companions",
        `With a ${emphasis[0]?.variant} button, the others must be tinted, secondary, or ghost; found ${bad.map((b) => b.variant).join(", ")}.`,
      );
  }
  const supportStyles = new Set(
    buttons.filter((b) => SUPPORTING.has(b.variant)).map((b) => b.variant),
  );
  if (supportStyles.size > 1)
    push(
      "button-group-single-secondary-style",
      `Supporting buttons mix styles (${[...supportStyles].join(", ")}). Use one style for all of them.`,
    );
  const groupSizes = new Set(buttons.map((b) => String(b.size)));
  if (groupSizes.size > 1)
    push(
      "button-group-same-size",
      `Buttons use different sizes (${[...groupSizes].join(", ")}). Use one size per group.`,
    );
  if (buttons.filter((b) => DESTRUCTIVE.has(b.variant)).length > 1)
    push(
      "button-group-one-danger",
      "The group has more than one danger button.",
    );
  if (
    buttons.filter((b) => b.state === "loading" || b.state === "pending")
      .length > 1
  )
    push(
      "button-group-one-loading",
      "More than one button is loading. Only the triggered action loads.",
    );
  for (const b of buttons) {
    const want = iconSizeFor(catalog, b.size);
    if (b.iconSize !== undefined && want !== undefined && b.iconSize !== want)
      push(
        "button-icon-size-follows-text",
        `Button size ${b.size} uses a ${b.iconSize} px icon; the size sets ${want} px (13 px text pairs with an 18 px icon).`,
      );
  }
  if (group.gap !== undefined && groupSizes.size === 1) {
    const size = [...groupSizes][0];
    const expected = `button.group.gap.${size}`;
    const token = findToken(catalog, expected);
    const target =
      typeof token?.value === "string" ? aliasTarget(token.value) : undefined;
    const px = target ? findToken(catalog, target)?.value : undefined;
    const expectedPx =
      isObject(px) && typeof px.value === "number" ? px.value : undefined;
    const given = group.gap;
    const ok =
      typeof given === "number"
        ? given === expectedPx
        : (aliasTarget(given) ?? given.replace(/^\s*\{|\}\s*$/g, "")) ===
          expected;
    if (!ok)
      push(
        "button-group-gap-token",
        `Gap ${typeof given === "number" ? `${given}px` : given} does not match {${expected}}${expectedPx !== undefined ? ` (${expectedPx}px)` : ""}.`,
      );
  }
  return v;
}

export function listTokens(
  catalog: Catalog,
  layer?: TokenLayer,
  pathPrefix?: string,
): TokenRecord[] {
  return catalog.tokens.filter((token) => {
    if (layer && token.layer !== layer) return false;
    if (
      pathPrefix &&
      token.path !== pathPrefix &&
      !token.path.startsWith(`${pathPrefix}.`)
    ) {
      return false;
    }
    return true;
  });
}

export function findToken(
  catalog: Catalog,
  path: string,
): TokenRecord | undefined {
  return catalog.tokens.find((token) => token.path === path);
}

export function findComponent(
  catalog: Catalog,
  id: string,
): Record<string, unknown> | undefined {
  const needle = id.toLowerCase();
  return catalog.components.find((component) => {
    const cid =
      typeof component.id === "string" ? component.id.toLowerCase() : "";
    const name =
      typeof component.name === "string" ? component.name.toLowerCase() : "";
    return cid === needle || name === needle;
  });
}

export function findById(
  items: Array<Record<string, unknown>>,
  id: string,
): Record<string, unknown> | undefined {
  return items.find((item) => item.id === id);
}

export function findReasoning(
  catalog: Catalog,
  options: { id?: string; component?: string } = {},
): Array<Record<string, unknown>> {
  return catalog.reasoning.filter((entry) => {
    if (options.id && entry.id !== options.id) return false;
    if (options.component) {
      const applies = entry.appliesTo;
      if (!Array.isArray(applies)) return false;
      const needle = options.component.toLowerCase();
      return applies.some(
        (item) =>
          typeof item === "string" && item.toLowerCase().includes(needle),
      );
    }
    return true;
  });
}

function missingMessage(type: CatalogKind, id: string): string {
  return `${type} "${id}" is not in the Goodlam DS source of truth. Stop and ask. Do not invent it.`;
}

export function stopResponse(type: CatalogKind, id: string): StopResponse {
  return {
    stop: true,
    reason: "missing-data",
    requested: { type, id },
    message: missingMessage(type, id),
  };
}

export function resolveOrStop(
  catalog: Catalog,
  type: CatalogKind,
  id: string,
): StopResponse | FoundResponse<unknown> {
  let data: unknown;
  switch (type) {
    case "token":
      data = findToken(catalog, id);
      break;
    case "component":
      data = findComponent(catalog, id);
      break;
    case "rule":
      data = findById(catalog.rules, id);
      break;
    case "anti-slop":
      data = findById(catalog.antiSlop, id);
      break;
    case "reasoning":
      data = findById(catalog.reasoning, id);
      break;
  }
  if (data === undefined) return stopResponse(type, id);
  return { stop: false, requested: { type, id }, data };
}

export function aliasTarget(value: unknown): string | undefined {
  if (typeof value === "string") {
    const match = ALIAS.exec(value);
    return match?.[1];
  }
  return undefined;
}

export type Violation = {
  rule: string;
  severity: "error" | "warning";
  path?: string;
  message: string;
};

export type TextFieldInput = {
  /** Field size: 48, 44, 40, 36, 32, or 28 (t59u: the Button heights). */
  size?: string;
  /** Any custom height (px number or CSS length) applied on top of the component. */
  height?: string | number;
  /** Icon size actually used in the field, px. */
  iconSize?: number;
  /** Other fields and buttons in the same form row (their sizes). */
  row?: Array<{ component: "text-field" | "button"; size: string }>;
};

/**
 * STRICT TextField rules from component-rules/text-field.rules.json (t57u,
 * t59u). Rule ids match the prohibitions in that file; each violation uses
 * the severity declared there.
 */
export function checkTextField(
  catalog: Catalog,
  field: TextFieldInput,
): Violation[] {
  const v: Violation[] = [];
  const rules = catalog.componentRules["text-field"];
  const strict = new Map(
    (Array.isArray(rules?.prohibitions) ? rules.prohibitions : [])
      .filter(isObject)
      .map(
        (r) =>
          [
            String(r.id),
            r.severity === "warning" ? "warning" : "error",
          ] as const,
      ),
  );
  const push = (rule: string, message: string) => {
    const severity = strict.get(rule);
    if (severity) v.push({ rule, severity, message });
  };
  const component = findComponent(catalog, "text-field") as
    | { variants?: { size?: { values?: string[] } } }
    | undefined;
  const sizes = component?.variants?.size?.values ?? [];
  if (field.size !== undefined && !sizes.includes(String(field.size)))
    push(
      "text-field-designed-sizes",
      `TextField size "${field.size}" is not designed. Use ${sizes.join(", ")}.`,
    );
  if (field.height !== undefined) {
    const px =
      typeof field.height === "number"
        ? field.height
        : Number.parseFloat(String(field.height));
    if (
      !sizes.includes(String(px)) ||
      (field.size && String(px) !== String(field.size))
    )
      push(
        "text-field-designed-sizes",
        `Custom TextField height "${field.height}". Do not restyle the field; pick one of the sizes ${sizes.join(", ")}.`,
      );
  }
  const size = String(field.size ?? "40");
  const want = iconSizeFor(catalog, size);
  if (
    field.iconSize !== undefined &&
    want !== undefined &&
    field.iconSize !== want
  )
    push(
      "text-field-icon-size-follows-text",
      `TextField size ${size} uses a ${field.iconSize} px icon; the size sets ${want} px (13 px text pairs with an 18 px icon).`,
    );
  if (field.row?.length) {
    const all = new Set([size, ...field.row.map((r) => String(r.size))]);
    if (all.size > 1)
      push(
        "text-field-row-same-size",
        `The row mixes sizes (${[...all].join(", ")}). Fields and buttons in one row use one size.`,
      );
  }
  return v;
}

export type TextAreaInput = {
  /** Textarea size: 48, 44, 40, 36, 32, or 28 (t68u: the TextField sizes). */
  size?: string;
  /** Any custom height, min-height, max-height or rows applied with CSS on top of the component. */
  cssHeight?: string | number;
  /** minHeight prop, px. */
  minHeight?: number;
  /** maxHeight prop, px. */
  maxHeight?: number;
  /** A visible label (or a hidden one with isLabelHidden) is present. */
  hasLabel?: boolean;
  /** aria-label is present. */
  ariaLabel?: boolean;
  /** A character limit is shown with something other than the maxLength prop (a hand-made counter or a count in the helper). */
  customCounter?: boolean;
  /** Own transition, animation, duration or easing set on the field. */
  customTransition?: boolean;
  /** Colors, borders or shadows set on the field to fake or switch off high contrast. */
  highContrastOverride?: boolean;
};

/**
 * STRICT Textarea rules from component-rules/text-area.rules.json (t68u).
 * Rule ids match the prohibitions in that file; each violation uses the
 * severity declared there.
 */
export function checkTextArea(
  catalog: Catalog,
  area: TextAreaInput,
): Violation[] {
  const v: Violation[] = [];
  const rules = catalog.componentRules["text-area"];
  const strict = new Map(
    (Array.isArray(rules?.prohibitions) ? rules.prohibitions : [])
      .filter(isObject)
      .map(
        (r) =>
          [
            String(r.id),
            r.severity === "warning" ? "warning" : "error",
          ] as const,
      ),
  );
  const push = (rule: string, message: string) => {
    const severity = strict.get(rule);
    if (severity) v.push({ rule, severity, message });
  };
  const component = findComponent(catalog, "text-area") as
    | { variants?: { size?: { values?: string[] } } }
    | undefined;
  const sizes = component?.variants?.size?.values ?? [];
  if (area.size !== undefined && !sizes.includes(String(area.size)))
    push(
      "text-area-designed-sizes",
      `Textarea size "${area.size}" is not designed. Use ${sizes.join(", ")}.`,
    );
  if (area.cssHeight !== undefined)
    push(
      "text-area-height-range",
      `Height "${area.cssHeight}" set with CSS. Use the minHeight, maxHeight and defaultHeight props or the text-area.height.* tokens; the handle needs the range.`,
    );
  if (
    area.minHeight !== undefined &&
    area.maxHeight !== undefined &&
    area.minHeight > area.maxHeight
  )
    push(
      "text-area-height-range",
      `minHeight ${area.minHeight} is larger than maxHeight ${area.maxHeight}.`,
    );
  if (area.hasLabel === false && !area.ariaLabel)
    push(
      "text-area-accessible-name",
      "The Textarea has no accessible name. Add a label (isLabelHidden hides it visually) or aria-label; the placeholder is not a name.",
    );
  if (area.customCounter)
    push(
      "text-area-counter-from-max-length",
      "A character limit is shown without the maxLength prop. Use maxLength: the counter, the danger color and the screen-reader text come with it.",
    );
  if (area.customTransition)
    push(
      "text-area-motion-tokens",
      "Own transition, animation, duration or easing on the Textarea. Animate only through text-area.transition.* (the motion tokens).",
    );
  if (area.highContrastOverride)
    push(
      "text-area-high-contrast",
      "Colors, borders or shadows set on the Textarea to fake or switch off high contrast. Set data-mode=high-contrast on the theme root instead.",
    );
  return v;
}

export type FormLayoutInput = {
  /** Vertical: stacked inputs and text (16 px). Horizontal: an input next to a button or text (t66u). */
  direction?: "vertical" | "horizontal";
  /** What the gap separates in a horizontal row: input + button (button group gap) or input + text (at least 16 px). */
  between?: "input-button" | "input-text";
  /** Size of the field and button in a row; picks the button group gap (default 40). */
  size?: string;
  /** Gaps: px numbers, "16px", or a form token such as {form.gap.vertical}. */
  gaps?: Array<string | number>;
  /** Gap from the last field to the form actions below it (accepted 32 px, t66u). */
  actionsGap?: string | number;
  /** Gap between form sections (accepted 32 px, t66u). */
  sectionGap?: string | number;
  /** In a row: what the button is aligned to. Only "field-box" is allowed (STRICT, t66u). */
  buttonAlignment?: "field-box" | "label" | "block";
};

/**
 * Form layout rules from component-rules/form-layout.rules.json:
 * - vertical: 16 px (form.gap.vertical) between whole field blocks (STRICT, accepted t60u/t66u);
 * - horizontal input + button: the button group gap of the size (form.gap.row, 8 px at 40);
 * - horizontal input + text: at least 16 px (form.gap.input-text);
 * - last field to actions and between sections: 32 px (form.gap.actions, form.gap.section);
 * - row alignment: a button aligns to the field box, never to the label (STRICT).
 * Values and tokens come from the rules JSON `layout` block.
 */
export function checkFormLayout(
  catalog: Catalog,
  form: FormLayoutInput,
): Violation[] {
  const v: Violation[] = [];
  const rules = catalog.componentRules["form-layout"];
  const rulesList = (
    Array.isArray(rules?.groupRules) ? rules.groupRules : []
  ).filter(isObject);
  const status = (id: string) =>
    rulesList.find((r) => r.id === id)?.status === "accepted"
      ? "error"
      : "warning";
  type L = { value?: number; token?: string };
  const layout = (isObject(rules?.layout) ? rules.layout : {}) as Record<
    string,
    L
  >;
  const toPx = (gap: string | number) =>
    typeof gap === "number" ? gap : Number.parseFloat(String(gap));
  const matches = (gap: string | number, token: string) =>
    typeof gap === "string" && gap.trim() === token;

  if (form.direction !== "horizontal") {
    const want = layout.verticalGap?.value ?? 8;
    const token = layout.verticalGap?.token ?? "{form.gap.vertical}";
    for (const gap of form.gaps ?? []) {
      if (matches(gap, token) || toPx(gap) === want) continue;
      v.push({
        rule: "form-layout-vertical-gap",
        severity: "error",
        message: `Vertical form gap "${gap}". Use ${want} px (${token}) between inputs and text, measured between whole field blocks.`,
      });
    }
  } else if (form.between === "input-text") {
    const want = layout.inputTextRowGap?.value ?? 16;
    const token = layout.inputTextRowGap?.token ?? "{form.gap.input-text}";
    for (const gap of form.gaps ?? []) {
      if (matches(gap, token) || toPx(gap) >= want) continue;
      v.push({
        rule: "form-layout-input-text-row",
        severity: status("form-layout-input-text-row"),
        message: `Input + text in a row: gap "${gap}" is below the minimum ${want} px (${token}).`,
      });
    }
  } else if (form.between === "input-button") {
    const size = String(form.size ?? "40");
    const groupToken = `{button.group.gap.${size}}`;
    const groupPx = tokenPx(catalog, `button.group.gap.${size}`);
    for (const gap of form.gaps ?? []) {
      if (matches(gap, groupToken) || matches(gap, "{form.gap.row}")) continue;
      if (groupPx !== undefined && toPx(gap) === groupPx) continue;
      v.push({
        rule: "form-layout-row-gap",
        severity: status("form-layout-row-gap"),
        message: `Input + button in a row at size ${size}: gap "${gap}". Use the button group gap ${groupPx ?? "?"} px (${groupToken}).`,
      });
    }
  }
  for (const [key, field, ruleId, fallbackToken] of [
    [
      "actionsGap",
      form.actionsGap,
      "form-layout-actions-after-fields",
      "{form.gap.actions}",
    ],
    [
      "sectionGap",
      form.sectionGap,
      "form-layout-section-gap",
      "{form.gap.section}",
    ],
  ] as const) {
    if (field === undefined) continue;
    const want = layout[key]?.value ?? 32;
    const token = layout[key]?.token ?? fallbackToken;
    if (matches(field, token) || toPx(field) === want) continue;
    v.push({
      rule: ruleId,
      severity: status(ruleId),
      message: `${ruleId}: gap "${field}". Use ${want} px (${token}).`,
    });
  }
  if (
    form.buttonAlignment !== undefined &&
    form.buttonAlignment !== "field-box"
  )
    v.push({
      rule: "form-layout-row-alignment",
      severity: "error",
      message: `Button in a row aligned to "${form.buttonAlignment}". Align it to the field box, never to the label.`,
    });
  return v;
}

function tokenPx(catalog: Catalog, path: string): number | undefined {
  let cur: string | undefined = path;
  for (let i = 0; i < 5 && cur; i++) {
    const t = catalog.tokens.find((x) => x.path === cur);
    if (!t) return undefined;
    const raw = t.value;
    if (typeof raw === "object" && raw !== null && "value" in raw) {
      const n = Number((raw as { value: unknown }).value);
      return Number.isFinite(n) ? n : undefined;
    }
    const val = String(raw);
    const m = /^\{(.+)\}$/.exec(val.trim());
    if (m) {
      cur = m[1];
      continue;
    }
    const n = Number.parseFloat(val.replace("px", ""));
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function isLikelyRawValue(value: string): boolean {
  return (
    /^#(?:[0-9a-fA-F]{3,8})$/.test(value) ||
    /^-?\d+(\.\d+)?(px|rem|em)$/.test(value) ||
    /^rgb(a)?\(/i.test(value) ||
    /^hsl(a)?\(/i.test(value)
  );
}

export type ComponentInput = {
  /** Component id from components.json, for example badge or avatar-group. */
  id: string;
  /** Variant axis values used, for example { size: "20", variant: "danger" }. */
  props?: Record<string, string | number | boolean>;
  /** Style properties overridden on the component (for example font-size, color, height). */
  overrides?: string[];
  /** Item count for group components (for example avatars in an AvatarGroup). */
  count?: number;
};

type StrictCheck = {
  /** variant axis -> STRICT rule id reported for a value outside components.json. */
  axes?: Record<string, string>;
  /** STRICT rule id reported for any style override. */
  overrides?: string;
  /** [max items, STRICT rule id, optional message tail] for group components. */
  maxCount?: [number, string, string?];
};

/**
 * STRICT rules of the primitives (Label, Badge, Checkbox, Radio, Switch,
 * Avatar, Hotkey, ListItem, Popover, Select, Multiselect, Tabs) that MCP can check from a component description. Rule ids match the
 * prohibitions in component-rules/<id>.rules.json.
 */
export const STRICT_CHECKS: Record<string, StrictCheck> = {
  label: { overrides: "label-type-pairing" },
  badge: {
    axes: {
      variant: "badge-tokens-only",
      appearance: "badge-tokens-only",
      size: "badge-tokens-only",
    },
    overrides: "badge-tokens-only",
  },
  checkbox: {
    axes: { size: "checkbox-size-follows-text" },
    overrides: "checkbox-size-follows-text",
  },
  radio: {
    axes: { size: "radio-size-follows-text" },
    overrides: "radio-size-follows-text",
  },
  switch: {
    axes: { size: "switch-size-follows-text" },
    overrides: "switch-size-follows-text",
  },
  avatar: {
    axes: {
      size: "avatar-tokens-only",
      type: "avatar-tokens-only",
      color: "avatar-tokens-only",
    },
    overrides: "avatar-tokens-only",
  },
  "avatar-group": {
    axes: { size: "avatar-group-cutout" },
    overrides: "avatar-group-cutout",
    maxCount: [5, "avatar-group-max"],
  },
  hotkey: { axes: { size: "hotkey-plates" }, overrides: "hotkey-plates" },
  "list-item": {
    axes: { size: "list-item-states", variant: "list-item-danger" },
    overrides: "list-item-states",
  },
  popover: {
    axes: { size: "popover-tokens-only" },
    overrides: "popover-tokens-only",
  },
  select: {
    axes: { size: "select-field-tokens" },
    overrides: "select-field-tokens",
  },
  multiselect: {
    axes: { size: "multiselect-field-tokens" },
    overrides: "multiselect-field-tokens",
  },
  tabs: {
    axes: { variant: "tabs-tokens-only", size: "tabs-tokens-only" },
    overrides: "tabs-tokens-only",
  },
  tooltip: {
    axes: { variant: "tooltip-tokens-only", placement: "tooltip-tokens-only" },
    overrides: "tooltip-tokens-only",
    maxCount: [
      2,
      "tooltip-rich-actions-max",
      " Buttons in TooltipActions (size 32, at most one primary).",
    ],
  },
  card: {
    axes: { radius: "card-radius", layout: "card-no-stroke" },
    overrides: "card-no-stroke",
  },
  list: {
    axes: {
      variant: "list-tokens-only",
      fade: "list-fade-surface",
      density: "list-tokens-only",
    },
    overrides: "list-tokens-only",
  },
  "text-motion": {
    axes: { effect: "text-motion-effects" },
    overrides: "text-motion-effects",
  },
  motion: {
    axes: { preset: "motion-presets-only" },
    overrides: "motion-presets-only",
  },
};

/** Generic STRICT check for the primitives (input `component`). */
export function checkComponent(
  catalog: Catalog,
  input: ComponentInput,
): Violation[] {
  const v: Violation[] = [];
  const id = String(
    findComponent(catalog, input.id.trim())?.id ??
      input.id.trim().toLowerCase(),
  );
  const component = findComponent(catalog, id) as
    | { variants?: Record<string, { values?: string[] }> }
    | undefined;
  if (!component) {
    return [
      {
        rule: "stop-on-missing-data",
        severity: "error",
        message: `Unknown component "${input.id}". Known: ${listComponentIds(catalog).join(", ")}.`,
      },
    ];
  }
  const rules = catalog.componentRules[id];
  const strict = new Set(
    (Array.isArray(rules?.prohibitions) ? rules.prohibitions : [])
      .filter(isObject)
      .map((r) => String(r.id)),
  );
  const check = STRICT_CHECKS[id] ?? {};
  for (const [axis, raw] of Object.entries(input.props ?? {})) {
    const allowed = component.variants?.[axis]?.values;
    if (!allowed) {
      v.push({
        rule:
          id === "motion" && ["duration", "easing"].includes(axis)
            ? "motion-presets-only"
            : "stop-on-missing-data",
        severity: "error",
        message: `Unknown variant axis "${axis}" for ${id}. Only pass documented variant axes in props.`,
      });
      continue;
    }
    const value = String(raw);
    if (allowed.includes(value)) continue;
    const rule = check.axes?.[axis];
    v.push({
      rule: rule && strict.has(rule) ? rule : "stop-on-missing-data",
      severity: "error",
      message: `${id} ${axis} "${value}" is not designed. Use one of: ${allowed.join(", ")}.`,
    });
  }
  if (
    id === "card" &&
    input.props?.layout === "row" &&
    input.props.radius !== "compact"
  ) {
    v.push({
      rule: "card-radius",
      severity: "error",
      message: "Row cards require compact radius.",
    });
  }
  if (check.overrides && strict.has(check.overrides) && input.overrides?.length)
    v.push({
      rule: check.overrides,
      severity: "error",
      message: `${id}: do not override ${input.overrides.join(", ")}; the component takes every style from ${id}.* tokens.`,
    });
  if (
    check.maxCount &&
    strict.has(check.maxCount[1]) &&
    input.count !== undefined &&
    input.count > check.maxCount[0]
  )
    v.push({
      rule: check.maxCount[1],
      severity: "error",
      message: `${id}: ${input.count} items; show at most ${check.maxCount[0]}${check.maxCount[2] ?? " (the last one is the +N count)."}`,
    });
  return v;
}

export function checkViolations(
  catalog: Catalog,
  input: {
    tokenPath?: string;
    alias?: string;
    rawValue?: string;
    scope?: "scenario" | "component";
    group?: ButtonGroupInput;
    textField?: TextFieldInput;
    textArea?: TextAreaInput;
    formLayout?: FormLayoutInput;
    component?: ComponentInput;
  } = {},
): { violations: Violation[]; missing?: StopResponse } {
  const violations: Violation[] = [];
  if (input.group) violations.push(...checkButtonGroup(catalog, input.group));
  if (input.textField)
    violations.push(...checkTextField(catalog, input.textField));
  if (input.textArea)
    violations.push(...checkTextArea(catalog, input.textArea));
  if (input.formLayout)
    violations.push(...checkFormLayout(catalog, input.formLayout));
  if (input.component)
    violations.push(...checkComponent(catalog, input.component));
  const allPaths = new Set(catalog.tokens.map((token) => token.path));

  const basePaths = new Set(
    catalog.tokens
      .filter((token) => token.layer === "base")
      .map((token) => token.path),
  );
  // Decision 2026-12-03 (t27u/t28u): components alias base or role; scenarios
  // and screens use components or role only, never base. An alias is valid when
  // its target exists in any layer; otherwise the caller must stop.
  const auditAlias = (_path: string, target: string, proposed: boolean) => {
    if (proposed && !allPaths.has(target)) {
      return stopResponse("token", target);
    }
    return undefined;
  };

  if (input.tokenPath) {
    const existing = findToken(catalog, input.tokenPath);
    if (!existing && !input.alias && !input.rawValue) {
      return { violations, missing: stopResponse("token", input.tokenPath) };
    }
  }

  if (input.alias) {
    const target =
      aliasTarget(input.alias) ?? input.alias.replace(/^\s*\{|\}\s*$/g, "");
    const path = input.tokenPath ?? "(proposed component token)";
    const missing = auditAlias(path, target, true);
    if (missing && violations.every((item) => item.path !== path)) {
      return { violations, missing };
    }
    if (missing) return { violations, missing };
  }

  if (input.scope === "scenario") {
    const used = [
      input.alias &&
        (aliasTarget(input.alias) ?? input.alias.replace(/^\s*\{|\}\s*$/g, "")),
      input.tokenPath,
    ].filter((item): item is string => Boolean(item));
    for (const target of used) {
      if (basePaths.has(target)) {
        violations.push({
          rule: "scenarios-must-not-use-base",
          severity: "error",
          path: input.tokenPath,
          message: `Scenario uses base token {${target}} directly. Use a component or a role token.`,
        });
      }
    }
  }

  if (input.rawValue && isLikelyRawValue(input.rawValue)) {
    violations.push({
      rule: "use-tokens-not-raw-values",
      severity: "error",
      path: input.tokenPath,
      message: `Raw value "${input.rawValue}" was supplied. Use a token or a --gd- CSS variable instead.`,
    });
  }

  return { violations };
}
