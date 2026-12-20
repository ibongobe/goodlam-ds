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

/** Reference menu, first item shown hovered. */
export function GameMenu({ hovered = true }: { hovered?: boolean }) {
  return (
    <PopoverMenu aria-label="Game">
      <PopoverSection aria-label="Game">
        <ListItem id="app" className={hovered ? SHOW_HOVER : undefined}>
          Game request
        </ListItem>
        <ListItem id="lineup">Starting lineup</ListItem>
        <ListItem id="settings">Game settings</ListItem>
        <ListItem id="links">Connections</ListItem>
      </PopoverSection>
      <PopoverDivider />
      <PopoverSection aria-label="Sides">
        <ListItem id="mix">Mix</ListItem>
        <ListItem id="swap">Switch sides</ListItem>
      </PopoverSection>
      <PopoverDivider />
      <PopoverSection aria-label="Danger">
        <ListItem id="end" variant="danger">
          End the session
        </ListItem>
        <ListItem id="forfeit" variant="danger">
          Technical forfeit
        </ListItem>
      </PopoverSection>
      <PopoverDivider />
      <PopoverSection aria-label="Navigation">
        <ListItem id="back">Back to the games</ListItem>
      </PopoverSection>
    </PopoverMenu>
  );
}
