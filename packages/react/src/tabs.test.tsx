import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

function Sample(props: {
  variant?: "underline" | "pills";
  size?: "48" | "44" | "40" | "36" | "32" | "28";
  onSelectionChange?: (k: unknown) => void;
}) {
  return (
    <Tabs
      variant={props.variant}
      size={props.size}
      defaultSelectedKey="all"
      onSelectionChange={props.onSelectionChange}
    >
      <TabList
        aria-label="Players"
        slotAfter={<button type="button">More</button>}
      >
        <Tab id="selected" count={3} icon={<svg data-testid="icon" />}>
          Selected
        </Tab>
        <Tab id="all">All items</Tab>
        <Tab id="archive" isDisabled>
          Archive
        </Tab>
      </TabList>
      <TabPanel id="selected">Three players</TabPanel>
      <TabPanel id="all">Every player</TabPanel>
      <TabPanel id="archive">Old</TabPanel>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("underline: tablist, tabs with icon and count, the right slot outside the tablist (axe clean)", async () => {
    const { container } = render(<Sample />);
    const list = screen.getByRole("tablist", { name: "Players" });
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveTextContent("Selected3");
    expect(tabs[0]?.querySelector("[data-count]")).not.toBeNull();
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[2]).toHaveAttribute("aria-disabled", "true");
    const more = screen.getByRole("button", { name: "More" });
    expect(list.contains(more)).toBe(false);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Every player");
    const root = container.querySelector("[data-variant]") as HTMLElement;
    expect(root.dataset.variant).toBe("underline");
    expect(root.getAttribute("style")).toContain(
      "var(--gd-tabs-size-40-height)",
    );
    expect(root.getAttribute("style")).toContain(
      "var(--gd-tabs-underline-size-40-gap)",
    );
    const bar = container.querySelector("[data-tabs-bar]") as HTMLElement;
    expect(bar.className).toContain("border-(--gd-tabs-underline-track-color)");
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("the selected tab holds the sliding indicator with the motion tokens", () => {
    const onChange = vi.fn();
    const { container } = render(<Sample onSelectionChange={onChange} />);
    const ind = () =>
      container.querySelectorAll<HTMLElement>("[data-indicator]");
    expect(ind()).toHaveLength(1);
    const tabs = screen.getAllByRole("tab");
    expect(tabs[1]?.contains(ind()[0] as HTMLElement)).toBe(true);
    const cls = (ind()[0] as HTMLElement).className;
    expect(cls).toContain("transition-[translate,width]");
    expect(cls).toContain("duration-(--gd-tabs-indicator-transition-duration)");
    expect(cls).toContain("ease-(--gd-tabs-indicator-transition-easing)");
    expect(cls).toContain("motion-reduce:transition-none");
    fireEvent.mouseDown(tabs[0] as HTMLElement);
    fireEvent.mouseUp(tabs[0] as HTMLElement);
    fireEvent.click(tabs[0] as HTMLElement);
    expect(onChange).toHaveBeenLastCalledWith("selected");
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Three players");
  });

  it("keyboard: arrows move and select, disabled tabs are skipped", () => {
    render(<Sample />);
    const tabs = screen.getAllByRole("tab");
    (tabs[1] as HTMLElement).focus();
    fireEvent.keyDown(tabs[1] as HTMLElement, { key: "ArrowRight" });
    // Archive is disabled, so focus wraps to the first tab.
    expect(document.activeElement).toBe(tabs[0]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });

  it("pills: gray tabs, a dark indicator, Badge turns light on the selected pill; count size follows the tab size", () => {
    const { container } = render(<Sample variant="pills" size="36" />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs[0]?.className).toContain(
      "bg-(--gd-tabs-pills-background-color-default)",
    );
    expect(tabs[0]?.className).toContain(
      "data-selected:[--gd-badge-neutral-filled-background:var(--gd-tabs-pills-count-background-color-selected)]",
    );
    expect(
      (container.querySelector("[data-indicator]") as HTMLElement).className,
    ).toContain("bg-(--gd-tabs-pills-background-color-selected)");
    expect(
      ((tabs[0] as HTMLElement).querySelector("[data-count]") as HTMLElement)
        .className,
    ).toContain("--gd-badge-size-16-height");
    const root = container.querySelector("[data-variant]") as HTMLElement;
    expect(root.getAttribute("style")).toContain(
      "var(--gd-tabs-pills-size-36-gap)",
    );
    expect(root.getAttribute("style")).toContain(
      "var(--gd-tabs-size-36-padding-inline)",
    );
  });

  it("size 48 uses the Button size 48 and a size 20 count", () => {
    const { container } = render(<Sample size="48" />);
    const root = container.querySelector("[data-variant]") as HTMLElement;
    expect(root.getAttribute("style")).toContain(
      "var(--gd-tabs-size-48-height)",
    );
    expect(
      (container.querySelector("[data-count]") as HTMLElement).className,
    ).toContain("--gd-badge-size-20-height");
  });
});
