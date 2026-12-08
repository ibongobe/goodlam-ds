import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { Menu } from "react-aria-components/Menu";
import { describe, expect, it, vi } from "vitest";
import { ListItem } from "./list-item";
import { ListItemSizeContext } from "./list-size-context";

describe("ListItem", () => {
  it("is a menuitem with label, description, Hotkey and chevron (axe clean)", async () => {
    const onAction = vi.fn();
    const { container } = render(
      <Menu aria-label="Game" onAction={onAction}>
        <ListItem
          id="settings"
          description="Rules and timing"
          hotkey={["⌘", ","]}
          hasChevron
        >
          Настройки игры
        </ListItem>
      </Menu>,
    );
    const item = screen.getByRole("menuitem", { name: "Настройки игры" });
    expect(item).toHaveAccessibleDescription("Rules and timing");
    expect(item.querySelector("[data-hotkey]")).not.toBeNull();
    fireEvent.click(item);
    expect(onAction.mock.calls[0]?.[0]).toBe("settings");
    const res = await axe.run(container);
    expect(res.violations).toEqual([]);
  });

  it("shows the checkbox box with multiple selection (menuitemcheckbox)", () => {
    render(
      <Menu
        aria-label="Players"
        selectionMode="multiple"
        defaultSelectedKeys={["a"]}
      >
        <ListItem id="a">Anna</ListItem>
        <ListItem id="b">Boris</ListItem>
      </Menu>,
    );
    const a = screen.getByRole("menuitemcheckbox", { name: "Anna" });
    expect(a).toHaveAttribute("aria-checked", "true");
    expect(
      a
        .querySelector("[data-checkbox-indicator]")
        ?.hasAttribute("data-selected"),
    ).toBe(true);
    const b = screen.getByRole("menuitemcheckbox", { name: "Boris" });
    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-checked", "true");
  });

  it("danger and disabled use --gd-list-item-* tokens; size comes from context", () => {
    render(
      <ListItemSizeContext.Provider value="28">
        <Menu aria-label="Danger">
          <ListItem id="end" variant="danger">
            Завершить ведение
          </ListItem>
          <ListItem id="off" isDisabled>
            Off
          </ListItem>
        </Menu>
      </ListItemSizeContext.Provider>,
    );
    const end = screen.getByRole("menuitem", { name: "Завершить ведение" });
    expect(end).toHaveAttribute("data-size", "28");
    expect(end.className).toContain(
      "text-(--gd-list-item-danger-foreground-color-default)",
    );
    expect(end.getAttribute("style")).toContain(
      "var(--gd-list-item-size-28-min-height)",
    );
    const layer = end.querySelector("span[aria-hidden]");
    expect(layer?.className).toContain(
      "bg-(--gd-list-item-danger-state-layer-color)",
    );
    expect(layer?.className).toContain(
      "group-data-hovered/li:opacity-(--gd-list-item-state-layer-opacity-hover)",
    );
    expect(end.className).not.toMatch(/#[0-9a-f]{3,6}|\d+px/i);
    expect(screen.getByRole("menuitem", { name: "Off" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});
