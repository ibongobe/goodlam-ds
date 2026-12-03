import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BRAND_TOKEN_PATH,
  checkTokensDocument,
  collectLayerTokens,
  createAjv,
  EXAMPLES_DIR,
  loadTokensBundle,
  loadValidators,
  readJson,
  resolveAlias,
  validateDocument,
  validateExamples,
} from "../scripts/validate.mjs";

describe("JSON source of truth", () => {
  it("validates all example documents", async () => {
    const validators = await loadValidators();
    const results = await validateExamples(validators);
    for (const result of results) {
      expect(result.errors, result.file).toEqual([]);
      expect(result.ok, result.file).toBe(true);
    }
  });

  it("rejects a tokens manifest without collections", async () => {
    const validators = await loadValidators();
    const data = await readJson(
      join(
        EXAMPLES_DIR,
        "../tests/fixtures/invalid/tokens.missing-collections.json",
      ),
    );
    const result = await validateDocument("tokens", data, validators);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/collections/i);
  });

  it("rejects an empty rules list", async () => {
    const validators = await loadValidators();
    const data = await readJson(
      join(EXAMPLES_DIR, "../tests/fixtures/invalid/rules.empty.json"),
    );
    const result = await validateDocument("rules", data, validators);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/minItems|fewer|items/i);
  });

  it("resolves aliases across layers and detects missing ones", async () => {
    const { document } = await loadTokensBundle();
    const layers = document.layers as Record<string, Record<string, unknown>>;
    const table = collectLayerTokens(layers);
    const brand = resolveAlias(`{${BRAND_TOKEN_PATH}}`, table);
    expect(brand.ok).toBe(true);
    const missing = resolveAlias("{does.not.exist}", table);
    expect(missing.ok).toBe(false);
    const problems = checkTokensDocument({
      ...document,
      layers: {
        ...layers,
        role: {
          ...layers.role,
          broken: {
            $value: "{missing.token}",
            $description: "invalid alias fixture",
          },
        },
      },
    });
    expect(problems.some((item) => item.includes("unresolved alias"))).toBe(
      true,
    );
  });

  it("requires userEditable on brand.color.default", async () => {
    const { document } = await loadTokensBundle();
    const table = collectLayerTokens(document.layers);
    expect(
      table.get(BRAND_TOKEN_PATH)?.$extensions["com.goodlam"].userEditable,
    ).toBe(true);
  });

  it("accepts component tokens that alias base and rejects raw values", async () => {
    const { document } = await loadTokensBundle();
    const layers = document.layers as Record<string, Record<string, unknown>>;
    const component = layers.component ?? {};
    const problems = checkTokensDocument({
      ...document,
      layers: {
        ...layers,
        component: {
          ...component,
          button: {
            ...(component.button as Record<string, unknown>),
            "base-ref": {
              $type: "color",
              $value: "{color.green.500}",
              $description: "valid: component aliases base",
            },
            "illegal-raw": {
              $type: "color",
              $value: "#00fb64",
              $description: "invalid: component holds a raw value",
            },
          },
        },
      },
    });
    expect(problems.some((item) => item.includes("illegal-raw"))).toBe(true);
    expect(problems.some((item) => item.includes("base-ref"))).toBe(false);
  });

  it("accepts $deprecated on a token", async () => {
    const validators = await loadValidators();
    const validate = validators.collection;
    if (!validate) throw new Error("collection schema is not registered");
    const ok = validate({
      $schema: "../schemas/token-collection.schema.json",
      $description: "fixture",
      color: {
        old: {
          $type: "color",
          $value: {
            colorSpace: "srgb",
            components: [0, 0, 0],
            hex: "#000000",
          },
          $deprecated: "use color.neutral.1000 instead",
        },
      },
    });
    expect(validate.errors ?? [], "schema errors").toEqual([]);
    expect(ok).toBe(true);
  });

  it("builds an Ajv 2020-12 instance", () => {
    const ajv = createAjv();
    expect(ajv.opts).toBeDefined();
  });
});

describe("component defaults (code vs components.json)", () => {
  it("React Button defaults match components.json (size 48, variant accent)", async () => {
    const { validateComponentDefaults } = await import(
      "../scripts/validate.mjs"
    );
    const results = await validateComponentDefaults();
    expect(results[0]?.errors).toEqual([]);
  });
});
