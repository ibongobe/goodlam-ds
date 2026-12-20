import { expect, it } from "vitest";
import {
  type ComponentInput,
  checkViolations,
  getComponentRules,
  loadCatalog,
} from "../src/catalog";

const catalog = loadCatalog();
it("resolves every public name to a complete canonical contract", () => {
  for (const component of catalog.components) {
    const r = getComponentRules(catalog, String(component.name));
    expect(r).toMatchObject({
      stop: false,
      componentId: component.id,
      stylesJson: { componentId: component.id },
      rulesJson: { componentId: component.id },
      rulesMarkdown: expect.any(String),
    });
  }
  expect(
    getComponentRules({ ...catalog, componentStyles: {} }, "Button").stop,
  ).toBe(true);
});
it("rejects unknown axes, motion overrides and incompatible card radii", () => {
  const examples: ComponentInput[] = [
    { id: "button", props: { varient: "neon" } },
    { id: "motion", props: { duration: "850ms" } },
    { id: "card", props: { layout: "row", radius: "standard" } },
  ];
  for (const component of examples) {
    expect(checkViolations(catalog, { component }).violations).toHaveLength(1);
  }
});
it("keeps the form example aligned to the vertical gap", () => {
  const r = getComponentRules(catalog, "form-layout");
  expect(r).toMatchObject({
    stop: false,
    rulesMarkdown: expect.not.stringContaining("form.gap.vertical (16 px)"),
    rulesJson: { layout: { verticalGap: { value: 8 } } },
  });
});
