import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "./checkbox";
import { Radio, RadioGroup } from "./radio";
import { Switch } from "./switch";

/**
 * Touch hit area (t73u, proposal). jsdom has no pointer media queries, so the
 * test checks the generated classes: the 44 px area is a pointer-coarse
 * pseudo-element on the root and uses the component token, never padding or a
 * bigger visual control.
 */
describe("touch hit area", () => {
  it("Checkbox: coarse-pointer pseudo-element from checkbox.touch-target.size", () => {
    const { container } = render(<Checkbox>Remember me</Checkbox>);
    const root = container.querySelector("[data-checkbox]");
    const cls = root?.className ?? "";
    expect(cls).toContain("pointer-coarse:before:absolute");
    expect(cls).toContain("--gd-checkbox-touch-target-size");
    expect(cls).toContain("pointer-coarse:before:end-0");
  });
  it("Checkbox without a label centers a square on the control", () => {
    const { container } = render(<Checkbox aria-label="Select row" />);
    const cls = container.querySelector("[data-checkbox]")?.className ?? "";
    expect(cls).toContain(
      "pointer-coarse:before:w-(--gd-checkbox-touch-target-size)",
    );
    expect(cls).not.toContain("pointer-coarse:before:end-0");
  });
  it("Radio: coarse-pointer pseudo-element from radio.touch-target.size (t76u)", () => {
    const { container } = render(
      <RadioGroup aria-label="Billing">
        <Radio value="a">Monthly</Radio>
      </RadioGroup>,
    );
    const cls = container.querySelector("[data-radio]")?.className ?? "";
    expect(cls).toContain("pointer-coarse:before:absolute");
    expect(cls).toContain("--gd-radio-touch-target-size");
    expect(cls).toContain("pointer-coarse:before:end-0");
  });
  it("Radio without a label centers a square on the control", () => {
    const { container } = render(
      <RadioGroup aria-label="Billing">
        <Radio value="b" aria-label="Option B" />
      </RadioGroup>,
    );
    const cls = container.querySelector("[data-radio]")?.className ?? "";
    expect(cls).toContain(
      "pointer-coarse:before:w-(--gd-radio-touch-target-size)",
    );
    expect(cls).not.toContain("pointer-coarse:before:end-0");
  });
  it("Switch: coarse-pointer 44 px pseudo-element, at least the track", () => {
    const { container } = render(<Switch aria-label="Notifications" />);
    const cls = container.querySelector("[data-switch]")?.className ?? "";
    expect(cls).toContain("pointer-coarse:before:absolute");
    expect(cls).toContain("--gd-switch-touch-target-size");
    expect(cls).toContain(
      "pointer-coarse:before:w-[max(100%,var(--gd-switch-touch-target-size))]",
    );
  });
  it("the visual control does not change size", () => {
    const { container } = render(<Switch aria-label="Notifications" />);
    const track = container.querySelector(
      "[data-switch] span[aria-hidden='true']",
    );
    expect(track?.className).toContain("--gd-switch-size-20-track-height");
  });
});
