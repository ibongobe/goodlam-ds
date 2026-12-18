import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { TextField } from "./text-field";

const Icon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="6" />
  </svg>
);

function press(el: Element, type: "pointerdown" | "mousedown" = "pointerdown") {
  const EventCtor = type === "pointerdown" ? PointerEvent : MouseEvent;
  const event = new EventCtor(type, { bubbles: true, cancelable: true });
  el.dispatchEvent(event);
  return event;
}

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

  it("loading: the spinner replaces icon after, slot after and clear stay, aria-busy", () => {
    const { container } = render(
      <TextField
        label="Name"
        defaultValue="Ann"
        isPending
        slotAfter={<b data-testid="sa">s</b>}
        iconAfter={<Icon />}
      />,
    );
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("textbox")).not.toBeDisabled();
    expect(container.querySelector("[data-spinner]")).not.toBeNull();
    expect(container.querySelectorAll("svg")).toHaveLength(1); // the clear x only
    expect(screen.getByTestId("sa")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });

  it("skeleton is disabled and hidden from assistive tech", () => {
    const { container } = render(<TextField label="Name" isSkeleton />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("data-skeleton");
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("input")).toBeDisabled();
  });

  it("renders icon before, slot before, input, clear, slot after, icon after in this order (Figma 111:578)", () => {
    const { container } = render(
      <TextField
        label="Site"
        defaultValue="x"
        iconBefore={<Icon />}
        slotBefore={<b>https://</b>}
        slotAfter={<b>.com</b>}
        iconAfter={<Icon />}
      />,
    );
    const field = container.querySelector("input")?.parentElement;
    const order = Array.from(field?.children ?? []).map(
      (el) =>
        el.getAttribute("data-slot") ??
        (el.tagName === "BUTTON" ? "clear" : el.tagName.toLowerCase()),
    );
    expect(order).toEqual([
      "span", // layer
      "span", // icon before
      "before",
      "input",
      "clear",
      "after",
      "span", // icon after
    ]);
    expect(container.querySelectorAll("span[aria-hidden] > svg")).toHaveLength(
      2,
    );
  });

  it("clear button: only with a value, clears it and returns focus", () => {
    const onChange = vi.fn();
    const empty = render(<TextField label="Name" />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    empty.unmount();
    render(<TextField label="Name" defaultValue="Ann" onChange={onChange} />);
    const clear = screen.getByRole("button", { name: "Clear" });
    fireEvent.click(clear);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("");
    expect(onChange).toHaveBeenCalledWith("");
    expect(document.activeElement).toBe(input);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("clear is a plain type=button with a 24 px hit area, hidden until focus or hover", () => {
    const { container } = render(
      <TextField label="Name" defaultValue="Ann" slotAfter={<Icon />} />,
    );
    const clear = screen.getByRole("button", { name: "Clear" });
    expect(clear.tagName).toBe("BUTTON");
    expect(clear).toHaveAttribute("type", "button");
    expect(clear.nextElementSibling).toHaveAttribute("data-slot", "after");
    expect(clear.className).toContain("invisible");
    expect(clear.className).toContain("size-(--gd-text-field-clear-hit-size)");
    expect(clear.className).toContain("group-data-focus-within/field:visible");
    expect(clear.className).toContain("group-data-hovered/field:visible");
    // the visible circle is the 14 px token, inside the 24 px hit area
    expect(clear.firstElementChild?.className).toContain(
      "size-(--gd-text-field-clear-size)",
    );
    expect(container.querySelector("[data-slot=after]")).not.toBeNull();
  });

  it("no clear button when disabled, skeleton or isClearable={false}", () => {
    render(
      <div>
        <TextField label="A" defaultValue="x" isDisabled />
        <TextField label="B" defaultValue="x" isSkeleton />
        <TextField label="C" defaultValue="x" isClearable={false} />
      </div>,
    );
    expect(screen.queryAllByRole("button", { name: "Clear" })).toHaveLength(0);
  });

  it("controlled value: clear calls onChange and the parent owns the value", () => {
    const onChange = vi.fn();
    render(<TextField label="Name" value="Ann" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith("");
  });

  it("maps each size onto text-field.size.N tokens", () => {
    for (const size of ["48", "44", "40", "36", "32", "28"] as const) {
      const { container, unmount } = render(
        <TextField label="Name" size={size} />,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute("data-size", size);
      expect(root.style.getPropertyValue("--tf-h")).toBe(
        `var(--gd-text-field-size-${size}-height)`,
      );
      expect(root.style.getPropertyValue("--tf-r")).toBe(
        `var(--gd-text-field-size-${size}-border-radius)`,
      );
      unmount();
    }
  });

  it("is styled only by --gd-text-field tokens", () => {
    const { container } = render(<TextField label="Name" />);
    const html = container.innerHTML;
    expect(html).toContain("--gd-text-field-size-40-height");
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
          slotAfter={<Icon />}
          defaultValue="Value"
        />
      </div>,
    );
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it("uses the Label primitive: label description is described, helper too", () => {
    render(
      <TextField
        label="Workspace"
        labelDescription="Shown to your team."
        description="Helper text."
      />,
    );
    const input = screen.getByRole("textbox", { name: "Workspace" });
    const ids = (input.getAttribute("aria-describedby") ?? "").split(" ");
    const texts = ids.map((id) => document.getElementById(id)?.textContent);
    expect(texts).toContain("Shown to your team.");
    expect(texts).toContain("Helper text.");
    expect(document.querySelector("[data-label]")).not.toBeNull();
  });

  it("pressing the field padding, edge, icon, or slot focuses the input", () => {
    render(
      <TextField
        label="Site"
        iconBefore={<Icon />}
        slotBefore={<b>https://</b>}
        iconAfter={<Icon />}
      />,
    );
    const input = screen.getByRole("textbox");
    const field = input.parentElement as HTMLElement;
    expect(input.className).toContain("h-full");
    expect(input.className).toContain("flex-1");
    expect(input.className).toContain("min-w-0");
    expect(field.className).toContain("cursor-text");

    const edge = press(field);
    expect(edge.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(input);

    input.blur();
    press(field, "mousedown");
    expect(document.activeElement).toBe(input);

    input.blur();
    const icon = field.querySelector("svg") as SVGElement;
    press(icon);
    expect(document.activeElement).toBe(input);

    input.blur();
    press(screen.getByText("https://"));
    expect(document.activeElement).toBe(input);
  });

  it("pressing the clear button does not cancel its click", () => {
    render(<TextField label="Name" defaultValue="Ann" />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    const clear = screen.getByRole("button", { name: "Clear" });
    expect(press(clear).defaultPrevented).toBe(false);
    fireEvent.click(clear);
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
  });

  it("a disabled field does not focus from a press on the box", () => {
    render(<TextField label="Name" isDisabled />);
    const input = screen.getByRole("textbox");
    const down = press(input.parentElement as HTMLElement);
    expect(down.defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(input);
  });

  it("a read-only field still focuses from a press on the box", () => {
    render(<TextField label="Name" isReadOnly defaultValue="Ann" />);
    const input = screen.getByRole("textbox");
    press(input.parentElement as HTMLElement);
    expect(document.activeElement).toBe(input);
  });

  it("clicking the inline label focuses the input", () => {
    render(<TextField label="Name" labelPlacement="inline-end" />);
    const input = screen.getByRole("textbox");
    const name = screen.getByText("Name");
    expect(name.closest("label")).toHaveAttribute("for", input.id);
    press(name);
    expect(document.activeElement).toBe(input);
  });

  it("hides the label visually with isLabelHidden and keeps the name", () => {
    render(<TextField label="Search" isLabelHidden />);
    expect(screen.getByRole("textbox", { name: "Search" })).toBeTruthy();
    expect(document.querySelector("[data-label]")?.className ?? "").toContain(
      "sr-only",
    );
  });
});
