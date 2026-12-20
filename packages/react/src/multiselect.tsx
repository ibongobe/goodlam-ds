"use client";

import { type ReactNode, useId, useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import { Button } from "react-aria-components/Button";
import { DialogTrigger } from "react-aria-components/Dialog";
import { Badge } from "./badge";
import { Label } from "./label";
import {
  ListPopover,
  type ListPopoverItem,
  type ListPopoverTab,
} from "./list-popover";
import {
  SELECT_POPOVER_SIZE,
  SelectFieldParts,
  type SelectFieldProps,
  selectField,
  selectPopoverStyle,
  selectVars,
} from "./select-field";

/**
 * Goodlam Multiselect (t73u, Figma node 113-1598): pick several options.
 * The trigger is the TextField look (same sizes 48–28, states, label, helper,
 * icon, slots; select.* tokens alias text-field.*): the selected labels,
 * comma-separated and truncated, then a count Badge (neutral accent, black in
 * light) 4 px after the text, then the chevron that turns on open.
 * - The trigger opens the Goodlam ListPopover: ListItem rows with checkboxes,
 *   with the search variant (search field, "Selected" (count) / "All items"
 *   tabs, footer count) by default.
 * - React Aria: a RAC Button in a DialogTrigger (aria-haspopup="dialog",
 *   aria-expanded); the popover dialog holds the search field and a RAC Menu
 *   with multiple selection. The trigger name is the label plus the value and
 *   the count ("2 selected"). Hidden inputs carry the keys for forms (name).
 */
export interface MultiselectProps extends SelectFieldProps {
  /** Options. The same shape as ListPopover items. */
  items: ListPopoverItem[];
  /** Selected keys (controlled). */
  value?: Iterable<Key>;
  /** Selected keys at first render (uncontrolled). */
  defaultValue?: Iterable<Key>;
  onChange?: (keys: Key[]) => void;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  /** Form field name: one hidden input per selected key. */
  name?: string;
  /** Search field, "Selected" / "All items" tabs and footer count in the popover. Default true. */
  isSearchable?: boolean;
  /** Tabs in the popover. Default: with search. */
  hasTabs?: boolean;
  /** The divider line under the popover tabs. Default true. */
  hasTabsTrack?: boolean;
  /** Footer with the count. Default: with search. */
  hasFooter?: boolean;
  /** Show the count Badge in the field when something is selected. Default true. */
  showCount?: boolean;
  /** Spoken count after the value. Default "{n} selected". */
  countLabel?: (count: number) => string;
  /** Opening tab. Default "all". */
  defaultTab?: ListPopoverTab;
  searchPlaceholder?: string;
  selectedTabLabel?: string;
  allTabLabel?: string;
  emptyLabel?: ReactNode;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

export function Multiselect({
  className,
  style,
  label,
  labelDescription,
  isLabelHidden = false,
  labelPlacement = "top",
  placeholder = "Select",
  description,
  errorMessage,
  iconBefore,
  slotBefore,
  slotAfter,
  isPending = false,
  isSkeleton = false,
  isDisabled,
  isInvalid,
  size = "40",
  items,
  value,
  defaultValue,
  onChange,
  "aria-label": ariaLabel,
  name,
  isSearchable = true,
  hasTabs,
  hasTabsTrack,
  hasFooter,
  showCount = true,
  countLabel = (n) => `${n} selected`,
  defaultTab = "all",
  searchPlaceholder,
  selectedTabLabel,
  allTabLabel,
  emptyLabel,
  isOpen,
  defaultOpen,
  onOpenChange,
}: MultiselectProps) {
  const s = selectField({
    skeleton: isSkeleton,
    hideLabel: isLabelHidden,
    labelPlacement,
  });
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const helperId = `${id}-helper`;
  const labelDescId = `${id}-label-desc`;
  const disabled = isDisabled || isSkeleton;
  const [inner, setInner] = useState<Key[]>(() => [...(defaultValue ?? [])]);
  const selected = useMemo(
    () => new Set<Key>(value != null ? [...value] : inner),
    [value, inner],
  );
  const chosen = items.filter((it) => selected.has(it.id));
  const text = chosen.map((it) => it.label).join(", ");
  const n = chosen.length;
  const pop = SELECT_POPOVER_SIZE[size];
  const setSelected = (keys: Set<Key>) => {
    const next = items.filter((it) => keys.has(it.id)).map((it) => it.id);
    if (value == null) setInner(next);
    onChange?.(next);
  };
  const showError = Boolean(isInvalid) && errorMessage != null;
  const helper = showError ? errorMessage : description;
  const name_ = label != null ? undefined : ariaLabel;
  return (
    <div
      data-multiselect=""
      data-size={size}
      data-label-placement={labelPlacement}
      data-invalid={isInvalid || undefined}
      data-disabled={disabled || undefined}
      data-skeleton={isSkeleton || undefined}
      data-pending={isPending || undefined}
      aria-hidden={isSkeleton || undefined}
      className={s.root({ className })}
      style={{ ...selectVars(size), ...style }}
    >
      {label != null && (
        <Label
          id={labelId}
          className={s.label()}
          description={labelDescription}
          descriptionId={labelDescription != null ? labelDescId : undefined}
          isDisabled={disabled}
          elementType="span"
        >
          {label}
        </Label>
      )}
      <DialogTrigger
        isOpen={isOpen}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <Button
          data-select-trigger=""
          aria-haspopup="dialog"
          isDisabled={disabled}
          aria-label={name_}
          aria-labelledby={
            label != null ? `${labelId} ${valueId}` : `${id}-self ${valueId}`
          }
          id={`${id}-self`}
          aria-describedby={
            [
              labelDescription != null ? labelDescId : null,
              helper != null ? helperId : null,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={s.field()}
        >
          <SelectFieldParts
            iconBefore={iconBefore}
            slotBefore={slotBefore}
            slotAfter={slotAfter}
            isPending={isPending}
            value={
              <span id={valueId} className="contents">
                <span
                  className={s.text()}
                  data-placeholder={n === 0 || undefined}
                >
                  {n === 0 ? placeholder : text}
                </span>
                {n > 0 && <span className="sr-only">, {countLabel(n)}</span>}
                {showCount && n > 0 && (
                  <Badge
                    aria-hidden="true"
                    data-count=""
                    size="20"
                    bullet={false}
                    className={s.count()}
                  >
                    {n}
                  </Badge>
                )}
              </span>
            }
          />
        </Button>
        <ListPopover
          size={pop}
          isLoading={isPending}
          placement="bottom start"
          style={selectPopoverStyle(pop)}
          aria-label={
            typeof label === "string" ? label : (ariaLabel ?? "Options")
          }
          items={items}
          selectedKeys={selected}
          onSelectionChange={setSelected}
          isSearchable={isSearchable}
          hasTabs={hasTabs ?? isSearchable}
          hasTabsTrack={hasTabsTrack}
          hasFooter={hasFooter ?? isSearchable}
          defaultTab={defaultTab}
          searchPlaceholder={searchPlaceholder}
          selectedTabLabel={selectedTabLabel}
          allTabLabel={allTabLabel}
          emptyLabel={emptyLabel}
        />
      </DialogTrigger>
      {helper != null && (
        <span id={helperId} className={s.helper()}>
          {helper}
        </span>
      )}
      {name != null &&
        [...selected].map((k) => (
          <input key={String(k)} type="hidden" name={name} value={String(k)} />
        ))}
    </div>
  );
}
