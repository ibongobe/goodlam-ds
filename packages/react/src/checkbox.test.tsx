import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Checkbox, CheckboxGroup } from "./checkbox";

describe("Checkbox", () => {
  it("toggles with a click and exposes the checked state", async () => {
    render(<Checkbox>Email me updates</Checkbox>);
    const input = screen.getByRole("checkbox", { name: "Email me updates" });
    expect(input).not.toBeChecked();
    fireEvent.click(input);
    expect(input).toBeChecked();
  });

  it("renders indeterminate with a dash", () => {
    const { container } = render(
      <Checkbox isIndeterminate>Select all</Checkbox>,
    );
    expect(container.querySelector("[data-indeterminate]")).not.toBeNull();
    expect(container.querySelector("path")?.getAttribute("d")).toBe("M4 8h8");
  });

  it("uses --gd-checkbox-* tokens and motion tokens only, size from the group", () => {
    const { container } = render(
      <CheckboxGroup label="Notifications" size="15">
        <Checkbox value="email">Email</Checkbox>
      </CheckboxGroup>,
    );
    const control = container.querySelector(
      "[data-checkbox] > span[aria-hidden]",
    );
    expect(control?.className).toContain(
      "size-(--gd-checkbox-size-15-control)",
    );
    expect(control?.className).toContain(
      "duration-(--gd-checkbox-transition-duration)",
    );
    expect(control?.className).not.toMatch(/#[0-9a-f]{3,6}|\d+px/i);
  });

  it("group: Label on top names the group (axe clean)", async () => {
    const { container } = render(
      <CheckboxGroup label="Notifications" description="Pick any.">
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="push">Push</Checkbox>
        <Checkbox value="sms" isDisabled>
          SMS
        </Checkbox>
      </CheckboxGroup>,
    );
    expect(screen.getByRole("group", { name: "Notifications" })).toBeTruthy();
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("marks invalid", () => {
    const { container } = render(<Checkbox isInvalid>Accept terms</Checkbox>);
    expect(container.querySelector("[data-invalid]")).not.toBeNull();
  });
});
