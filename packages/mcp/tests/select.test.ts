import { createRequire } from "node:module";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkViolations,
  getComponentRules,
  listTokens,
  loadCatalog,
  STRICT_CHECKS,
} from "../src/catalog";

const examplesDir = dirname(
  createRequire(import.meta.url).resolve("@goodlam/spec/examples/tokens.json"),
);
const catalog = loadCatalog(examplesDir);

describe.each(["select", "multiselect"])("%s", (id) => {
  it("returns the rules MD, JSON mirror, API contract and the TextField size scale", () => {
    const r = getComponentRules(catalog, id);
    if (r.stop) throw new Error("stop");
    expect(r.rulesJson?.componentId).toBe(id);
    expect(r.api?.id).toBe(id);
    expect(r.sizeScale).not.toBeNull();
    expect(r.rulesMarkdown).toContain(
      "When high contrast mode is enabled (it applies to the whole theme at the top level), components use higher-contrast colors and harder shadows.",
    );
    expect(r.rulesMarkdown).toContain(`\`${id}-high-contrast\``);
    expect(r.rulesMarkdown).toContain(`\`${id}-motion-tokens\``);
    const ids = new Set(
      ((r.rulesJson?.prohibitions ?? []) as Array<{ id: string }>).map(
        (p) => p.id,
      ),
    );
    const c = STRICT_CHECKS[id] ?? {};
    for (const rule of [
      ...Object.values(c.axes ?? {}),
      ...(c.overrides ? [c.overrides] : []),
    ])
      expect(ids.has(rule)).toBe(true);
  });

  it("STRICT: TextField sizes only, no style overrides", () => {
    expect(
      checkViolations(catalog, { component: { id, props: { size: "48" } } })
        .violations,
    ).toEqual([]);
    const bad = checkViolations(catalog, {
      component: { id, props: { size: "38" }, overrides: ["height"] },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      `${id}-field-tokens`,
      `${id}-field-tokens`,
    ]);
  });
});

describe("select tokens", () => {
  it("alias text-field (or Badge / ListItem) wherever TextField has the value; new ones alias base, role or typography", () => {
    const tokens = listTokens(catalog, "component").filter((t) =>
      t.path.startsWith("select."),
    );
    expect(tokens.length).toBeGreaterThan(40);
    const byPath = new Map(catalog.tokens.map((x) => [x.path, x]));
    let aliases = 0;
    for (const t of tokens) {
      const target = String(t.value).replace(/[{}]/g, "");
      const hit = byPath.get(target);
      expect(hit).toBeTruthy();
      if (hit?.layer === "component") {
        expect(target).toMatch(/^(text-field|badge|list-item)\./);
        aliases++;
      } else expect(["base", "role", "typography"]).toContain(hit?.layer);
    }
    expect(aliases).toBeGreaterThan(30);
    expect(byPath.get("select.size.48.height")?.value).toBe(
      "{text-field.size.48.height}",
    );
  });
});
