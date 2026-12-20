import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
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
  "$deprecated",
]);
const ALIAS = /^\{([^{}.]+(?:\.[^{}.]+)*)\}$/;

export const SPEC_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SCHEMA_DIR = join(SPEC_ROOT, "schemas");
export const EXAMPLES_DIR = join(SPEC_ROOT, "examples");
export const SCHEMA_ID_BASE = "https://goodlam-ds.vercel.app/schemas/";

export function schemaId(name) {
  return `${SCHEMA_ID_BASE}${name}`;
}

export const SOURCE_FILES = {
  tokens: { schema: "tokens-manifest.schema.json", example: "tokens.json" },
  components: { schema: "components.schema.json", example: "components.json" },
  rules: { schema: "rules.schema.json", example: "rules.json" },
  "anti-slop": { schema: "anti-slop.schema.json", example: "anti-slop.json" },
  reasoning: { schema: "reasoning.schema.json", example: "reasoning.json" },
};

export const BRAND_TOKEN_PATH = "brand.color.default";

export async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export function createAjv() {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  return ajv;
}

export async function loadValidators(ajv = createAjv()) {
  const names = (await readdir(SCHEMA_DIR)).filter((n) =>
    n.endsWith(".schema.json"),
  );
  for (const name of names) {
    const schema = await readJson(join(SCHEMA_DIR, name));
    if (!schema.$id) schema.$id = name;
    ajv.addSchema(schema);
  }
  const validators = {};
  for (const [name, files] of Object.entries(SOURCE_FILES)) {
    const validate =
      ajv.getSchema(files.schema) ?? ajv.getSchema(schemaId(files.schema));
    if (!validate) {
      throw new Error(`schema not registered: ${files.schema}`);
    }
    validators[name] = validate;
  }
  validators.collection =
    ajv.getSchema("token-collection.schema.json") ??
    ajv.getSchema(schemaId("token-collection.schema.json"));
  validators.themeOverrides =
    ajv.getSchema("token-theme-overrides.schema.json") ??
    ajv.getSchema(schemaId("token-theme-overrides.schema.json"));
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
  for (const layer of ["base", "typography", "role", "component"]) {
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

export function collectAliasStrings(value, acc = []) {
  if (typeof value === "string" && ALIAS.test(value)) {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectAliasStrings(item, acc);
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectAliasStrings(item, acc);
  }
  return acc;
}

export function checkAliases(table) {
  const problems = [];
  for (const [path, token] of table) {
    for (const ref of collectAliasStrings(token.$value)) {
      const result = resolveAlias(ref, table);
      if (!result.ok) problems.push(`${path}: ${result.error}`);
    }
  }
  return problems;
}

function layerPaths(layer) {
  const acc = new Map();
  if (layer) walkTokens(layer, [], acc);
  return acc;
}

/**
 * Component layer rule (decision 2026-12-03, t27u/t28u): component tokens alias
 * base or role tokens (or other component tokens). They must never hold raw
 * values. Scenario use of base is checked by the MCP check_violations tool.
 */
export function checkComponentTokensAreAliases(doc) {
  const problems = [];
  const check = (layer, label) => {
    if (!layer) return;
    for (const [path, token] of layerPaths(layer)) {
      if (collectAliasStrings(token.$value).length === 0) {
        problems.push(
          `${label}${path}: component tokens must alias a base or role token (or another component token), not hold a raw value`,
        );
      }
    }
  };
  check(doc.layers?.component, "");
  const themes = doc.themes ?? {};
  for (const [themeName, theme] of Object.entries(themes)) {
    for (const [contrast, block] of Object.entries(theme)) {
      check(block.layers?.component, `${themeName}.${contrast}: `);
    }
  }
  return problems;
}

export function checkTokensDocument(doc) {
  const problems = [];
  const defaults = collectLayerTokens(doc.layers);

  if (!defaults.has(BRAND_TOKEN_PATH)) {
    problems.push(`role layer must define ${BRAND_TOKEN_PATH}`);
  } else {
    const brand = defaults.get(BRAND_TOKEN_PATH);
    const editable = brand.$extensions?.["com.goodlam"]?.userEditable;
    if (editable !== true) {
      problems.push(
        `${BRAND_TOKEN_PATH} must set $extensions.com.goodlam.userEditable to true`,
      );
    }
  }

  problems.push(...checkAliases(defaults));
  problems.push(...checkComponentTokensAreAliases(doc));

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
    if (!/EXAMPLE|PROPOSAL|PLACEHOLDER|review/i.test(text)) {
      problems.push(
        `${item.id}: ${status} entry is missing EXAMPLE/PROPOSAL/PLACEHOLDER label`,
      );
    }
  }
  return problems;
}

function deepMerge(base, overlay) {
  if (!base) return overlay;
  if (!overlay) return base;
  if (
    typeof base !== "object" ||
    typeof overlay !== "object" ||
    Array.isArray(base) ||
    Array.isArray(overlay)
  ) {
    return overlay;
  }
  if (Object.hasOwn(overlay, "$value") || Object.hasOwn(base, "$value")) {
    return overlay;
  }
  const out = { ...base };
  for (const [key, value] of Object.entries(overlay)) {
    out[key] = deepMerge(base[key], value);
  }
  return out;
}

export async function loadTokensBundle(examplesDir = EXAMPLES_DIR) {
  const manifest = await readJson(join(examplesDir, "tokens.json"));
  const layers = {};
  for (const [name, entry] of Object.entries(manifest.collections ?? {})) {
    if (!entry?.file) continue;
    layers[name] = await readJson(join(examplesDir, entry.file));
  }
  const themes = {};
  for (const [themeName, theme] of Object.entries(manifest.themes ?? {})) {
    themes[themeName] = {};
    for (const [contrast, block] of Object.entries(theme ?? {})) {
      const overlay = {};
      for (const rel of block.overrides ?? []) {
        const file = await readJson(join(examplesDir, rel));
        for (const [layer, tree] of Object.entries(file.layers ?? {})) {
          overlay[layer] = deepMerge(overlay[layer], tree);
        }
      }
      themes[themeName][contrast] = {
        status: block.status,
        description: block.description,
        layers: overlay,
      };
    }
  }
  return {
    manifest,
    layers,
    themes,
    document: { meta: manifest.meta, layers, themes },
    collectionFiles: Object.fromEntries(
      Object.entries(manifest.collections ?? {}).map(([name, entry]) => [
        name,
        entry.file,
      ]),
    ),
    themeFiles: Object.values(manifest.themes ?? {})
      .flatMap((theme) => Object.values(theme))
      .flatMap((block) => block.overrides ?? []),
  };
}

export async function validateDocument(name, data, validators) {
  const validate = validators[name];
  if (!validate)
    return { ok: false, errors: [`unknown document type: ${name}`] };
  const okSchema = validate(data);
  const errors = [];
  if (!okSchema) errors.push(formatErrors(validate.errors));
  if (name === "tokens" && okSchema && data.layers) {
    errors.push(...checkTokensDocument(data));
  }
  if (name === "rules" || name === "anti-slop") {
    errors.push(...checkCatalogPlaceholders(data, "rules"));
  }
  if (name === "reasoning") {
    errors.push(...checkCatalogPlaceholders(data, "entries"));
  }
  const filtered = errors.filter(Boolean);
  return { ok: filtered.length === 0, errors: filtered };
}

export async function validateTokenFiles(
  validators,
  examplesDir = EXAMPLES_DIR,
) {
  const errors = [];
  const bundle = await loadTokensBundle(examplesDir);

  const manifestResult = await validateDocument(
    "tokens",
    bundle.manifest,
    validators,
  );
  if (!manifestResult.ok) {
    errors.push(...manifestResult.errors.map((e) => `tokens.json: ${e}`));
  }

  for (const [name, file] of Object.entries(bundle.collectionFiles)) {
    const data = bundle.layers[name];
    const validate = validators.collection;
    if (!validate(data)) {
      errors.push(`${file}: ${formatErrors(validate.errors)}`);
    }
  }

  for (const rel of bundle.themeFiles) {
    const data = await readJson(join(examplesDir, rel));
    const validate = validators.themeOverrides;
    if (!validate(data)) {
      errors.push(`${rel}: ${formatErrors(validate.errors)}`);
    }
  }

  if (errors.length === 0) {
    errors.push(...checkTokensDocument(bundle.document));
  }

  return {
    ok: errors.filter(Boolean).length === 0,
    errors: errors.filter(Boolean),
    bundle,
  };
}

export async function validateExamples(validators) {
  const results = [];
  for (const [name, files] of Object.entries(SOURCE_FILES)) {
    if (name === "tokens") {
      const result = await validateTokenFiles(validators);
      results.push({ name, file: files.example, ...result });
      continue;
    }
    const data = await readJson(join(EXAMPLES_DIR, files.example));
    const result = await validateDocument(name, data, validators);
    results.push({ name, file: files.example, ...result });
  }
  return results;
}

/** Rules files for layout patterns, not components (t60u). */
const PATTERN_IDS = new Set(["form-layout"]);

export async function validateComponentRules(ajv = createAjv()) {
  const schema = await readJson(
    join(SCHEMA_DIR, "component-rules.schema.json"),
  );
  const validate = ajv.compile({ ...schema, $id: undefined });
  const dir = join(EXAMPLES_DIR, "component-rules");
  const names = (await readdir(dir)).filter((n) => n.endsWith(".rules.json"));
  const components = await readJson(join(EXAMPLES_DIR, "components.json"));
  const ids = new Set(components.components.map((c) => c.id));
  const results = [];
  for (const name of names) {
    const data = await readJson(join(dir, name));
    const errors = [];
    if (!validate(data)) {
      for (const e of validate.errors ?? [])
        errors.push(`${e.instancePath} ${e.message}`);
    }
    if (!ids.has(data.componentId) && !PATTERN_IDS.has(data.componentId))
      errors.push(`componentId ${data.componentId} is not in components.json`);
    if (data.layout) {
      // Layout values (form-layout) must match the tokens they name.
      const lt = await readJson(
        join(EXAMPLES_DIR, "tokens", "components.tokens.json"),
      );
      const bt = await readJson(
        join(EXAMPLES_DIR, "tokens", "base.tokens.json"),
      );
      const find = (path) => {
        const walk = (root) =>
          path.split(".").reduce((o, k) => (o == null ? o : o[k]), root);
        return walk(lt) ?? walk(bt);
      };
      for (const [key, l] of Object.entries(data.layout)) {
        if (!l.token) continue;
        let v = find(String(l.token).replace(/[{}]/g, ""))?.$value;
        // Follow component -> component aliases (form.gap.row -> button.group.gap.40 -> size.8).
        for (
          let i = 0;
          i < 5 && typeof v === "string" && /^\{.+\}$/.test(v);
          i++
        ) {
          const next = find(v.replace(/[{}]/g, ""))?.$value;
          if (next === undefined) break;
          v = next;
        }
        const px = /^\{size\.(\d+)\}$/.exec(String(v))
          ? Number(RegExp.$1)
          : typeof v === "object"
            ? v?.value
            : parseFloat(String(v));
        if (px !== l.value)
          errors.push(
            `layout.${key}: token ${l.token} is ${v}, rules say ${l.value}`,
          );
      }
    }
    const strict = new Set(
      (data.groupRules ?? [])
        .filter((r) => r.class === "strict")
        .map((r) => r.id),
    );
    for (const pr of data.prohibitions ?? []) strict.delete(pr.id);
    for (const id of strict)
      errors.push(`strict group rule ${id} is missing from prohibitions`);
    const comp = components.components.find((c) => c.id === data.componentId);
    for (const [key, axis] of [
      ["variantUsage", "variant"],
      ["sizeUsage", "size"],
    ]) {
      const allowed = comp?.variants?.[axis]?.values ?? [];
      for (const u of data[key] ?? [])
        if (!allowed.includes(u[axis]))
          errors.push(`${key}: ${axis} ${u[axis]} is not in components.json`);
    }
    // The agent rules MD (packages/spec/rules/<id>.rules.md) is the source of
    // truth; this JSON is its machine mirror. Check that they agree.
    const mdPath = join(SPEC_ROOT, "rules", `${data.componentId}.rules.md`);
    const md = await readFile(mdPath, "utf8").catch(() => null);
    if (md === null) errors.push(`missing ${relative(SPEC_ROOT, mdPath)}`);
    else {
      const mdRules = new Map(
        [
          ...md.matchAll(
            /^### `([a-z0-9-]+)` — (STRICT|RECOMMENDATION) · (\w+)/gm,
          ),
        ].map((m) => [m[1], { cls: m[2].toLowerCase(), status: m[3] }]),
      );
      for (const r of data.groupRules ?? []) {
        const m = mdRules.get(r.id);
        if (!m) errors.push(`rule ${r.id} is missing from the MD`);
        else if (m.cls !== r.class || m.status !== r.status)
          errors.push(
            `rule ${r.id}: MD says ${m.cls}/${m.status}, JSON ${r.class}/${r.status}`,
          );
        if (!md.includes(r.summary))
          errors.push(`rule ${r.id}: summary differs from the MD`);
        mdRules.delete(r.id);
      }
      for (const id of mdRules.keys())
        errors.push(`MD rule ${id} is missing from the JSON`);
      for (const u of [...(data.variantUsage ?? []), ...(data.sizeUsage ?? [])])
        if (!md.includes(u.use))
          errors.push(`usage text differs from the MD: ${u.use}`);
    }
    results.push({
      file: `component-rules/${name}`,
      ok: errors.length === 0,
      errors,
    });
  }
  return results;
}

export async function validateComponentStyles() {
  const schema = await readJson(
    join(SCHEMA_DIR, "component-styles.schema.json"),
  );
  const validate = ajvCompile(schema);
  const dir = join(EXAMPLES_DIR, "component-styles");
  const names = (await readdir(dir)).filter((n) => n.endsWith(".styles.json"));
  const components = await readJson(join(EXAMPLES_DIR, "components.json"));
  const ids = new Set([
    ...components.components.map((c) => c.id),
    ...PATTERN_IDS,
  ]);
  const bundle = await loadTokensBundle();
  const table = bundle.layers;
  const results = [];
  const seen = new Set();
  for (const name of names) {
    const data = await readJson(join(dir, name));
    const errors = [];
    if (!validate(data)) {
      for (const e of validate.errors ?? [])
        errors.push(`${e.instancePath} ${e.message}`);
    }
    if (!ids.has(data.componentId))
      errors.push(`componentId ${data.componentId} is not in components.json`);
    seen.add(data.componentId);
    const flat = collectLayerTokens(table);
    for (const [path, token] of Object.entries(data.tokens ?? {})) {
      const node = flat.get(path);
      if (!node) errors.push(`unknown token ${path}`);
      else if (JSON.stringify(node.$value) !== JSON.stringify(token.light))
        errors.push(`token ${path} light value does not match the source`);
    }
    if (!data.motion?.bindings?.length)
      errors.push("motion.bindings is required");
    results.push({
      file: `component-styles/${name}`,
      ok: errors.length === 0,
      errors,
    });
  }
  for (const id of ids) {
    if (!seen.has(id))
      results.push({
        file: `component-styles/${id}.styles.json`,
        ok: false,
        errors: ["missing style file"],
      });
  }
  return results;
}

function ajvCompile(schema) {
  const ajv = createAjv();
  return ajv.compile({ ...schema, $id: undefined });
}

/**
 * Component defaults in the React code must match components.json (and the
 * generated components.ts).
 */
const REACT_SOURCES = {
  button: "button.tsx",
  "text-field": "text-field.tsx",
  tabs: "tabs.tsx",
  multiselect: "multiselect.tsx",
  select: "select.tsx",
  popover: "popover.tsx",
  "list-item": "list-item.tsx",
  hotkey: "hotkey.tsx",
  "text-area": "textarea.tsx",
  avatar: "avatar.tsx",
  "avatar-group": "avatar.tsx",
  switch: "switch.tsx",
  radio: "radio.tsx",
  checkbox: "checkbox.tsx",
  badge: "badge.tsx",
  label: "label.tsx",
  tooltip: "tooltip.tsx",
  card: "card.tsx",
  list: "list.tsx",
  "text-motion": "text-motion.tsx",
  motion: "motion.tsx",
};

function readDestructuredDefaults(source, componentName) {
  const start = source.search(
    new RegExp(`export function ${componentName}\\s*\\(`),
  );
  if (start === -1) return null;
  const open = source.indexOf("{", start);
  const close = source.indexOf("}", open);
  if (open === -1 || close === -1) return null;
  const params = source.slice(open + 1, close);
  const defaults = {};
  for (const m of params.matchAll(
    /(?:^|,)\s*([A-Za-z_$][\w$]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|(-?\d+(?:\.\d+)?|true|false))\s*(?=,|$)/g,
  )) {
    defaults[m[1]] = m[2] ?? m[3] ?? m[4];
  }
  return defaults;
}

export async function validateComponentDefaults() {
  const errors = [];
  const components = await readJson(join(EXAMPLES_DIR, "components.json"));
  const reactSrc = join(SPEC_ROOT, "..", "react", "src");
  const generated = await readFile(
    join(SPEC_ROOT, "..", "tokens", "generated", "components.ts"),
    "utf8",
  ).catch(() => "");
  for (const comp of components.components ?? []) {
    const file = REACT_SOURCES[comp.id];
    if (!file) continue;
    const source = await readFile(join(reactSrc, file), "utf8").catch(
      () => null,
    );
    if (source === null) {
      errors.push(`missing packages/react/src/${file}`);
      continue;
    }
    const codeDefaults = readDestructuredDefaults(source, comp.exportName);
    if (!codeDefaults) {
      errors.push(`cannot find export function ${comp.exportName} in ${file}`);
      continue;
    }
    for (const [axis, spec] of Object.entries(comp.variants ?? {})) {
      if (spec?.default === undefined) continue;
      const expected = String(spec.default);
      const actual = codeDefaults[axis];
      if (actual === undefined) {
        errors.push(
          `${comp.id}: prop "${axis}" has no default in packages/react/src/${file} (components.json default "${expected}")`,
        );
      } else if (String(actual) !== expected) {
        errors.push(
          `${comp.id}: default ${axis} is "${actual}" in packages/react/src/${file}, but components.json says "${expected}"`,
        );
      }
      const cap = axis[0].toUpperCase() + axis.slice(1);
      const gen = generated.match(
        new RegExp(`export const default${comp.exportName}${cap} = "([^"]*)"`),
      );
      if (gen && gen[1] !== expected) {
        errors.push(
          `${comp.id}: generated components.ts default${comp.exportName}${cap} is "${gen[1]}", but components.json says "${expected}"`,
        );
      }
    }
  }
  return [
    {
      file: "component defaults (code vs components.json)",
      ok: errors.length === 0,
      errors,
    },
  ];
}

/**
 * Shared size table (components.json sizeScale, t59u) must match the
 * button.size.* and text-field.size.* tokens and the typography body roles.
 */
export async function validateSizeScale() {
  const errors = [];
  const components = await readJson(join(EXAMPLES_DIR, "components.json"));
  const scale = components.sizeScale;
  if (!scale) return [];
  const tokens = await readJson(
    join(EXAMPLES_DIR, "tokens", "components.tokens.json"),
  );
  const typo = await readJson(
    join(EXAMPLES_DIR, "tokens", "typography.tokens.json"),
  );
  const num = (alias) => Number(String(alias).match(/\.(\d+)\}$/)?.[1]);
  const at = (obj, path) =>
    path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj)?.$value;
  const expect = (where, actual, wanted) => {
    if (actual !== wanted)
      errors.push(`${where} is ${actual}, sizeScale says ${wanted}`);
  };
  if (scale.label) {
    expect(
      "text-field.label.font.size",
      at(tokens, "text-field.label.font.size"),
      `{typography.size.${scale.label.typography}}`,
    );
    expect(
      "text-field.label.line-height",
      at(tokens, "text-field.label.line-height"),
      `{typography.line-height.${scale.label.typography}}`,
    );
  }
  if (scale.clear) {
    expect(
      "text-field.clear.size",
      num(at(tokens, "text-field.clear.size")),
      scale.clear.size,
    );
    expect(
      "text-field.clear.hit-size",
      num(at(tokens, "text-field.clear.hit-size")),
      scale.clear.hitSize,
    );
  }
  for (const [n, row] of Object.entries(scale.sizes ?? {})) {
    const t = row.typography;
    expect(
      `typography.size.${t}`,
      num(at(typo, `typography.size.${t}`)),
      row.fontSize,
    );
    expect(
      `typography.line-height.${t}`,
      num(at(typo, `typography.line-height.${t}`)),
      row.lineHeight,
    );
    const pair = scale.textToIcon?.pairs?.[String(row.fontSize)];
    if (pair !== undefined)
      expect(`sizeScale.sizes.${n}.icon (textToIcon)`, row.icon, pair);
    for (const comp of ["button", "text-field"]) {
      const base = `${comp}.size.${n}`;
      expect(`${base}.height`, num(at(tokens, `${base}.height`)), row.height);
      expect(
        `${base}.icon.size`,
        num(at(tokens, `${base}.icon.size`)),
        row.icon,
      );
      expect(
        `${base}.font.size`,
        at(tokens, `${base}.font.size`),
        `{typography.size.${t}}`,
      );
      expect(
        `${base}.line-height`,
        at(tokens, `${base}.line-height`),
        `{typography.line-height.${t}}`,
      );
    }
    const b = `button.size.${n}`;
    expect(
      `${b}.padding-inline`,
      num(at(tokens, `${b}.padding-inline`)),
      row.button?.paddingInline,
    );
    expect(
      `${b}.label.padding-inline`,
      num(at(tokens, `${b}.label.padding-inline`)),
      row.button?.labelPaddingInline,
    );
    expect(`${b}.gap`, num(at(tokens, `${b}.gap`)), row.button?.gap);
    expect(
      `${b}.gap + label inset (icon-to-label distance)`,
      row.button?.gap + row.button?.labelPaddingInline,
      row.button?.iconLabelGap,
    );
    expect(
      `${b}.rounded.border.radius`,
      num(at(tokens, `${b}.rounded.border.radius`)),
      row.radius,
    );
    const f = `text-field.size.${n}`;
    expect(
      `${f}.padding-inline`,
      num(at(tokens, `${f}.padding-inline`)),
      row.textField?.paddingInline,
    );
    expect(
      `${f}.input.padding-inline`,
      num(at(tokens, `${f}.input.padding-inline`)),
      row.textField?.inputPaddingInline,
    );
    expect(
      `${f}.border.radius`,
      num(at(tokens, `${f}.border.radius`)),
      row.radius,
    );
  }
  // Textarea (t68u): same text, paddings and radius as TextField; the block
  // padding is the TextField inline padding. Every size token must alias the
  // matching text-field.size.N token (no second source of truth).
  for (const [n, row] of Object.entries(scale.sizes ?? {})) {
    const a = `text-area.size.${n}`;
    const f = `text-field.size.${n}`;
    for (const p of [
      "padding-inline",
      "input.padding-inline",
      "border.radius",
      "font.size",
      "line-height",
      "icon.size",
    ])
      expect(`${a}.${p}`, at(tokens, `${a}.${p}`), `{${f}.${p}}`);
    expect(
      `${a}.padding-block`,
      at(tokens, `${a}.padding-block`),
      `{${f}.padding-inline}`,
    );
    expect(
      `${a}.padding-block (sizeScale textArea.paddingBlock)`,
      row.textArea?.paddingBlock,
      row.textField?.paddingInline,
    );
  }
  return [
    {
      file: "size scale (components.json sizeScale vs tokens)",
      ok: errors.length === 0,
      errors,
    },
  ];
}

export async function listInvalidFixtures() {
  const dir = join(SPEC_ROOT, "tests/fixtures/invalid");
  const names = await readdir(dir);
  return names.filter((n) => n.endsWith(".json")).map((n) => join(dir, n));
}

async function main() {
  const validators = await loadValidators();
  const results = [
    ...(await validateExamples(validators)),
    ...(await validateComponentRules()),
    ...(await validateComponentStyles()),
    ...(await validateComponentDefaults()),
    ...(await validateSizeScale()),
  ];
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
