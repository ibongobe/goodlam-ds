"use client";

import type { CSSProperties, ReactNode, RefAttributes } from "react";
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
 * Goodlam TextField (t57u). One size (40). Every visual value is a --gd-* CSS
 * variable generated from text-field.* tokens
 * (packages/spec/examples/tokens/components.tokens.json). Class strings are
 * literal so Tailwind can scan them.
 * - Figma sample (node 91:14376): default and focused (typing) field.
 * - hover: state-layer overlay (rules.state-layer-overlay), like Button.
 * - focus: the field stroke turns text-field.border.color.focus (sample);
 *   the stroke is drawn outside the box, as in Figma, with a box-shadow.
 * - danger (isInvalid), disabled, loading (isPending, spinner in the trailing
 *   slot), skeleton (isSkeleton) follow Button conventions (derived, t57u).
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
      "group/field relative flex items-center h-(--gd-text-field-height) px-(--gd-text-field-padding-inline) gap-(--gd-text-field-content-gap)",
      "rounded-(--gd-text-field-border-radius) bg-(--gd-text-field-background-color-default) cursor-text",
      "[--tf-bd:var(--gd-text-field-border-color-default)] shadow-[0_0_0_var(--gd-text-field-border-width)_var(--tf-bd)]",
      "data-focus-within:[--tf-bd:var(--gd-text-field-border-color-focus)]",
      "data-invalid:[--tf-bd:var(--gd-text-field-danger-border-color)]",
      "data-disabled:cursor-default data-disabled:bg-(--gd-text-field-background-color-disabled) data-disabled:shadow-none",
    ],
    layer:
      "pointer-events-none absolute inset-0 rounded-[inherit] bg-(--gd-text-field-state-layer-color) opacity-0 group-data-hovered/field:opacity-(--gd-text-field-state-layer-opacity-hover)",
    icon: "relative flex shrink-0 size-(--gd-text-field-icon-size) text-(--gd-text-field-icon-color) group-data-disabled/field:text-(--gd-text-field-foreground-color-disabled) *:size-full",
    input: [
      "relative min-w-0 flex-1 bg-transparent outline-none px-(--gd-text-field-input-padding-inline)",
      "text-(length:--gd-text-field-input-font-size) leading-(--gd-text-field-input-line-height) text-(--gd-text-field-value-color) caret-(--gd-text-field-caret-color)",
      "placeholder:text-(--gd-text-field-placeholder-color)",
      "data-disabled:text-(--gd-text-field-foreground-color-disabled) data-disabled:placeholder:text-(--gd-text-field-foreground-color-disabled)",
    ],
    spinner:
      "relative shrink-0 size-(--gd-text-field-icon-size) animate-spin rounded-full motion-reduce:animate-none [background:conic-gradient(#0000,var(--gd-text-field-spinner-color))] [mask:radial-gradient(closest-side,#0000_78%,#000_80%)]",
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
  /** Icon before the input (slot). Sized by text-field.icon.size. */
  iconBefore?: ReactNode;
  /** Icon after the input (slot). Replaced by the spinner while isPending. */
  iconAfter?: ReactNode;
  /** Loading: a spinner in the trailing slot and aria-busy on the input. The field stays editable. */
  isPending?: boolean;
  /** Placeholder while surrounding content loads. Not interactive, hidden from assistive tech. */
  isSkeleton?: boolean;
  /** Height in px. One size for now (t57u): 40. */
  size?: TextFieldSize;
}

export type TextFieldSize = "40";

export function TextField({
  className,
  style,
  label,
  placeholder,
  description,
  errorMessage,
  iconBefore,
  iconAfter,
  isPending = false,
  isSkeleton = false,
  size = "40",
  isDisabled,
  isInvalid,
  ref,
  ...props
}: TextFieldProps & RefAttributes<HTMLInputElement>) {
  const s = textField({ skeleton: isSkeleton });
  const disabled = isDisabled || isSkeleton;
  const showError = Boolean(isInvalid) && errorMessage != null;
  return (
    <AriaTextField
      {...props}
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
      style={style}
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
        <Input
          ref={ref}
          placeholder={placeholder}
          aria-busy={isPending || undefined}
          className={s.input()}
        />
        {isPending ? (
          <span aria-hidden data-spinner className={s.spinner()} />
        ) : (
          iconAfter != null && (
            <span aria-hidden className={s.icon()}>
              {iconAfter}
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
