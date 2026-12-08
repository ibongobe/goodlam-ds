"use client";

import {
  ListItem,
  type ListItemSize,
  ListItemSizeContext,
  PopoverDivider,
  PopoverMenu,
  PopoverSection,
  popoverStyles,
  popoverVars,
} from "@goodlam/react";
import type { ReactNode } from "react";

/**
 * A popover panel rendered in place (no trigger, always open) so the docs and
 * screenshots show it; the same classes and variables as the real Popover.
 */
export function StaticPanel({
  size = "36",
  width,
  children,
}: {
  size?: ListItemSize;
  width?: number;
  children: ReactNode;
}) {
  return (
    <div
      data-popover=""
      data-size={size}
      className={popoverStyles().root()}
      style={{ ...popoverVars(size), width, position: "relative" }}
    >
      <ListItemSizeContext.Provider value={size}>
        {children}
      </ListItemSizeContext.Provider>
    </div>
  );
}

/** Docs-only: shows the hover highlight on a static item (screenshots cannot hover). */
export const SHOW_HOVER =
  "[&>span:first-child]:opacity-(--gd-list-item-state-layer-opacity-hover)";

/** Evgeny's reference menu (t72u), first item shown hovered. */
export function GameMenu({ hovered = true }: { hovered?: boolean }) {
  return (
    <PopoverMenu aria-label="Игра">
      <PopoverSection aria-label="Игра">
        <ListItem id="app" className={hovered ? SHOW_HOVER : undefined}>
          Заявка на игру
        </ListItem>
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
  );
}
