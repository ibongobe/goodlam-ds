import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const RESERVED = new Set([
  "$schema",
  "$type",
  "$value",
  "$description",
  "$extensions",
  "$extends",
]);
const ALIAS = /^\{([^{}.]+(?:\.[^{}.]+)*)\}$/;

export const SPEC_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SCHEMA_DIR = join(SPEC_ROOT, "schemas");
export const EXAMPLES_DIR = join(SPEC_ROOT, "examples");

export const SOURCE_FILES = {
  tokens: { schema: "tokens.schema.json", example: "tokens.json" },
  components: { schema: "components.schema.json", example: "components.json" },
  rules: { schema: "rules.schema.json", example: "rules.json" },
  "anti-slop": { schema: "anti-slop.schema.json", example: "anti-slop.json" },
  reasoning: { schema: "reasoning.schema.json", example: "reasoning.json" },
};

export async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export function createAjv() {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  return ajv;
}

export async function loadValidators(ajv = createAjv()) {
  const validators = {};
  for (const [name, files] of Object.entries(SOURCE_FILES)) {
    const schema = await readJson(join(SCHEMA_DIR, files.schema));
    validators[name] = ajv.compile(schema);
  }
  return validators;
}

export function formatErrors(errors) {
  if (!errors?.length) return "";
  return errors
    .map((err) => `${err.instancePath || "/"} ${err.message}`)
    .join("\n");
}

function walkTokens(node, path, acc) {
  if (node === null || typeof node !== "object" || Array.isArray(node)) return;
  if (Object.hasOwn(node, "$value")) {
    acc.set(path.join("."), node);
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (RESERVED.has(key)) continue;
    walkTokens(child, [...path, key], acc);
  }
}

export function collectLayerTokens(layers) {
  const acc = new Map();
  if (!layers || typeof layers !== "object") return acc;
  for (const layer of ["base", "role", "component"]) {
    if (layers[layer]) walkTokens(layers[layer], [], acc);
  }
  return acc;
}

function mergeTokenMaps(base, overlay) {
  const merged = new Map(base);
  for (const [path, token] of overlay) merged.set(path, token);
  return merged;
}

export function resolveAlias(ref, table, stack = []) {
  const match = ALIAS.exec(ref);
  if (!match) return { ok: false, error: `invalid alias syntax: ${ref}` };
  const path = match[1];
  if (stack.includes(path)) {
    return {
      ok: false,
      error: `circular alias: ${[...stack, path].join(" -> ")}`,
    };
  }
  const token = table.get(path);
  if (!token) return { ok: false, error: `unresolved alias ${ref}` };
  if (typeof token.$value === "string" && ALIAS.test(token.$value)) {
    return resolveAlias(token.$value, table, [...stack, path]);
  }
  return { ok: true, path, token };
}

export function checkAliases(table) {
  const problems = [];
  for (const [path, token] of table) {
    if (typeof token.$value === "string" && ALIAS.test(token.$value)) {
      const result = resolveAlias(token.$value, table);
      if (!result.ok) problems.push(`${path}: ${result.error}`);
    }
  }
  return problems;
}

export function checkTokensDocument(doc) {
  const problems = [];
  const defaults = collectLayerTokens(doc.layers);

  if (!defaults.has("brand.default")) {
    problems.push("role layer must define brand.default");
  } else {
    const brand = defaults.get("brand.default");
    const editable = brand.$extensions?.["com.goodlam"]?.userEditable;
    if (editable !== true) {
      problems.push(
        "brand.default must set $extensions.com.goodlam.userEditable to true",
      );
    }
  }

  problems.push(...checkAliases(defaults));

  const themes = doc.themes ?? {};
  for (const [themeName, theme] of Object.entries(themes)) {
    for (const [contrast, block] of Object.entries(theme)) {
      const overlay = collectLayerTokens(block.layers ?? {});
      const merged = mergeTokenMaps(defaults, overlay);
      for (const issue of checkAliases(merged)) {
        problems.push(`${themeName}.${contrast}: ${issue}`);
      }
    }
  }

  return problems;
}

export function checkCatalogPlaceholders(doc, listKey) {
  const problems = [];
  const items = doc[listKey] ?? [];
  for (const item of items) {
    const status = item.status;
    if (
      status !== "example" &&
      status !== "proposal" &&
      status !== "placeholder"
    ) {
      continue;
    }
    const text = `${item.summary ?? ""} ${item.notes ?? ""} ${item.decision ?? ""}`;
    if (!/EXAMPLE|PROPOSAL|PLACEHOLDER|ревью/i.test(text)) {
      problems.push(
        `${item.id}: ${status} entry is missing EXAMPLE/PROPOSAL/PLACEHOLDER label`,
      );
    }
  }
  return problems;
}

export async function validateDocument(name, data, validators) {
  const validate = validators[name];
  if (!validate)
    return { ok: false, errors: [`unknown document type: ${name}`] };
  const okSchema = validate(data);
  const errors = [];
  if (!okSchema) errors.push(formatErrors(validate.errors));
  if (name === "tokens" && okSchema) errors.push(...checkTokensDocument(data));
  if (name === "rules" || name === "anti-slop") {
    errors.push(...checkCatalogPlaceholders(data, "rules"));
  }
  if (name === "reasoning") {
    errors.push(...checkCatalogPlaceholders(data, "entries"));
  }
  const filtered = errors.filter(Boolean);
  return { ok: filtered.length === 0, errors: filtered };
}

export async function validateExamples(validators) {
  const results = [];
  for (const [name, files] of Object.entries(SOURCE_FILES)) {
    const data = await readJson(join(EXAMPLES_DIR, files.example));
    const result = await validateDocument(name, data, validators);
    results.push({ name, file: files.example, ...result });
  }
  return results;
}

export async function listInvalidFixtures() {
  const dir = join(SPEC_ROOT, "tests/fixtures/invalid");
  const names = await readdir(dir);
  return names.filter((n) => n.endsWith(".json")).map((n) => join(dir, n));
}

async function main() {
  const validators = await loadValidators();
  const results = await validateExamples(validators);
  let failed = false;
  for (const result of results) {
    if (result.ok) {
      console.log(`ok  ${result.file}`);
    } else {
      failed = true;
      console.error(`FAIL ${result.file}\n${result.errors.join("\n")}`);
    }
  }
  if (failed) process.exitCode = 1;
}

const isMain =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  await main();
}
