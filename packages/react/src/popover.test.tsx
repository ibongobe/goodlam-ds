import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { Button } from "react-aria-components/Button";
import { DialogTrigger } from "react-aria-components/Dialog";
import { MenuTrigger } from "react-aria-components/Menu";
import { describe, expect, it } from "vitest";
import { ListItem } from "./list-item";
import { ListPopover } from "./list-popover";
import {
  POPOVER_MAX_HEIGHT,
  POPOVER_OFFSET,
  Popover,
  PopoverDialog,
  PopoverDivider,
  PopoverMenu,
  PopoverSection,
} from "./popover";

const GAME = (
  <MenuTrigger defaultOpen>
    <Button>Игра</Button>
    <Popover size="36">
      <PopoverMenu aria-label="Игра">
        <PopoverSection aria-label="Игра">
          <ListItem id="app">Заявка на игру</ListItem>
          <ListItem id="lineup">Стартовый состав</ListItem>
          <ListItem id="settings">Настройки игры</ListItem>
          <ListItem id="links">Подключения</ListItem>
        </PopoverSection>
        <PopoverDivider />
        <PopoverSection aria-label="Стороны">
          <ListItem id="mix">Замес</ListItem>
          <ListItem id="swap">Сменить стороны</ListItem>
        </PopoverSection>
        <PopoverDivider />
        <PopoverSection aria-label="Опасные действия">
          <ListItem id="end" variant="danger">
            Завершить ведение
          </ListItem>
          <ListItem id="forfeit" variant="danger">
            Техническое поражение
          </ListItem>
        </PopoverSection>
        <PopoverDivider />
        <PopoverSection aria-label="Навигация">
          <ListItem id="back">К списку игр</ListItem>
        </PopoverSection>
      </PopoverMenu>
    </Popover>
  </MenuTrigger>
);

describe("Popover", () => {
  it("list popover: menu with groups and separators, items take the popover size (axe clean)", async () => {
    render(GAME);
    const menu = screen.getByRole("menu", { name: "Игра" });
    expect(within(menu).getAllByRole("menuitem")).toHaveLength(9);
    expect(within(menu).getAllByRole("separator")).toHaveLength(3);
    expect(within(menu).getAllByRole("group")).toHaveLength(4);
    for (const it of within(menu).getAllByRole("menuitem"))
      expect(it).toHaveAttribute("data-size", "36");
    const pop = document.querySelector("[data-popover]");
    expect(pop?.className).toContain("shadow-(--gd-popover-shadow)");
    expect(pop?.className).toContain("ease-(--gd-popover-transition-easing)");
    expect(pop?.getAttribute("style")).toContain(
      "var(--gd-popover-size-36-border-radius)",
    );
    const res = await axe.run(document.body);
    expect(res.violations).toEqual([]);
  });

  it("closes on Escape", () => {
    render(GAME);
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("empty popover with a slot, and loading shows only a spinner", () => {
    const { rerender } = render(
      <DialogTrigger defaultOpen>
        <Button>Open</Button>
        <Popover>
          <PopoverDialog aria-label="Details">Slot content</PopoverDialog>
        </Popover>
      </DialogTrigger>,
    );
    expect(screen.getByRole("dialog", { name: "Details" })).toHaveTextContent(
      "Slot content",
    );
    rerender(
      <DialogTrigger defaultOpen>
        <Button>Open</Button>
        <Popover isLoading>
          <PopoverDialog aria-label="Details">Slot content</PopoverDialog>
        </Popover>
      </DialogTrigger>,
    );
    expect(screen.getByRole("progressbar", { name: "Loading" })).toBeTruthy();
    expect(screen.queryByText("Slot content")).toBeNull();
  });

  it("offset and max height mirror the popover tokens", () => {
    const tokens = JSON.parse(
      readFileSync(
        resolve(
          process.cwd(),
          "../spec/examples/tokens/components.tokens.json",
        ),
        "utf8",
      ),
    );
    const base = JSON.parse(
      readFileSync(
        resolve(process.cwd(), "../spec/examples/tokens/base.tokens.json"),
        "utf8",
      ),
    );
    const root = tokens.layers?.component ?? tokens;
    const px = (ref: string) => {
      const path = ref.replace(/[{}]/g, "").split(".");
      let n = base.layers?.base ?? base;
      for (const p of path) n = n[p];
      return Number(n.$value.value);
    };
    for (const s of ["40", "36", "32", "28"] as const)
      expect(px(root.popover.size[s].offset.$value)).toBe(POPOVER_OFFSET[s]);
    expect(px(root.popover["max-height"].$value)).toBe(POPOVER_MAX_HEIGHT);
  });
});

describe("ListPopover", () => {
  const items = [
    { id: "a", label: "Anna" },
    { id: "b", label: "Boris" },
    { id: "c", label: "Clara" },
  ];
  const open = (extra = {}) =>
    render(
      <DialogTrigger defaultOpen>
        <Button>Players</Button>
        <ListPopover
          aria-label="Players"
          items={items}
          defaultSelectedKeys={["a"]}
          {...extra}
        />
      </DialogTrigger>,
    );

  it("search filters, tabs show the selected count, footer counts (axe clean)", async () => {
    open();
    expect(document.activeElement).toBe(screen.getByLabelText("Search"));
    const tabs = screen.getAllByRole("tab");
    expect(tabs[0] as HTMLElement).toHaveTextContent("Selected1");
    expect(tabs[1] as HTMLElement).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("menuitemcheckbox")).toHaveLength(3);
    expect(document.querySelector("[data-popover-footer]")).toHaveTextContent(
      "3 items",
    );
    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "bo" },
    });
    expect(screen.getAllByRole("menuitemcheckbox")).toHaveLength(1);
    expect(document.querySelector("[data-popover-footer]")).toHaveTextContent(
      "1 items",
    );
    const res = await axe.run(document.body);
    expect(res.violations).toEqual([]);
  });

  it("selecting updates the Selected tab; the Selected tab lists only selected", () => {
    open();
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Clara" }));
    const tabs = screen.getAllByRole("tab");
    expect(tabs[0] as HTMLElement).toHaveTextContent("Selected2");
    fireEvent.mouseDown(tabs[0] as HTMLElement);
    fireEvent.mouseUp(tabs[0] as HTMLElement);
    fireEvent.click(tabs[0] as HTMLElement);
    expect(
      screen.getAllByRole("menuitemcheckbox").map((e) => e.textContent),
    ).toEqual(["Anna", "Clara"]);
  });
  it("clears long unmatched text and returns focus to the search field", () => {
    open();
    const search = screen.getByLabelText("Search");
    fireEvent.change(search, { target: { value: "Песня".repeat(80) } });
    const clear = screen.getByRole("button", { name: "Clear search" });
    expect(clear.closest('[role="menuitem"]')).toBeNull();
    fireEvent.click(clear);
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    expect(screen.getAllByRole("menuitemcheckbox")).toHaveLength(3);
  });
});
