import { fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./select";

const ITEMS = [
  { id: "ru", label: "Russia" },
  { id: "kz", label: "Kazakhstan" },
  { id: "am", label: "Armenia", isDisabled: true },
];

describe("Select", () => {
  it("trigger shows the placeholder, label and helper; no count badge (axe clean)", async () => {
    const { container } = render(
      <Select
        label="Country"
        description="Where the company is registered."
        items={ITEMS}
        placeholder="Choose a country"
        size="48"
      />,
    );
    const btn = screen.getByRole("button", { name: /Country/ });
    expect(btn).toHaveTextContent("Choose a country");
    expect(btn).toHaveAttribute("aria-expanded", "false");
    expect(btn).toHaveAccessibleDescription("Where the company is registered.");
    expect(btn.querySelector("[data-count]")).toBeNull();
    expect(btn.querySelector("[data-chevron]")?.className).toContain(
      "group-aria-expanded/field:rotate-180",
    );
    expect(btn.querySelector("[data-chevron]")?.className).toContain(
      "ease-(--gd-select-chevron-transition-easing)",
    );
    const root = btn.closest("[data-size]") as HTMLElement;
    expect(root.getAttribute("style")).toContain(
      "var(--gd-select-size-48-height)",
    );
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("opens a listbox in the Popover, picks one option with a checkmark, closes", () => {
    const onChange = vi.fn();
    render(
      <Select
        label="Country"
        items={ITEMS}
        onChange={onChange}
        defaultOpen
        size="44"
      />,
    );
    const list = screen.getByRole("listbox");
    const opts = within(list).getAllByRole("option");
    expect(opts).toHaveLength(3);
    for (const o of opts) expect(o).toHaveAttribute("data-size", "40");
    expect(opts[2]).toHaveAttribute("aria-disabled", "true");
    expect(document.querySelector("[data-popover]")).toHaveAttribute(
      "data-size",
      "40",
    );
    fireEvent.click(opts[1] as HTMLElement);
    expect(onChange).toHaveBeenCalledWith("kz");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("button", { name: /Country/ })).toHaveTextContent(
      "Kazakhstan",
    );
  });

  it("checkmark on the selected option; indicator none hides it", () => {
    const { unmount } = render(
      <Select label="Country" items={ITEMS} defaultValue="ru" defaultOpen />,
    );
    const marks = document.querySelectorAll("[data-checkmark]");
    expect(marks).toHaveLength(3);
    expect(marks[0]?.className).toContain("opacity-100");
    expect(marks[1]?.className).toContain("opacity-0");
    unmount();
    render(
      <Select
        label="Country"
        items={ITEMS}
        defaultValue="ru"
        indicator="none"
        defaultOpen
      />,
    );
    expect(document.querySelectorAll("[data-checkmark]")).toHaveLength(0);
  });

  it("danger, disabled, loading and skeleton states", () => {
    const { rerender } = render(
      <Select
        label="Country"
        items={ITEMS}
        isInvalid
        errorMessage="Choose a country."
      />,
    );
    expect(screen.getByText("Choose a country.")).toBeTruthy();
    rerender(<Select label="Country" items={ITEMS} isDisabled />);
    expect(screen.getByRole("button", { name: /Country/ })).toBeDisabled();
    rerender(<Select label="Country" items={ITEMS} isPending />);
    const btn = screen.getByRole("button", { name: /Country/ });
    expect(btn.querySelector("[data-spinner]")).toBeTruthy();
    expect(btn.querySelector("[data-chevron]")).toBeNull();
    rerender(<Select label="Country" items={ITEMS} isSkeleton />);
    expect(document.querySelector("[data-skeleton]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("pressing the chevron or the leading icon opens the list", () => {
    const { unmount } = render(<Select label="Country" items={ITEMS} />);
    const chevron = document.querySelector("[data-chevron]") as HTMLElement;
    fireEvent.click(chevron);
    expect(screen.getByRole("listbox")).toBeTruthy();
    unmount();

    render(
      <Select
        label="Country"
        items={ITEMS}
        iconBefore={
          <svg data-testid="leading" viewBox="0 0 16 16" aria-hidden>
            <circle cx="8" cy="8" r="6" />
          </svg>
        }
      />,
    );
    fireEvent.click(screen.getByTestId("leading"));
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  it("hidden label keeps the name", () => {
    render(<Select label="Country" isLabelHidden items={ITEMS} />);
    expect(screen.getByRole("button", { name: /Country/ })).toBeTruthy();
  });
});
