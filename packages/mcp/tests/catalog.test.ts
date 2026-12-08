import { createRequire } from "node:module";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import {
  type ButtonGroupInput,
  checkViolations,
  findComponent,
  findToken,
  getComponentRules,
  listTokens,
  loadCatalog,
  resolveOrStop,
} from "../src/catalog";

const examplesDir = dirname(
  createRequire(import.meta.url).resolve("@goodlam/spec/examples/tokens.json"),
);

const catalog = loadCatalog(examplesDir);

describe("loadCatalog", () => {
  it("loads tokens, components, rules, and anti-slop from @goodlam/spec", () => {
    expect(catalog.tokens.length).toBeGreaterThan(100);
    expect(
      listTokens(catalog, "role").some(
        (token) => token.path === "brand.color.default",
      ),
    ).toBe(true);
    expect(findComponent(catalog, "button")?.id).toBe("button");
    expect(catalog.rules.length).toBeGreaterThan(0);
    expect(
      catalog.antiSlop.some((rule) => rule.id === "stop-on-missing-data"),
    ).toBe(true);
  });
});

describe("stop-on-missing-data", () => {
  it("returns the token when it exists", () => {
    const result = resolveOrStop(catalog, "token", "brand.color.default");
    expect(result.stop).toBe(false);
    if (!result.stop) {
      expect(findToken(catalog, "brand.color.default")?.layer).toBe("role");
      expect(result.data).toMatchObject({
        path: "brand.color.default",
        layer: "role",
      });
    }
  });

  it("stops and does not invent a missing token", () => {
    const result = resolveOrStop(catalog, "token", "brand.color.hover");
    expect(result.stop).toBe(true);
    if (result.stop) {
      expect(result.reason).toBe("missing-data");
      expect(result.requested).toEqual({
        type: "token",
        id: "brand.color.hover",
      });
      expect(result.message).toContain("Do not invent");
    }
  });

  it("stops for a missing component", () => {
    const result = resolveOrStop(catalog, "component", "accordion");
    expect(result.stop).toBe(true);
  });
});

describe("checkViolations", () => {
  it("accepts a proposed component alias to a base token (decision 2026-12-03)", () => {
    const result = checkViolations(catalog, {
      tokenPath: "button.accent.background.color.default",
      alias: "{color.green.500}",
    });
    expect(result.missing).toBeUndefined();
    expect(
      result.violations.some(
        (item) => item.rule === "scenarios-must-not-use-base",
      ),
    ).toBe(false);
  });

  it("reports base token use in a scenario", () => {
    const result = checkViolations(catalog, {
      alias: "{color.green.500}",
      scope: "scenario",
    });
    expect(
      result.violations.some(
        (item) => item.rule === "scenarios-must-not-use-base",
      ),
    ).toBe(true);
  });

  it("allows a role token in a scenario", () => {
    const result = checkViolations(catalog, {
      alias: "{brand.color.default}",
      scope: "scenario",
    });
    expect(result.violations).toEqual([]);
  });

  it("accepts a role alias and does not invent a missing token when the alias exists", () => {
    const result = checkViolations(catalog, {
      tokenPath: "button.accent.background.color.default",
      alias: "brand.color.default",
    });
    expect(result.missing).toBeUndefined();
    expect(
      result.violations.filter(
        (item) => item.path === "button.accent.background.color.default",
      ),
    ).toEqual([]);
  });

  it("stops when a proposed alias is not in the source of truth", () => {
    const result = checkViolations(catalog, {
      tokenPath: "button.accent.background.color.default",
      alias: "{brand.color.hover}",
    });
    expect(result.missing?.stop).toBe(true);
    expect(result.missing?.requested).toEqual({
      type: "token",
      id: "brand.color.hover",
    });
  });

  it("flags a raw hex or px value", () => {
    const hex = checkViolations(catalog, { rawValue: "#00ff00" });
    const px = checkViolations(catalog, { rawValue: "16px" });
    expect(
      hex.violations.some((item) => item.rule === "use-tokens-not-raw-values"),
    ).toBe(true);
    expect(
      px.violations.some((item) => item.rule === "use-tokens-not-raw-values"),
    ).toBe(true);
  });
});

