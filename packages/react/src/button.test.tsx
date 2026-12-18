import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Button, type ButtonSize, type ButtonVariant } from "./button";

const VARIANTS: ButtonVariant[] = [
  "accent",
  "primary",
  "tinted",
  "secondary",
  "ghost",
  "danger",
  "danger-tinted",
];
const SIZES: ButtonSize[] = ["48", "44", "40", "36", "32", "28"];
const Icon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="6" />
  </svg>
);

describe("Button", () => {
  it("renders a button with the given label", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("defaults to variant accent and size 40 (t47u)", () => {
    render(<Button>Save</Button>);
    const style = screen.getByRole("button").getAttribute("style") ?? "";
    expect(style).toContain("--gd-button-accent-background-color-default");
    expect(style).toContain("--gd-button-size-40-height");
  });

  it("maps every variant and size to its --gd-button tokens", () => {
    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        const { unmount } = render(
          <Button variant={variant} size={size}>
            Save
          </Button>,
        );
        const cls = screen.getByRole("button").getAttribute("style") ?? "";
        expect(cls).toContain(
          `--gd-button-${variant}-background-color-default`,
        );
        expect(cls).toContain(`--gd-button-${variant}-state-layer-color`);
        expect(cls).toContain(`--gd-button-size-${size}-height`);
        unmount();
      }
    }
  });

  it("shape: pill by default, rounded uses the per-size TextField radius (t59u)", () => {
    render(
      <div>
        <Button>Pill</Button>
        <Button shape="rounded" size="48">
          Rounded
        </Button>
      </div>,
    );
    const pill = screen.getByRole("button", { name: "Pill" });
    const rounded = screen.getByRole("button", { name: "Rounded" });
    expect(pill.style.getPropertyValue("--b-r")).toBe(
      "var(--gd-button-size-40-pill-border-radius)",
    );
    expect(rounded.style.getPropertyValue("--b-r")).toBe(
      "var(--gd-button-size-48-rounded-border-radius)",
    );
  });

  it("secondary uses the border width and border color tokens", () => {
    render(<Button variant="secondary">Back</Button>);
    const cls = screen.getByRole("button").getAttribute("style") ?? "";
    expect(cls).toContain("--gd-button-secondary-border-width-default");
    expect(cls).toContain("--gd-button-secondary-border-color-hover");
  });

  it("has a state layer for hover and pressed", () => {
    const { container } = render(<Button>Save</Button>);
    const layer = container.querySelector("button > span");
    expect(layer?.className).toContain("group-data-hovered:opacity-(--b-op-h)");
    expect(layer?.className).toContain("group-data-pressed:opacity-(--b-op-p)");
  });

  it("loading keeps the label for width, shows a spinner, and sets aria-busy", () => {
    const { container } = render(<Button isPending>Save changes</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toHaveAttribute("data-pending");
    expect(screen.getByText("Save changes")).toBeInTheDocument();
    expect(container.querySelector("[data-spinner]")).not.toBeNull();
  });

  it("disabled and skeleton are not interactive", () => {
    const { rerender } = render(<Button isDisabled>Save</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
    rerender(<Button isSkeleton>Save</Button>);
    const btn = document.querySelector("[data-skeleton]");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-hidden", "true");
  });

  it("renders icon slots and icon-only buttons with an accessible name", () => {
    render(
      <>
        <Button iconBefore={<Icon />} iconAfter={<Icon />}>
          Next
        </Button>
        <Button aria-label="Close" variant="ghost" iconBefore={<Icon />} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("has no axe violations across variants and states", async () => {
    const { container } = render(
      <div>
        {VARIANTS.map((v) => (
          <div key={v}>
            <Button variant={v}>Save</Button>
            <Button variant={v} isDisabled>
              Save
            </Button>
            <Button variant={v} isPending>
              Save
            </Button>
            <Button variant={v} isSkeleton>
              Save
            </Button>
            <Button variant={v} aria-label="Close" iconBefore={<Icon />} />
          </div>
        ))}
      </div>,
    );
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
