import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkTokensDocument,
  collectLayerTokens,
  createAjv,
  EXAMPLES_DIR,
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

  it("rejects a tokens document without layers", async () => {
    const validators = await loadValidators();
    const data = await readJson(
      join(
        EXAMPLES_DIR,
        "../tests/fixtures/invalid/tokens.missing-layers.json",
      ),
    );
    const result = await validateDocument("tokens", data, validators);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/layers/i);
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
    const tokens = await readJson(join(EXAMPLES_DIR, "tokens.json"));
    const table = collectLayerTokens(tokens.layers);
    const brand = resolveAlias("{brand.default}", table);
    expect(brand.ok).toBe(true);
    const missing = resolveAlias("{does.not.exist}", table);
    expect(missing.ok).toBe(false);
    const problems = checkTokensDocument({
      ...tokens,
      layers: {
        ...tokens.layers,
        role: {
          ...tokens.layers.role,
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

  it("requires userEditable on brand.default", async () => {
    const tokens = await readJson(join(EXAMPLES_DIR, "tokens.json"));
    const table = collectLayerTokens(tokens.layers);
    expect(
      table.get("brand.default")?.$extensions["com.goodlam"].userEditable,
    ).toBe(true);
  });

  it("builds an Ajv 2020-12 instance", () => {
    const ajv = createAjv();
    expect(ajv.opts).toBeDefined();
  });
});
