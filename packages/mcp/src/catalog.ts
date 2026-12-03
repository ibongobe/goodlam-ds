import { existsSync, readFileSync } from "node:fs";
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
  };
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

function isLikelyRawValue(value: string): boolean {
  return (
    /^#(?:[0-9a-fA-F]{3,8})$/.test(value) ||
    /^-?\d+(\.\d+)?(px|rem|em)$/.test(value) ||
    /^rgb(a)?\(/i.test(value) ||
    /^hsl(a)?\(/i.test(value)
  );
}

export function checkViolations(
  catalog: Catalog,
  input: {
    tokenPath?: string;
    alias?: string;
    rawValue?: string;
    scope?: "scenario" | "component";
  } = {},
): { violations: Violation[]; missing?: StopResponse } {
  const violations: Violation[] = [];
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
