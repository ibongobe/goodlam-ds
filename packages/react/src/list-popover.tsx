"use client";

import {
  type CSSProperties,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Key } from "react-aria-components";
import { Autocomplete, useFilter } from "react-aria-components/Autocomplete";
import { Dialog } from "react-aria-components/Dialog";
import type { Selection } from "react-aria-components/Menu";
import { tv } from "tailwind-variants/lite";
import { Button } from "./button";
import { ICON_SEARCH } from "./icons";
import { ListItem } from "./list-item";
import {
  Popover,
  PopoverEmpty,
  PopoverFooter,
  PopoverMenu,
  type PopoverProps,
  type PopoverSize,
  popover,
} from "./popover";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";
import { TextField, type TextFieldSize } from "./text-field";

/**
 * Goodlam ListPopover (t72u): a list popover for picking several items, with
 * a search field (the Goodlam TextField, RAC Autocomplete keeps keyboard
 * focus in the field), tabs "Selected" (neutral count Badge) and "All items",
 * the list (ListItem rows with checkboxes, RAC Menu with multiple selection)
 * and a footer with the item count.
 *
 * The tabs are the Goodlam Tabs, underline, size 36 (t74u). popover.tabs.*
 * tokens alias tabs.*; POPOVER_TABS maps them onto the Tabs variables so the
 * popover can still be tuned on its own.
 */
const parts = tv({
  slots: {
    header: "flex shrink-0 flex-col gap-(--gd-popover-header-gap) p-px",
    panel: "flex min-h-0 flex-1 flex-col pt-(--po-p) outline-none",
  },
});

const POPOVER_TABS = {
  "--t-h": "var(--gd-popover-tabs-height)",
  "--t-fs": "var(--gd-popover-tabs-font-size)",
  "--t-lh": "var(--gd-popover-tabs-line-height)",
  "--t-list-gap": "var(--gd-popover-tabs-gap)",
  "--gd-tabs-font-weight": "var(--gd-popover-tabs-font-weight)",
  "--gd-tabs-underline-foreground-color-default":
    "var(--gd-popover-tabs-foreground-color-default)",
  "--gd-tabs-underline-foreground-color-selected":
    "var(--gd-popover-tabs-foreground-color-selected)",
  "--gd-tabs-underline-indicator-color":
    "var(--gd-popover-tabs-indicator-color)",
  "--gd-tabs-underline-indicator-width":
    "var(--gd-popover-tabs-indicator-width)",
  "--gd-tabs-underline-track-color": "var(--gd-popover-divider-color)",
  "--gd-tabs-underline-track-width": "var(--gd-popover-divider-width)",
} as CSSProperties;

const FIELD: Record<PopoverSize, TextFieldSize> = {
  "40": "40",
  "36": "36",
  "32": "32",
  "28": "28",
};

const SEARCH_ICON = ICON_SEARCH;

export interface ListPopoverItem {
  id: Key;
  label: string;
  description?: ReactNode;
  icon?: ReactNode;
  slotBefore?: ReactNode;
  hotkey?: string[];
  isDisabled?: boolean;
}

export type ListPopoverTab = "selected" | "all";

export interface ListPopoverContentProps {
  /** Item size: 40, 36, 32 or 28. Default 36. */
  size?: PopoverSize;
  /** Name of the picker for assistive tech. */
  "aria-label": string;
  items: ListPopoverItem[];
  selectedKeys?: Iterable<Key>;
  defaultSelectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  /** Search field at the top. Default true. */
  isSearchable?: boolean;
  /** "Selected" / "All items" tabs. Default true. */
  hasTabs?: boolean;
  /** The divider line under the tabs (the Tabs track, popover.divider.*). Default true. */
  hasTabsTrack?: boolean;
  /** Footer with the count. Default true. */
  hasFooter?: boolean;
  /** Footer text from the counts. Default "{shown} items". */
  footer?: (counts: {
    shown: number;
    selected: number;
    total: number;
  }) => ReactNode;
  defaultTab?: ListPopoverTab;
  searchLabel?: string;
  searchPlaceholder?: string;
  selectedTabLabel?: string;
  allTabLabel?: string;
  emptyLabel?: ReactNode;
  /** Focus the search field on mount. ListPopover sets it (typing filters right away). */
  autoFocusSearch?: boolean;
}

export interface ListPopoverProps
  extends ListPopoverContentProps,
    Omit<
      PopoverProps,
      "children" | "className" | "style" | "size" | "aria-label"
    > {
  className?: string;
  style?: CSSProperties;
}

