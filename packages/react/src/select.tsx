"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useId,
} from "react";
import type { Key } from "react-aria-components";
import { Header } from "react-aria-components/Header";
import {
  ListBox,
  ListBoxItem,
  type ListBoxItemProps,
  ListBoxSection,
} from "react-aria-components/ListBox";
import {
  Select as AriaSelect,
  type SelectProps as AriaSelectProps,
  Button,
  FieldError,
  SelectValue,
  Text,
} from "react-aria-components/Select";
import { Label } from "./label";
import {
  ListItemContent,
  type ListItemVariant,
  listItem,
  listItemVars,
} from "./list-item-parts";
import { type ListItemSize, ListItemSizeContext } from "./list-size-context";
import { Popover, PopoverEmpty, popover } from "./popover";
import {
  SELECT_POPOVER_SIZE,
  SelectFieldParts,
  type SelectFieldProps,
  type SelectSize,
  selectField,
  selectPopoverStyle,
  selectVars,
} from "./select-field";

export {
  SELECT_POPOVER_SIZE,
  type SelectSize,
  selectField as selectStyles,
  selectVars,
};

/**
 * Goodlam Select (t73u): pick one option. The trigger is the TextField look
 * (same sizes 48–28, states, label, helper, icon, slots; select.* tokens alias
 * text-field.*), with the Figma chevron that turns on open. The list opens in
 * the Goodlam Popover; rows are ListItem parts on RAC ListBoxItem, plain or
 * with a trailing checkmark on the selected one.
 * - React Aria Select pattern: a button with a listbox popup, typeahead on
 *   the closed trigger, a hidden native select for forms (name).
 * - No count badge: that is Multiselect.
 */
export interface SelectOptionItem {
  id: Key;
  label: string;
  description?: ReactNode;
  icon?: ReactNode;
  slotBefore?: ReactNode;
  slotAfter?: ReactNode;
  isDisabled?: boolean;
  variant?: ListItemVariant;
}

export interface SelectOptionProps
  extends Omit<ListBoxItemProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  slotBefore?: ReactNode;
  slotAfter?: ReactNode;
  variant?: ListItemVariant;
  /** Trailing checkmark on the selected option. Default from the Select (indicator). */
  hasCheckmark?: boolean;
  /** 40, 36, 32 or 28. Inside a Select the popover size applies (it wins). */
  size?: ListItemSize;
}

/** "checkmark" or "none": the Select indicator for its options. */
const SelectIndicatorContext = createContext<"checkmark" | "none">("checkmark");

/** One option row (RAC ListBoxItem with the ListItem look). */
export function SelectOption({
  className,
  style,
  children,
  description,
  icon,
  slotBefore,
  slotAfter,
  variant = "default",
  hasCheckmark,
  size = "36",
  textValue,
  ...props
}: SelectOptionProps) {
  const ctxSize = useContext(ListItemSizeContext);
  const indicator = useContext(SelectIndicatorContext);
  const sz = ctxSize ?? size;
  const s = listItem({ variant, twoLine: description != null });
  return (
    <ListBoxItem
      {...props}
      textValue={
        textValue ?? (typeof children === "string" ? children : undefined)
      }
      data-list-item=""
      data-variant={variant}
      data-size={sz}
      className={s.root({ className })}
      style={{ ...listItemVars(sz), ...style }}
    >
      {({ isSelected, isDisabled, selectionMode }) => (
        <ListItemContent
          description={description}
          icon={icon}
          slotBefore={slotBefore}
          slotAfter={slotAfter}
          hasCheckbox={selectionMode === "multiple"}
          hasCheckmark={
            selectionMode !== "multiple" &&
            (hasCheckmark ?? indicator === "checkmark")
          }
          variant={variant}
          size={sz}
          isSelected={isSelected}
          isDisabled={isDisabled}
        >
          {children}
        </ListItemContent>
      )}
    </ListBoxItem>
  );
}

