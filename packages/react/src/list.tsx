"use client";

import { type ReactNode, useMemo, useState } from "react";
import { Checkbox } from "./checkbox";
import { listItem, listItemVars } from "./list-item-parts";
import type { ListItemSize } from "./list-size-context";
import { MOTION_REDUCE_SPATIAL } from "./motion";

/**
 * List built on ListItem anatomy.
 * fade paints with list.fade.color (index-1) so light and dark match.
 * divided: 1px index-4 hairline. inset: borderless 24/20 surface.
 */
export type ListFade = "none" | "top" | "bottom" | "both";
export type ListVariant = "plain" | "divided" | "inset";
export type ListDensity = "default" | "compact";

export type ListEntry = {
  id: string;
  label: string;
  description?: string;
  section?: string;
  icon?: ReactNode;
};

const FADE: Record<ListFade, string> = {
  none: "",
  top: "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-[1] before:h-(--gd-list-fade-size) before:bg-[linear-gradient(to_bottom,var(--gd-list-fade-color),transparent)] before:content-['']",
  bottom:
    "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:z-[1] after:h-(--gd-list-fade-size) after:bg-[linear-gradient(to_top,var(--gd-list-fade-color),transparent)] after:content-['']",
  both: "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-[1] before:h-(--gd-list-fade-size) before:bg-[linear-gradient(to_bottom,var(--gd-list-fade-color),transparent)] before:content-[''] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:z-[1] after:h-(--gd-list-fade-size) after:bg-[linear-gradient(to_top,var(--gd-list-fade-color),transparent)] after:content-['']",
};

export function List({
  items,
  variant = "plain",
  fade = "none",
  density = "default",
  selectable = false,
  loading = false,
  emptyTitle = "Nothing found",
  emptyDescription = "Try a different query",
  bulkActions,
  onSelectionChange,
}: {
  items: ListEntry[];
  variant?: ListVariant;
  fade?: ListFade;
  density?: ListDensity;
  selectable?: boolean;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  bulkActions?: ReactNode | ((ids: readonly string[]) => ReactNode);
  onSelectionChange?: (ids: readonly string[]) => void;
}) {
  const size: ListItemSize = density === "compact" ? "28" : "36";
  const [selection, setSelected] = useState<Set<string>>(new Set());
  const selected = useMemo(
    () =>
      new Set(
        items
          .filter((row) => selectable && selection.has(row.id))
          .map((row) => row.id),
      ),
    [selection, items, selectable],
  );
  if (selected.size !== selection.size) setSelected(selected);
  const groups = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, ListEntry[]>();
    for (const item of items) {
      const key = item.section ?? "";
      if (!map.has(key)) {
        map.set(key, []);
        order.push(key);
      }
      map.get(key)?.push(item);
    }
    return order.map((key) => ({ key, rows: map.get(key) ?? [] }));
  }, [items]);

  const inset =
    variant === "inset"
      ? `overflow-hidden bg-(--gd-list-background-color) p-(--gd-list-padding) ${
          density === "compact"
            ? "rounded-(--gd-list-radius-compact)"
            : "rounded-(--gd-list-radius-standard)"
        }`
      : "";

  return (
    <div data-list="" className="flex flex-col gap-2">
      {!loading && selectable && selected.size > 0 && (
        <div
          data-bulk-bar=""
          className={`flex items-center justify-between gap-2 rounded-(--gd-list-radius-compact) bg-(--gd-list-background-color) px-(--gd-list-padding) py-2 text-(--gd-fg-color-default) transition-opacity duration-(--gd-list-transition-duration) ease-(--gd-list-transition-easing) ${MOTION_REDUCE_SPATIAL}`}
        >
          <span aria-live="polite">{selected.size} selected</span>
          {typeof bulkActions === "function"
            ? bulkActions([...selected])
            : bulkActions}
        </div>
      )}
      <div
        aria-busy={loading}
        data-variant={variant}
        data-fade={fade}
        className={`relative ${inset} ${FADE[fade]}`}
      >
        {loading ? (
          <div
            data-list-loading=""
            className="flex flex-col gap-2"
            aria-hidden="true"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-(--gd-list-item-size-36-min-height) animate-pulse rounded-(--gd-list-item-size-36-border-radius) bg-(--gd-bg-color-index-2) motion-reduce:animate-none"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div data-list-empty="" className="p-(--gd-popover-empty-padding)">
            <div className="flex flex-col items-center gap-(--gd-popover-empty-inset-gap) rounded-(--gd-popover-empty-inset-radius) border border-dashed border-(length:--gd-popover-empty-inset-border-width) border-(--gd-popover-empty-inset-border-color) p-(--gd-popover-empty-inset-padding) text-center">
              <p className="font-(--gd-popover-empty-title-font-weight) text-(length:--gd-popover-empty-title-font-size) leading-(--gd-popover-empty-title-line-height) text-(--gd-popover-empty-title-color)">
                {emptyTitle}
              </p>
              <p className="text-(length:--gd-popover-empty-caption-font-size) leading-(--gd-popover-empty-caption-line-height) text-(--gd-popover-empty-caption-color)">
                {emptyDescription}
              </p>
            </div>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.key}>
              {group.key && (
                <div className="px-(--gd-list-padding) pt-3 pb-1 text-(length:--gd-list-section-font-size) leading-(--gd-list-section-line-height) tracking-wide text-(--gd-list-section-color) uppercase">
                  {group.key}
                </div>
              )}
              <ul
                aria-label={group.key || undefined}
                className="m-0 list-none p-0"
              >
                {group.rows.map((row) => {
                  const s = listItem({
                    variant: "default",
                    twoLine: row.description != null,
                  });
                  return (
                    <li
                      key={row.id}
                      className={`${s.root()} ${
                        variant === "divided"
                          ? "border-b-(length:--gd-list-divider-width) border-solid border-(--gd-list-divider-color) last:border-b-0"
                          : ""
                      }`}
                      style={listItemVars(size)}
                    >
                      <span aria-hidden="true" className={s.layer()} />
                      {selectable && (
                        <Checkbox
                          aria-label={row.label}
                          isSelected={selected.has(row.id)}
                          onChange={(on) => {
                            const next = new Set(selected);
                            if (on) next.add(row.id);
                            else next.delete(row.id);
                            setSelected(next);
                            onSelectionChange?.([...next]);
                          }}
                        />
                      )}
                      {row.icon != null && (
                        <span aria-hidden="true" className={s.icon()}>
                          {row.icon}
                        </span>
                      )}
                      <span className={s.text()}>
                        <span className={s.label()}>{row.label}</span>
                        {row.description != null && (
                          <span className={s.description()}>
                            {row.description}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
