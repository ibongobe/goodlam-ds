"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  Label as AriaLabel,
  type LabelProps as AriaLabelProps,
} from "react-aria-components/Label";
import { Text } from "react-aria-components/Text";
import { tv } from "tailwind-variants/lite";

/**
 * Goodlam Label (t60u, t62u): a dark 13 px title and an optional gray 11 px
 * description. Every visual value is a --gd-label-* variable generated from
 * label.* tokens (packages/spec/examples/tokens/components.tokens.json).
 * - Title: RAC Label, so a parent RAC field or group associates it.
 * - Description: RAC Text slot="description", so a parent RAC group wires
 *   aria-describedby. Toggled by showDescription (Figma: Description).
 * - Disabled colors fade with the motion tokens (label.transition.*).
 */
export const label = tv({
  slots: {
    root: [
      "flex flex-col gap-(--gd-label-gap) font-(family-name:--gd-label-font-family)",
    ],
    title: [
      "w-fit text-(length:--gd-label-title-font-size) leading-(--gd-label-title-line-height) font-(--gd-label-title-font-weight)",
      "text-(--gd-label-title-color-default) data-disabled:text-(--gd-label-title-color-disabled)",
      "transition-colors duration-(--gd-label-transition-duration) ease-(--gd-label-transition-easing)",
    ],
    description: [
      "w-fit text-(length:--gd-label-description-font-size) leading-(--gd-label-description-line-height) font-(--gd-label-description-font-weight)",
      "text-(--gd-label-description-color-default) data-disabled:text-(--gd-label-description-color-disabled)",
      "transition-colors duration-(--gd-label-transition-duration) ease-(--gd-label-transition-easing)",
    ],
  },
});

export interface LabelProps
  extends Omit<AriaLabelProps, "className" | "style" | "children"> {
  className?: string;
  style?: CSSProperties;
  /** Title: the name of the field or group. */
  children: ReactNode;
  /** One line of help under the title (gray 11 px). */
  description?: ReactNode;
  /** Show the description (Figma boolean Description). Default true (t62u). */
  showDescription?: boolean;
  /** Disabled colors, together with the disabled field or group. */
  isDisabled?: boolean;
  /**
   * Inside a field that has its own helper text (TextField, Textarea): the
   * description leaves the RAC description slot and takes this id; the field
   * adds it to aria-describedby.
   */
  descriptionId?: string;
}

export function Label({
  className,
  style,
  children,
  description,
  showDescription = true,
  isDisabled = false,
  descriptionId,
  ...props
}: LabelProps) {
  const s = label();
  const dis = isDisabled ? "" : undefined;
  return (
    <div data-label="" className={s.root({ className })} style={style}>
      <AriaLabel {...props} data-disabled={dis} className={s.title()}>
        {children}
      </AriaLabel>
      {showDescription &&
        description != null &&
        (descriptionId ? (
          <span
            id={descriptionId}
            data-disabled={dis}
            className={s.description()}
          >
            {description}
          </span>
        ) : (
          <Text
            slot="description"
            data-disabled={dis}
            className={s.description()}
          >
            {description}
          </Text>
        ))}
    </div>
  );
}
