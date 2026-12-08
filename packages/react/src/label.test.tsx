import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Label } from "./label";

describe("Label", () => {
  it("renders the title and the description", () => {
    render(
      <Label description="Choose which projects can call MCP tools.">
        MCP tool usage
      </Label>,
    );
    expect(screen.getByText("MCP tool usage").tagName).toBe("LABEL");
    expect(
      screen.getByText("Choose which projects can call MCP tools."),
    ).toHaveAttribute("slot", "description");
  });

  it("hides the description when showDescription is false", () => {
    render(
      <Label description="Hidden" showDescription={false}>
        Title
      </Label>,
    );
    expect(screen.queryByText("Hidden")).toBeNull();
  });

  it("uses only --gd-label-* tokens and motion tokens", () => {
    render(<Label description="Help">Title</Label>);
    const title = screen.getByText("Title");
    expect(title.className).toContain("--gd-label-title-color-default");
    expect(title.className).toContain(
      "duration-(--gd-label-transition-duration)",
    );
    expect(title.className).not.toMatch(/#[0-9a-f]{3,6}|\d+px/i);
  });

  it("marks disabled parts", () => {
    render(
      <Label description="Help" isDisabled>
        Title
      </Label>,
    );
    expect(screen.getByText("Title")).toHaveAttribute("data-disabled");
    expect(screen.getByText("Help")).toHaveAttribute("data-disabled");
  });

  it("associates with an input through htmlFor (axe clean)", async () => {
    const { container } = render(
      <div>
        <Label htmlFor="email" description="We send invoices here.">
          Work email
        </Label>
        <input id="email" />
      </div>,
    );
    expect(screen.getByLabelText("Work email")).toBeInTheDocument();
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });
});