/** A titled group of options; split groups with a title or aria-label. */
export function SelectSection({
  title,
  children,
  "aria-label": ariaLabel,
}: {
  title?: ReactNode;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const s = popover();
  return (
    <ListBoxSection aria-label={ariaLabel} className={s.section()}>
      {title != null && <Header className={s.sectionTitle()}>{title}</Header>}
      {children}
    </ListBoxSection>
  );
}

export interface SelectProps
  extends SelectFieldProps,
    Omit<
      AriaSelectProps<SelectOptionItem, "single">,
      | "className"
      | "style"
      | "children"
      | "items"
      | "isDisabled"
      | "isInvalid"
      | "placeholder"
      | "selectionMode"
    > {
  /** Options as data. Or pass children (SelectOption / SelectSection). */
  items?: SelectOptionItem[];
  children?: ReactNode;
  /** checkmark: trailing check on the selected option; none: plain rows. Default checkmark (proposal). */
  indicator?: "checkmark" | "none";
  /** Text when there are no options. Default "No options". */
  emptyLabel?: ReactNode;
}

export function Select({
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
  children,
  indicator = "checkmark",
  emptyLabel = "No options",
  ...props
}: SelectProps) {
  const s = selectField({
    skeleton: isSkeleton,
    hideLabel: isLabelHidden,
    labelPlacement,
  });
  const labelDescId = useId();
  const disabled = isDisabled || isSkeleton;
  const showError = Boolean(isInvalid) && errorMessage != null;
  const pop = SELECT_POPOVER_SIZE[size];
  return (
    <AriaSelect
      {...props}
      aria-describedby={
        [
          labelDescription != null ? labelDescId : null,
          props["aria-describedby"],
        ]
          .filter(Boolean)
          .join(" ") || undefined
      }
      placeholder={placeholder}
      isDisabled={disabled}
      isInvalid={isInvalid}
      data-size={size}
      data-label-placement={labelPlacement}
      data-skeleton={isSkeleton || undefined}
      data-pending={isPending || undefined}
      ref={(el: HTMLDivElement | null) => {
        if (!el) return;
        if (isSkeleton) el.setAttribute("aria-hidden", "true");
        else el.removeAttribute("aria-hidden");
      }}
      className={s.root({ className })}
      style={{ ...selectVars(size), ...style }}
    >
      {label != null && (
        <Label
          className={s.label()}
          description={labelDescription}
          descriptionId={labelDescription != null ? labelDescId : undefined}
          isDisabled={disabled}
        >
          {label}
        </Label>
      )}
      <Button data-select-trigger="" className={s.field()}>
        <SelectFieldParts
          iconBefore={iconBefore}
          slotBefore={slotBefore}
          slotAfter={slotAfter}
          isPending={isPending}
          value={
            <SelectValue className={s.text()}>
              {({ selectedText, isPlaceholder }) =>
                isPlaceholder ? placeholder : selectedText
              }
            </SelectValue>
          }
        />
      </Button>
      {showError ? (
        <FieldError className={s.helper()}>{errorMessage}</FieldError>
      ) : (
        description != null && (
          <Text slot="description" className={s.helper()}>
            {description}
          </Text>
        )
      )}
      <Popover
        size={pop}
        isLoading={isPending}
        placement="bottom start"
        style={selectPopoverStyle(pop)}
      >
        <SelectIndicatorContext.Provider value={indicator}>
          <ListBox
            items={items}
            className={popover().menu()}
            renderEmptyState={() => <PopoverEmpty>{emptyLabel}</PopoverEmpty>}
          >
            {items
              ? (it: SelectOptionItem) => (
                  <SelectOption
                    id={it.id}
                    textValue={it.label}
                    description={it.description}
                    icon={it.icon}
                    slotBefore={it.slotBefore}
                    slotAfter={it.slotAfter}
                    isDisabled={it.isDisabled}
                    variant={it.variant}
                  >
                    {it.label}
                  </SelectOption>
                )
              : children}
          </ListBox>
        </SelectIndicatorContext.Provider>
      </Popover>
    </AriaSelect>
  );
}
