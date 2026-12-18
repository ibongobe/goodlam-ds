import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MOTION_PRESETS, Motion, MotionProvider } from "./motion";

describe("Motion", () => {
  it("exposes only named presets and maps each one to motion tokens", () => {
    for (const preset of MOTION_PRESETS) {
      const { unmount } = render(<Motion preset={preset}>Move</Motion>);
      const node = screen.getByText("Move").closest("[data-preset]");
      expect(node).toHaveAttribute("data-preset", preset);
      const cls = node?.className ?? "";
      expect(cls).toContain("--gd-motion-duration-");
      expect(cls).toContain("--gd-motion-easing-");
      expect(cls).not.toMatch(/duration-\d/);
      expect(cls).not.toContain("ease-in-out");
      expect(cls).not.toContain("cubic-bezier");
      unmount();
    }
  });

  it("drops spatial motion when MotionProvider asks for less motion", () => {
    render(
      <MotionProvider reduceMotion>
        <Motion preset="slide-up">Up</Motion>
      </MotionProvider>,
    );
    const provider = document.querySelector("[data-motion]");
    expect(provider).toHaveAttribute("data-motion", "reduce");
    expect(provider?.getAttribute("style") ?? "").toContain(
      "--gd-motion-duration-base: 0ms",
    );
    const node = screen.getByText("Up").closest("[data-preset]");
    expect(node?.className).toContain(
      "group-data-[motion=reduce]/motion:transform-none",
    );
  });
});
