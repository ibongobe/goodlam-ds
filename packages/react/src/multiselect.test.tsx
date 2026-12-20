import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { Multiselect } from "./multiselect";

const ITEMS = [
  { id: "a", label: "Value" },
  { id: "b", label: "value2" },
  { id: "c", label: "value3" },
  { id: "d", label: "Other" },
];

describe("Multiselect", () => {
  it("field: comma-separated value and a neutral count Badge; name includes the count (axe clean)", async () => {
    const { container } = render(
      <Multiselect
        label="Label"
        description="You are verifying a registered company."
        items={ITEMS}
        defaultValue={["a", "b", "c"]}
        size="48"
      />,
    );
    const btn = screen.getByRole("button", {
      name: "Label Value, value2, value3, 3 selected",
    });
    expect(btn).toHaveAttribute("aria-haspopup", "dialog");
    expect(btn).toHaveAccessibleDescription(
      "You are verifying a registered company.",
    );
    const count = btn.querySelector("[data-count]") as HTMLElement;
    expect(count).toHaveTextContent("3");
    expect(count).toHaveAttribute("data-variant", "neutral");
    expect(count.className).toContain(
      "[--gd-badge-size-20-height:var(--sel-ch)]",
    );
    const root = btn.closest("[data-multiselect]") as HTMLElement;
    expect(root.getAttribute("style")).toContain(
      "var(--gd-select-size-48-count-height)",
    );
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("pressing the chevron opens the popover", () => {
    render(<Multiselect label="Label" items={ITEMS} placeholder="Players" />);
    const trigger = document.querySelector(
      "[data-select-trigger]",
    ) as HTMLElement;
    fireEvent.click(trigger.querySelector("[data-chevron]") as HTMLElement);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("placeholder and no badge when nothing is selected", () => {
    render(<Multiselect label="Label" items={ITEMS} placeholder="Players" />);
    const btn = screen.getByRole("button", { name: /Label/ });
    expect(btn).toHaveTextContent("Players");
    expect(btn.querySelector("[data-count]")).toBeNull();
  });

  it("opens the ListPopover search variant; picking updates the field and onChange", async () => {
    const onChange = vi.fn();
    render(
      <Multiselect
        label="Label"
        items={ITEMS}
        defaultValue={["a"]}
        onChange={onChange}
        size="40"
        name="players"
      />,
    );
    const btn = screen.getByRole("button", { name: /Label/ });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByLabelText("Search")),
    );
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(document.querySelector("[data-popover]")).toHaveAttribute(
      "data-size",
      "36",
    );
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Other" }));
    expect(onChange).toHaveBeenLastCalledWith(["a", "d"]);
    expect(btn).toHaveTextContent("Value, Other");
    expect(
      [
        ...document.querySelectorAll('input[type="hidden"][name="players"]'),
      ].map((i) => (i as HTMLInputElement).value),
    ).toEqual(["a", "d"]);
  });

  it("plain variant: no search, no tabs", () => {
    render(
      <Multiselect
        label="Label"
        items={ITEMS}
        isSearchable={false}
        defaultOpen
      />,
    );
    expect(screen.queryByLabelText("Search")).toBeNull();
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.getAllByRole("menuitemcheckbox")).toHaveLength(4);
  });

  it("danger, disabled, loading, skeleton", () => {
    const { rerender } = render(
      <Multiselect
        label="Label"
        items={ITEMS}
        isInvalid
        errorMessage="Pick at least one."
      />,
    );
    const btn = screen.getByRole("button", { name: /Label/ });
    expect(document.querySelector("[data-multiselect]")).toHaveAttribute(
      "data-invalid",
    );
    expect(btn).toHaveAccessibleDescription("Pick at least one.");
    rerender(<Multiselect label="Label" items={ITEMS} isDisabled />);
    expect(screen.getByRole("button", { name: /Label/ })).toBeDisabled();
    rerender(<Multiselect label="Label" items={ITEMS} isPending />);
    expect(
      screen
        .getByRole("button", { name: /Label/ })
        .querySelector("[data-spinner]"),
    ).toBeTruthy();
    rerender(<Multiselect label="Label" items={ITEMS} isSkeleton />);
    expect(document.querySelector("[data-multiselect]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
