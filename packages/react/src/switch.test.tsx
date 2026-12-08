import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Switch } from "./switch";

describe("Switch", () => {
  it("toggles with a click and is named by aria-label (axe clean)", async () => {
    const { container } = render(<Switch aria-label="Notifications" />);
    const sw = screen.getByRole("switch", { name: "Notifications" });
    expect(sw).not.toBeChecked();
    fireEvent.click(sw);
    expect(sw).toBeChecked();
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("respects isDisabled", () => {
    render(<Switch aria-label="Wi-Fi" isDisabled defaultSelected />);
    const sw = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(sw).toBeDisabled();
    expect(sw).toBeChecked();
  });

  it("uses --gd-switch-* tokens; the thumb moves with motion tokens", () => {
    const { container } = render(<Switch aria-label="Dark mode" size="16" />);
    const track = container.querySelector("[data-switch] > span[aria-hidden]");
    expect(track?.className).toContain("w-(--gd-switch-size-16-track-width)");
    const thumb = track?.lastElementChild;
    expect(thumb?.className).toContain("size-(--gd-switch-size-16-thumb)");
    expect(thumb?.className).toContain(
      "group-data-pressed:w-(--gd-switch-size-16-thumb-pressed)",
    );
    expect(thumb?.className).toContain("ease-(--gd-switch-thumb-easing)");
    expect(track?.className).not.toMatch(/#[0-9a-f]{3,6}|\d+px/i);
  });
});
