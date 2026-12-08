import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders text with a bullet by default (neutral, filled, 20)", () => {
    render(<Badge>Active</Badge>);
    const b = screen.getByText("Active");
    expect(b).toHaveAttribute("data-variant", "neutral");
    expect(b).toHaveAttribute("data-appearance", "filled");
    expect(b).toHaveAttribute("data-size", "20");
    expect(b.querySelector("[data-bullet]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("hides the bullet", () => {
    render(<Badge bullet={false}>3</Badge>);
    expect(screen.getByText("3").querySelector("[data-bullet]")).toBeNull();
  });

  it("maps variant × appearance and size to --gd-badge-* tokens only", () => {
    render(
      <Badge variant="warning" appearance="tinted" size="28">
        Pending
      </Badge>,
    );
    const b = screen.getByText("Pending");
    expect(b.className).toContain("bg-(--gd-badge-warning-tinted-background)");
    expect(b.className).toContain(
      "text-(--gd-badge-warning-tinted-foreground)",
    );
    expect(b.className).toContain("h-(--gd-badge-size-28-height)");
    expect(b.querySelector("[data-bullet]")?.className).toContain(
      "bg-(--gd-badge-warning-tinted-bullet)",
    );
    expect(b.className).toContain("duration-(--gd-badge-transition-duration)");
    expect(b.className).not.toMatch(/#[0-9a-f]{3,6}|\d+px/i);
  });

  it("is axe clean with a labelled count", async () => {
    const { container } = render(
      <Badge aria-label="3 selected" role="img">
        3
      </Badge>,
    );
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });
});
