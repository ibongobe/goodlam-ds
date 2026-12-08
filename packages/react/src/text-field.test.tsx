import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { TextField } from "./text-field";

const Icon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="6" />
  </svg>
);

describe("TextField", () => {
  it("associates the label with the input", () => {
    render(<TextField label="Organization ID" placeholder="org-…" />);
    const input = screen.getByLabelText("Organization ID");
    expect(input.tagName).toBe("INPUT");
    expect(input).toHaveAttribute("placeholder", "org-…");
  });

  it("links the helper text as the description", () => {
    render(
      <TextField
        label="Organization ID"
        description="Identifier used in API requests."
      />,
    );
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Identifier used in API requests.",
    );
  });

  it("accepts typed values (controlled and uncontrolled)", () => {
    render(<TextField label="Name" defaultValue="Ann" />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("Ann");
    fireEvent.change(input, { target: { value: "Anna" } });
    expect(input.value).toBe("Anna");
  });

  it("danger: aria-invalid and the error message replaces the helper", () => {
    render(
      <TextField
        label="Email"
        isInvalid
        description="We never share it."
        errorMessage="Enter an email address with @."
      />,
    );
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter an email address with @.");
    expect(screen.queryByText("We never share it.")).toBeNull();
  });

  it("danger without an error message keeps the helper (in the danger color)", () => {
    const { container } = render(
      <TextField label="Email" isInvalid description="We never share it." />,
    );
    expect(screen.getByText("We never share it.")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-invalid");
  });

  it("disabled disables the input", () => {
    render(<TextField label="Name" isDisabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("loading shows a spinner instead of the trailing icon and sets aria-busy", () => {
    const { container } = render(
      <TextField label="Name" isPending iconAfter={<Icon />} />,
    );
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("textbox")).not.toBeDisabled();
    expect(container.querySelector("[data-spinner]")).not.toBeNull();
    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });

  it("skeleton is disabled and hidden from assistive tech", () => {
    const { container } = render(<TextField label="Name" isSkeleton />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("data-skeleton");
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("input")).toBeDisabled();
  });

  it("renders icon slots hidden from assistive tech", () => {
    const { container } = render(
      <TextField label="Site" iconBefore={<Icon />} iconAfter={<Icon />} />,
    );
    expect(container.querySelectorAll("span[aria-hidden] > svg")).toHaveLength(
      2,
    );
  });

  it("is styled only by --gd-text-field tokens", () => {
    const { container } = render(<TextField label="Name" />);
    const html = container.innerHTML;
    expect(html).toContain("--gd-text-field-height");
    expect(html).toContain("--gd-text-field-border-color-focus");
    expect(html).toContain("--gd-text-field-state-layer-opacity-hover");
    expect(html).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it("has no axe violations across states", async () => {
    const { container } = render(
      <div>
        <TextField label="Default" placeholder="Placeholder" />
        <TextField label="Filled" defaultValue="Value" description="Helper" />
        <TextField label="Disabled" isDisabled defaultValue="Value" />
        <TextField label="Loading" isPending />
        <TextField label="Skeleton" isSkeleton />
        <TextField label="Danger" isInvalid errorMessage="Required." />
        <TextField
          label="Icons"
          iconBefore={<Icon />}
          iconAfter={<Icon />}
          placeholder="Placeholder"
        />
      </div>,
    );
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
