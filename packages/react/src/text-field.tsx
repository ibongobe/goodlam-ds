"use client";

import {
  type CSSProperties,
  type ReactNode,
  type RefAttributes,
  useRef,
  useState,
} from "react";
import { Button as AriaButton } from "react-aria-components/Button";
import { Group } from "react-aria-components/Group";
import {
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
  FieldError,
  Input,
  Label,
  Text,
} from "react-aria-components/TextField";
import { tv } from "tailwind-variants/lite";

/**
 * Goodlam TextField (t57u, t59u). Every visual value is a --gd-* CSS variable
 * generated from text-field.* tokens
 * (packages/spec/examples/tokens/components.tokens.json). Class strings are
 * literal so Tailwind can scan them.
 * - Figma sample (node 91:14376): default and focused field, size 40.
 * - Sizes 48 / 44 / 40 / 36 / 32 / 28 like Button (t59u); per-size values
 *   come from text-field.size.N.* (components.json sizeScale).
 * - Order inside the field: icon before, slot before, input, clear, slot
 *   after (the spinner takes the slot-after place while loading).
 * - Clear (t59u): shown when the field has a value and is focused or hovered.
 * - hover: state-layer overlay (rules.state-layer-overlay), like Button.
 * - focus: the stroke turns text-field.border.color.focus (outside stroke,
 *   drawn with a box-shadow as in Figma).
 * - danger (isInvalid), disabled, loading (isPending), skeleton (isSkeleton)
 *   follow Button conventions (derived).
 */
export const textField = tv({
  slots: {
    root: [
      "group/tf flex w-full flex-col gap-(--gd-text-field-gap)",
      "font-(family-name:--gd-text-field-font-family) font-(--gd-text-field-font-weight)",
    ],
    label: [
      "w-fit text-(length:--gd-text-field-label-font-size) leading-(--gd-text-field-label-line-height) text-(--gd-text-field-label-color)",
    ],
    field: [
      "group/field relative flex items-center h-(--tf-h) px-(--tf-px) gap-(--gd-text-field-content-gap)",
      "rounded-(--tf-r) bg-(--gd-text-field-background-color-default) cursor-text",
      "[--tf-bd:var(--gd-text-field-border-color-default)] shadow-[0_0_0_var(--gd-text-field-border-width)_var(--tf-bd)]",
      "data-focus-within:[--tf-bd:var(--gd-text-field-border-color-focus)]",
      "data-invalid:[--tf-bd:var(--gd-text-field-danger-border-color)]",
      "data-disabled:cursor-default data-disabled:bg-(--gd-text-field-background-color-disabled) data-disabled:shadow-none",
    ],
    layer:
      "pointer-events-none absolute inset-0 rounded-[inherit] bg-(--gd-text-field-state-layer-color) opacity-0 group-data-hovered/field:opacity-(--gd-text-field-state-layer-opacity-hover)",
    icon: "relative flex shrink-0 size-(--tf-icon) text-(--gd-text-field-icon-color) group-data-disabled/field:text-(--gd-text-field-foreground-color-disabled) *:size-full",
    slot: "relative flex shrink-0 items-center text-(--gd-text-field-icon-color) group-data-disabled/field:text-(--gd-text-field-foreground-color-disabled) [&_svg]:size-(--tf-icon)",
    input: [
      "relative min-w-0 flex-1 bg-transparent outline-none px-(--tf-ipx)",
      "text-(length:--tf-fs) leading-(--tf-lh) text-(--gd-text-field-value-color) caret-(--gd-text-field-caret-color)",
      "placeholder:text-(--gd-text-field-placeholder-color)",
      "data-disabled:text-(--gd-text-field-foreground-color-disabled) data-disabled:placeholder:text-(--gd-text-field-foreground-color-disabled)",
    ],
    clear: [
      "invisible relative shrink-0 size-(--gd-text-field-clear-size) cursor-pointer outline-none rounded-(--gd-text-field-clear-border-radius)",
      "bg-(--gd-text-field-clear-background-color) text-(--gd-text-field-clear-icon-color)",
      "group-data-hovered/field:visible group-data-focus-within/field:visible",
      "data-focus-visible:shadow-[0_0_0_var(--gd-text-field-border-width)_var(--gd-text-field-border-color-focus)]",
    ],
    spinner:
      "relative shrink-0 size-(--tf-icon) animate-spin rounded-full motion-reduce:animate-none [background:conic-gradient(#0000,var(--gd-text-field-spinner-color))] [mask:radial-gradient(closest-side,#0000_78%,#000_80%)]",
    helper:
      "w-fit text-(length:--gd-text-field-helper-font-size) leading-(--gd-text-field-helper-line-height) text-(--gd-text-field-helper-color) group-data-invalid/tf:text-(--gd-text-field-danger-helper-color)",
  },
  variants: {
    skeleton: {
      true: {
        label:
          "rounded-(--gd-text-field-skeleton-radius) bg-(--gd-text-field-background-color-skeleton) text-transparent",
        helper:
          "rounded-(--gd-text-field-skeleton-radius) bg-(--gd-text-field-background-color-skeleton) text-transparent group-data-invalid/tf:text-transparent",
        field:
          "bg-(--gd-text-field-background-color-skeleton) data-disabled:bg-(--gd-text-field-background-color-skeleton) *:opacity-0",
      },
    },
  },
});