describe("checkViolations group (button group STRICT rules, t34u)", () => {
  const rules = (group: ButtonGroupInput) =>
    checkViolations(catalog, { group }).violations.map((v) => v.rule);

  it("accepts one primary with secondary buttons and the right gap", () => {
    expect(
      rules({
        buttons: [
          { variant: "secondary", size: "40" },
          { variant: "secondary", size: "40" },
          { variant: "primary", size: "40" },
        ],
        gap: "{button.group.gap.40}",
      }),
    ).toEqual([]);
    expect(
      rules({
        buttons: [
          { variant: "outline", size: "40" },
          { variant: "accent", size: "40" },
        ],
        gap: 8,
      }),
    ).toEqual([]);
  });

  it("rejects primary and accent together", () => {
    expect(
      rules({
        buttons: [
          { variant: "accent", size: "40" },
          { variant: "primary", size: "40" },
        ],
      }),
    ).toContain("button-group-one-emphasis");
  });

  it("rejects danger next to an emphasis button", () => {
    expect(
      rules({
        buttons: [
          { variant: "danger", size: "40" },
          { variant: "primary", size: "40" },
        ],
      }),
    ).toContain("button-group-emphasis-companions");
  });

  it("rejects mixed supporting styles", () => {
    expect(
      rules({
        buttons: [
          { variant: "ghost", size: "40" },
          { variant: "secondary", size: "40" },
          { variant: "primary", size: "40" },
        ],
      }),
    ).toContain("button-group-single-secondary-style");
  });

  it("rejects mixed sizes, wrong gap, two danger, two loading", () => {
    expect(
      rules({
        buttons: [
          { variant: "secondary", size: "32" },
          { variant: "primary", size: "40" },
        ],
      }),
    ).toContain("button-group-same-size");
    expect(
      rules({
        buttons: [
          { variant: "secondary", size: "40" },
          { variant: "primary", size: "40" },
        ],
        gap: "{size.24}",
      }),
    ).toContain("button-group-gap-token");
    expect(
      rules({
        buttons: [
          { variant: "danger", size: "40" },
          { variant: "danger", size: "40" },
        ],
      }),
    ).toContain("button-group-one-danger");
    expect(
      rules({
        buttons: [
          { variant: "secondary", size: "40", state: "loading" },
          { variant: "primary", size: "40", state: "loading" },
        ],
      }),
    ).toContain("button-group-one-loading");
  });

  it("allows icon-only buttons (no design rule against them)", () => {
    expect(
      rules({
        buttons: [
          { variant: "ghost", size: "40", iconOnly: true },
          { variant: "ghost", size: "40", iconOnly: true },
        ],
      }),
    ).toEqual([]);
  });

  it("stops on unknown variants", () => {
    expect(rules({ buttons: [{ variant: "tertiary", size: "40" }] })).toContain(
      "stop-on-missing-data",
    );
  });
});

describe("getComponentRules (t46u)", () => {
  it("returns the agent rules MD, the JSON mirror, and the API contract", () => {
    const result = getComponentRules(catalog, "button");
    expect(result.stop).toBe(false);
    if (result.stop) return;
    expect(result.rulesMarkdown).toContain("# Button rules for agents");
    expect(result.rulesJson?.componentId).toBe("button");
    expect(result.api?.id).toBe("button");
  });

  it("stops for an unknown component and lists known components", () => {
    const result = getComponentRules(catalog, "dialog");
    expect(result.stop).toBe(true);
    if (!result.stop) return;
    expect(result.message).toContain("Known components: button");
  });

  it("lists typography tokens when filtering by the typography layer", () => {
    const tokens = listTokens(catalog, "typography");
    expect(tokens.length).toBeGreaterThan(0);
    expect(tokens.every((t) => t.layer === "typography")).toBe(true);
  });
});