/** Everything inside the ListPopover panel (search, tabs, list, footer); ListPopover wraps it in a Popover. */
export function ListPopoverContent({
  "aria-label": ariaLabel,
  items,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  isSearchable = true,
  hasTabs = true,
  hasTabsTrack = true,
  hasFooter = true,
  footer,
  defaultTab = "all",
  searchLabel = "Search",
  searchPlaceholder = "Search",
  selectedTabLabel = "Selected",
  allTabLabel = "All items",
  emptyLabel = "Nothing found",
  size = "36",
  autoFocusSearch = false,
}: ListPopoverContentProps) {
  const [inner, setInner] = useState<Set<Key>>(
    () => new Set(defaultSelectedKeys ?? []),
  );
  const selected = useMemo(
    () => (selectedKeys != null ? new Set(selectedKeys) : inner),
    [selectedKeys, inner],
  );
  const [tab, setTab] = useState<ListPopoverTab>(defaultTab);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const { contains } = useFilter({ sensitivity: "base" });

  const shown = items.filter(
    (it) =>
      (tab === "all" || selected.has(it.id)) &&
      (query === "" || contains(it.label, query)),
  );

  const change = (keys: Selection) => {
    let next: Set<Key>;
    if (keys === "all") next = new Set(items.map((i) => i.id));
    else if (tab === "selected" || query !== "") {
      // Keep the selection of rows hidden by the tab or the search.
      next = new Set(selected);
      for (const it of shown) {
        if (keys.has(it.id)) next.add(it.id);
        else next.delete(it.id);
      }
    } else next = new Set(keys);
    if (selectedKeys == null) setInner(next);
    onSelectionChange?.(next);
  };

  const s = popover();
  const t = parts();
  const count = {
    shown: shown.length,
    selected: selected.size,
    total: items.length,
  };

  const menu = (
    <PopoverMenu
      aria-label={ariaLabel}
      items={shown}
      selectionMode="multiple"
      selectedKeys={selected}
      onSelectionChange={change}
      renderEmptyState={() => (
        <PopoverEmpty
          title={emptyLabel}
          description={query ? "Try a different query" : null}
        />
      )}
    >
      {(it) => (
        <ListItem
          id={it.id}
          textValue={it.label}
          description={it.description}
          icon={it.icon}
          slotBefore={it.slotBefore}
          hotkey={it.hotkey}
          isDisabled={it.isDisabled}
        >
          {it.label}
        </ListItem>
      )}
    </PopoverMenu>
  );

  const body = (
    <>
      {hasTabs ? (
        <Tabs
          variant="underline"
          hasTrack={hasTabsTrack}
          size="36"
          selectedKey={tab}
          onSelectionChange={(k) => setTab(k as ListPopoverTab)}
          className="min-h-0 flex-1"
          style={POPOVER_TABS}
        >
          <TabList aria-label="Filter" className="shrink-0 px-(--po-ipx)">
            <Tab id="selected" count={selected.size}>
              {selectedTabLabel}
            </Tab>
            <Tab id="all">{allTabLabel}</Tab>
          </TabList>
          <TabPanel id="selected" className={t.panel()}>
            {menu}
          </TabPanel>
          <TabPanel id="all" className={t.panel()}>
            {menu}
          </TabPanel>
        </Tabs>
      ) : (
        menu
      )}
    </>
  );

  return (
    <Dialog aria-label={ariaLabel} className={`${s.dialog()} overflow-hidden`}>
      {isSearchable ? (
        <Autocomplete inputValue={query} onInputChange={setQuery}>
          <div className={t.header()}>
            <TextField
              ref={searchRef}
              value={query}
              onChange={setQuery}
              size={FIELD[size]}
              label={searchLabel}
              isLabelHidden
              autoFocus={autoFocusSearch}
              placeholder={searchPlaceholder}
              iconBefore={SEARCH_ICON}
            />
          </div>
          {body}
        </Autocomplete>
      ) : (
        body
      )}
      {isSearchable && query && shown.length === 0 && (
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="28"
            onPress={() => {
              setQuery("");
              searchRef.current?.focus();
            }}
          >
            Clear search
          </Button>
        </div>
      )}
      {hasFooter && (
        <PopoverFooter>
          {footer ? footer(count) : `${count.shown} items`}
        </PopoverFooter>
      )}
    </Dialog>
  );
}

const CONTENT_KEYS = [
  "aria-label",
  "items",
  "selectedKeys",
  "defaultSelectedKeys",
  "onSelectionChange",
  "isSearchable",
  "hasTabs",
  "hasTabsTrack",
  "hasFooter",
  "footer",
  "defaultTab",
  "searchLabel",
  "searchPlaceholder",
  "selectedTabLabel",
  "allTabLabel",
  "emptyLabel",
  "autoFocusSearch",
] as const;

export function ListPopover(props: ListPopoverProps) {
  const content: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if ((CONTENT_KEYS as readonly string[]).includes(k)) content[k] = v;
    else rest[k] = v;
  }
  const size = props.size ?? "36";
  return (
    <Popover {...(rest as PopoverProps)} size={size} data-list-popover="">
      {props.isLoading ? null : (
        <ListPopoverContent
          autoFocusSearch
          {...(content as unknown as ListPopoverContentProps)}
          size={size}
        />
      )}
    </Popover>
  );
}
