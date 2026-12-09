"use client";

/** TopBar (t72u): the phone top bar. */

import type { ReactNode } from "react";
import { Button } from "./button";
import { ICON_MENU } from "./icons";
import { LAYOUT_TOUCH_CONTROL_SIZE, useLayout } from "./layout-core";

export interface TopBarProps {
  /** Title of the screen; truncated. */
  title?: ReactNode;
  /** Replaces the menu button, for example a back button on a detail screen. */
  start?: ReactNode;
  /** At most two icon actions. */
  end?: ReactNode;
}

/** Phone top bar: menu (or back), title, up to two actions. 56 px high. */
export function TopBar({ title, start, end }: TopBarProps) {
  const { isDrawerOpen, setDrawerOpen } = useLayout();
  return (
    <header className="flex h-(--gd-layout-top-bar-height) shrink-0 items-center gap-1 border-b border-(--gd-layout-divider-color) bg-(--gl-shell-bg) px-2">
      {start ?? (
        <Button
          variant="ghost"
          size={LAYOUT_TOUCH_CONTROL_SIZE}
          iconBefore={ICON_MENU}
          aria-label="Open navigation"
          aria-expanded={isDrawerOpen}
          onPress={() => setDrawerOpen(true)}
        />
      )}
      <div className="min-w-0 flex-1 truncate px-1 text-base font-semibold">
        {title}
      </div>
      {end && <div className="flex shrink-0 items-center">{end}</div>}
    </header>
  );
}
