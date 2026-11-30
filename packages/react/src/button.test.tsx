import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("renders a button with the given label", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("has no axe accessibility violations", async () => {
    const { container } = render(<Button>Save</Button>);
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
