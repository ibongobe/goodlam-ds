"use client";

import { type CSSProperties, type ReactNode, useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import { Autocomplete, useFilter } from "react-aria-components/Autocomplete";
import { Dialog } from "react-aria-components/Dialog";
import type { Selection } from "react-aria-components/Menu";
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components/Tabs";
import { tv } from "tailwind-variants/lite";
import { Badge } from "./badge";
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
import { TextField, type TextFieldSize } from "./text-field";

/**
 * Goodlam ListPopover (t72u): a list popover for picking several items, with
 * a search field (the Goodlam TextField, RAC Autocomplete keeps keyboard
 * focus in the field), simple tabs "Selected" (neutral count Badge) and
 * "All items", the list (ListItem rows with checkboxes, RAC Menu with
 * multiple selection) and a footer with the item count.
 *
 * The tabs are a small RAC Tabs block styled by popover.tabs.* tokens. When
 * the Goodlam Tabs component ships (underline and pill styles), PopoverTabs
 * below is replaced by <Tabs variant="underline" size="small">; the props of
 * ListPopover (tab labels, counts, the tab key) stay the same.
 */
const tabs = tv({
  slots: {
    list: "flex shrink-0 gap-(--gd-popover-tabs-gap) px-(--po-ipx) border-b-(length:--gd-popover-divider-width) border-solid border-(--gd-popover-divider-color)",
    tab: [
      "relative -mb-(--gd-popover-divider-width) flex cursor-default items-center gap-(--gd-popover-header-gap) py-(--gd-popover-tabs-padding-block) outline-none",
      "text-(length:--gd-popover-tabs-font-size) leading-(--gd-popover-tabs-line-height) font-(--gd-popover-tabs-font-weight) text-(--gd-popover-tabs-foreground-color-default)",
      "transition-colors duration-(--gd-list-item-transition-duration) ease-(--gd-list-item-transition-easing)",
      "data-hovered:text-(--gd-popover-tabs-foreground-color-selected) data-selected:text-(--gd-popover-tabs-foreground-color-selected)",
      "after:absolute after:inset-x-0 after:bottom-0 after:h-(--gd-popover-tabs-indicator-width) after:bg-(--gd-popover-tabs-indicator-color) after:opacity-0 data-selected:after:opacity-100",
      "data-focus-visible:rounded-sm data-focus-visible:shadow-[0_0_0_var(--gd-list-item-focus-ring-outer-width)_var(--gd-list-item-focus-ring-outer-color)]",
    ],
    header: "flex shrink-0 flex-col gap-(--gd-popover-header-gap) p-px",
    panel: "flex min-h-0 flex-1 flex-col pt-(--po-p) outline-none",
  },
});

const FIELD: Record<PopoverSize, TextFieldSize> = {
  "40": "40",
  "36": "36",
  "32": "32",
  "28": "28",
};

const SEARCH_ICON = (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
    <path d="M21 21l-6 -6" />
  </svg>
);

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

function PopoverTabs({
  selectedLabel,
  allLabel,
  count,
}: {
  selectedLabel: string;
  allLabel: string;
  count: number;
}) {
  const t = tabs();
  return (
    <TabList aria-label="Filter" className={t.list()}>
      <Tab id="selected" className={t.tab()}>
        {selectedLabel}
        <Badge size="16" bullet={false}>
          {count}
        </Badge>
      </Tab>
      <Tab id="all" className={t.tab()}>
        {allLabel}
      </Tab>
    </TabList>
  );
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
  const t = tabs();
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
      renderEmptyState={() => <PopoverEmpty>{emptyLabel}</PopoverEmpty>}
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
          selectedKey={tab}
          onSelectionChange={(k) => setTab(k as ListPopoverTab)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <PopoverTabs
            selectedLabel={selectedTabLabel}
            allLabel={allTabLabel}
            count={selected.size}
          />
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
