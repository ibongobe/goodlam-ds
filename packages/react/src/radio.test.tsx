import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Radio, RadioGroup } from "./radio";

describe("Radio", () => {
  it("selects one option in a group with the Label on top (axe clean)", async () => {
    const { container } = render(
      <RadioGroup
        label="Access"
        description="Who can open it."
        defaultValue="team"
      >
        <Radio value="private">Private</Radio>
        <Radio value="team">Team</Radio>
        <Radio value="public">Public</Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole("radiogroup", { name: "Access" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Public" }));
    expect(screen.getByRole("radio", { name: "Public" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Team" })).not.toBeChecked();
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("uses --gd-radio-* tokens; the dot scales in with motion tokens", () => {
    const { container } = render(
      <RadioGroup label="Plan" size="11">
        <Radio value="m">Monthly</Radio>
      </RadioGroup>,
    );
    const control = container.querySelector("[data-radio] > span[aria-hidden]");
    expect(control?.className).toContain("size-(--gd-radio-size-11-control)");
    const dot = control?.lastElementChild;
    expect(dot?.className).toContain("size-(--gd-radio-size-11-dot)");
    expect(dot?.className).toContain("duration-(--gd-radio-mark-duration)");
    expect(control?.className).not.toMatch(/#[0-9a-f]{3,6}|\d+px/i);
  });
});