describe("TextField (t57u, t59u)", () => {
  it("returns the TextField rules MD, JSON mirror and API contract", () => {
    const result = getComponentRules(catalog, "text-field");
    expect(result.stop).toBe(false);
    if (result.stop) return;
    expect(result.rulesMarkdown).toContain("# TextField rules for agents");
    expect(result.rulesJson?.componentId).toBe("text-field");
    expect(result.api?.id).toBe("text-field");
  });

  it("text-field tokens alias base, role or typography only", () => {
    const tokens = listTokens(catalog, "component").filter((t) =>
      t.path.startsWith("text-field."),
    );
    expect(tokens.length).toBeGreaterThan(20);
    for (const t of tokens) {
      const target = String(t.value).replace(/[{}]/g, "");
      const layer = catalog.tokens.find((x) => x.path === target)?.layer;
      expect(["base", "role", "typography"]).toContain(layer);
    }
  });

  it("accepts every Button size (t59u) and no longer flags non-40 sizes", () => {
    for (const size of ["48", "44", "40", "36", "32", "28"]) {
      const { violations } = checkViolations(catalog, { textField: { size } });
      expect(violations).toEqual([]);
    }
  });

  it("reports text-field-designed-sizes for an undesigned size or a custom height", () => {
    const bySize = checkViolations(catalog, { textField: { size: "30" } });
    expect(bySize.violations.map((v) => v.rule)).toEqual([
      "text-field-designed-sizes",
    ]);
    const byHeight = checkViolations(catalog, {
      textField: { size: "40", height: "46px" },
    });
    expect(byHeight.violations[0]?.rule).toBe("text-field-designed-sizes");
    expect(byHeight.violations[0]?.severity).toBe("error");
  });

  it("reports an icon that does not match the size (13 px text -> 18 px icon)", () => {
    const ok = checkViolations(catalog, {
      textField: { size: "40", iconSize: 18 },
    });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      textField: { size: "40", iconSize: 20 },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "text-field-icon-size-follows-text",
    ]);
  });

  it("reports mixed sizes in one form row", () => {
    const ok = checkViolations(catalog, {
      textField: { size: "40", row: [{ component: "button", size: "40" }] },
    });
    expect(ok.violations).toEqual([]);
    const bad = checkViolations(catalog, {
      textField: { size: "40", row: [{ component: "button", size: "32" }] },
    });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "text-field-row-same-size",
    ]);
  });

  it("Textarea: rules, sizes and tokens are in the catalog", () => {
    const result = getComponentRules(catalog, "text-area");
    expect(result.stop).toBe(false);
    if (result.stop) return;
    expect(result.rulesMarkdown).toContain("# Textarea rules for agents");
    expect(result.rulesJson?.componentId).toBe("text-area");
    expect(result.api?.id).toBe("text-area");
    expect(result.sizeScale).not.toBeNull();
    const tokens = listTokens(catalog, "component").filter((t) =>
      t.path.startsWith("text-area."),
    );
    expect(tokens.length).toBeGreaterThanOrEqual(80);
    expect(tokens.map((t) => t.path)).toContain("text-area.height.min");
    expect(tokens.map((t) => t.path)).toContain("text-area.counter.gap");
  });

  it("Textarea: every size is accepted, an undesigned size is not", () => {
    for (const size of ["48", "44", "40", "36", "32", "28"]) {
      const { violations } = checkViolations(catalog, { textArea: { size } });
      expect(violations).toEqual([]);
    }
    const bad = checkViolations(catalog, { textArea: { size: "30" } });
    expect(bad.violations.map((v) => v.rule)).toEqual([
      "text-area-designed-sizes",
    ]);
  });

  it("Textarea: reports height set with CSS and an inverted range", () => {
    const ok = checkViolations(catalog, {
      textArea: { minHeight: 120, maxHeight: 320 },
    });
    expect(ok.violations).toEqual([]);
    const css = checkViolations(catalog, { textArea: { cssHeight: "300px" } });
    expect(css.violations.map((v) => v.rule)).toEqual([
      "text-area-height-range",
    ]);
    const inverted = checkViolations(catalog, {
      textArea: { minHeight: 400, maxHeight: 120 },
    });
    expect(inverted.violations.map((v) => v.rule)).toEqual([
      "text-area-height-range",
    ]);
  });

  it("Textarea: needs an accessible name, maxLength for a counter, motion tokens and the HC theme", () => {
    const named = checkViolations(catalog, {
      textArea: { hasLabel: false, ariaLabel: true },
    });
    expect(named.violations).toEqual([]);
    const result = checkViolations(catalog, {
      textArea: {
        hasLabel: false,
        customCounter: true,
        customTransition: true,
        highContrastOverride: true,
      },
    });
    expect(result.violations.map((v) => v.rule).sort()).toEqual([
      "text-area-accessible-name",
      "text-area-counter-from-max-length",
      "text-area-high-contrast",
      "text-area-motion-tokens",
    ]);
    for (const v of result.violations) expect(v.severity).toBe("error");
  });

  it("button icon size follows the size table", () => {
    const bad = checkViolations(catalog, {
      group: { buttons: [{ variant: "accent", size: "40", iconSize: 20 }] },
    });
    expect(bad.violations.map((v) => v.rule)).toContain(
      "button-icon-size-follows-text",
    );
  });

  it("get_component_rules returns the shared size table for sized components", () => {
    const result = getComponentRules(catalog, "button");
    if (result.stop) throw new Error("button missing");
    const sizes = (
      result.sizeScale as {
        sizes: Record<string, { icon: number; fontSize: number }>;
      }
    ).sizes;
    expect(sizes["40"]).toMatchObject({ icon: 18, fontSize: 13 });
  });
});