export type TextFieldSize = "48" | "44" | "40" | "36" | "32" | "28";

/** Maps a size onto local --tf-* properties (values are --gd-text-field-size-N-* variables). */
export function textFieldVars(size: TextFieldSize): CSSProperties {
  const s = (p: string) => `var(--gd-text-field-size-${size}-${p})`;
  return {
    "--tf-h": s("height"),
    "--tf-px": s("padding-inline"),
    "--tf-ipx": s("input-padding-inline"),
    "--tf-icon": s("icon-size"),
    "--tf-r": s("border-radius"),
    "--tf-fs": s("font-size"),
    "--tf-lh": s("line-height"),
  } as CSSProperties;
}

export interface TextFieldProps
  extends Omit<AriaTextFieldProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Visible label, associated with the input (RAC Label). */
  label?: ReactNode;
  /** Placeholder text shown while the field is empty. */
  placeholder?: string;
  /** Helper text under the field (RAC Text slot="description"). */
  description?: ReactNode;
  /** Error message shown instead of the helper text while isInvalid (RAC FieldError). */
  errorMessage?: ReactNode;
  /** Leading icon (decorative). Sized by text-field.size.N.icon.size. */
  iconBefore?: ReactNode;
  /** Slot before the text: any node (sample "[] slot before"). */
  slotBefore?: ReactNode;
  /** Slot after the text, after the clear button: any node (the sample's trailing arrow). Replaced by the spinner while isPending. */
  slotAfter?: ReactNode;
  /** Show the clear button (x) when the field has a value and is focused or hovered. Default true (t59u). */
  isClearable?: boolean;
  /** Loading: a spinner in the slot-after place and aria-busy on the input. The field stays editable. */
  isPending?: boolean;
  /** Placeholder while surrounding content loads. Not interactive, hidden from assistive tech. */
  isSkeleton?: boolean;
  /** Height in px: 48, 44, 40, 36, 32, or 28 (same as Button). Default 40. */
  size?: TextFieldSize;
}

// The x-small glyph from the Figma mock (14 px inverse circle), drawn inline:
// no icon dependency.
const ICON_X = (
  <svg
    viewBox="0 0 14 14"
    fill="none"
    stroke="currentColor"
    strokeWidth=".9"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M4.7 4.7l4.6 4.6m0-4.6l-4.6 4.6" />
  </svg>
);

export function TextField({
  className,
  style,
  label,
  placeholder,
  description,
  errorMessage,
  iconBefore,
  slotBefore,
  slotAfter,
  isClearable = true,
  isPending = false,
  isSkeleton = false,
  size = "40",
  isDisabled,
  isInvalid,
  value,
  defaultValue,
  onChange,
  ref,
  ...props
}: TextFieldProps & RefAttributes<HTMLInputElement>) {
  const s = textField({ skeleton: isSkeleton });
  const disabled = isDisabled || isSkeleton;
  const showError = Boolean(isInvalid) && errorMessage != null;
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const setValue = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  return (
    <AriaTextField
      {...props}
      value={current}
      onChange={setValue}
      isDisabled={disabled}
      isInvalid={isInvalid}
      data-size={size}
      data-skeleton={isSkeleton || undefined}
      data-pending={isPending || undefined}
      ref={(el: HTMLDivElement | null) => {
        // RAC filters aria-hidden from DOM props; set it here (like Button).
        if (!el) return;
        if (isSkeleton) el.setAttribute("aria-hidden", "true");
        else el.removeAttribute("aria-hidden");
      }}
      className={s.root({ className })}
      style={{ ...textFieldVars(size), ...style }}
    >
      {label != null && <Label className={s.label()}>{label}</Label>}
      <Group
        role="presentation"
        isDisabled={disabled}
        isInvalid={isInvalid}
        className={s.field()}
      >
        <span aria-hidden className={s.layer()} />
        {iconBefore != null && (
          <span aria-hidden className={s.icon()}>
            {iconBefore}
          </span>
        )}
        {slotBefore != null && (
          <span data-slot="before" className={s.slot()}>
            {slotBefore}
          </span>
        )}
        <Input
          ref={(el: HTMLInputElement | null) => {
            inputRef.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          placeholder={placeholder}
          aria-busy={isPending || undefined}
          className={s.input()}
        />
        {isClearable && !disabled && current !== "" && (
          <AriaButton
            aria-label="Clear"
            className={s.clear()}
            onPress={() => {
              setValue("");
              inputRef.current?.focus();
            }}
          >
            {ICON_X}
          </AriaButton>
        )}
        {isPending ? (
          <span aria-hidden data-spinner className={s.spinner()} />
        ) : (
          slotAfter != null && (
            <span data-slot="after" className={s.slot()}>
              {slotAfter}
            </span>
          )
        )}
      </Group>
      {showError ? (
        <FieldError className={s.helper()}>{errorMessage}</FieldError>
      ) : (
        description != null && (
          <Text slot="description" className={s.helper()}>
            {description}
          </Text>
        )
      )}
    </AriaTextField>
  );
}