describe("Form layout (t60u)", () => {
  it("returns the form-layout rules MD and JSON through get_component_rules", () => {
    const result = getComponentRules(catalog, "form-layout");
    expect(result.stop).toBe(false);
    if (result.stop) return;
    expect(result.rulesMarkdown).toContain("# Form layout rules for agents");
    expect(result.rulesJson?.componentId).toBe("form-layout");
    expect(result.api).toBeNull();
  });

  it("accepts 16 px and the token, flags other vertical gaps (STRICT)", () => {
    const ok = checkViolations(catalog, {
      formLayout: {
        direction: "vertical",
        gaps: [16, "16px", "{form.gap.vertical}"],
      },
    });
    expect(ok.violations).toHaveLength(0);
    const bad = checkViolations(catalog, {
      formLayout: { direction: "vertical", gaps: [16, 24, "12px"] },
    });
    expect(bad.violations.map((x) => x.rule)).toEqual([
      "form-layout-vertical-gap",
      "form-layout-vertical-gap",
    ]);
  });

  it("horizontal input + button: accepts the button group gap (8 at 40), flags others", () => {
    const ok = checkViolations(catalog, {
      formLayout: {
        direction: "horizontal",
        between: "input-button",
        gaps: [8, "{button.group.gap.40}", "{form.gap.row}"],
      },
    });
    expect(ok.violations).toHaveLength(0);
    const bad = checkViolations(catalog, {
      formLayout: {
        direction: "horizontal",
        between: "input-button",
        gaps: [10],
      },
    });
    expect(bad.violations.map((x) => x.rule)).toEqual(["form-layout-row-gap"]);
    expect(bad.violations[0]?.message).toContain("8 px");
  });

  it("horizontal input + text: minimum 16", () => {
    const r = checkViolations(catalog, {
      formLayout: {
        direction: "horizontal",
        between: "input-text",
        gaps: [8, 16, 24],
      },
    });
    expect(r.violations.map((x) => x.rule)).toEqual([
      "form-layout-input-text-row",
    ]);
  });

  it("actions and section gaps 32, row alignment to the field box", () => {
    const ok = checkViolations(catalog, {
      formLayout: {
        actionsGap: 32,
        sectionGap: "{form.gap.section}",
        buttonAlignment: "field-box",
      },
    });
    expect(ok.violations).toHaveLength(0);
    const bad = checkViolations(catalog, {
      formLayout: { actionsGap: 16, sectionGap: 24, buttonAlignment: "label" },
    });
    expect(bad.violations.map((x) => x.rule)).toEqual([
      "form-layout-actions-after-fields",
      "form-layout-section-gap",
      "form-layout-row-alignment",
    ]);
  });

  it("form.gap.vertical is a 16 px token", () => {
    const t = catalog.tokens.find((x) => x.path === "form.gap.vertical");
    expect(t?.value).toBe("{size.16}");
  });
});
