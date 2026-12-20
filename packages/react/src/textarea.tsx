"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefAttributes,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Group } from "react-aria-components/Group";
import {
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
  FieldError,
  Text,
} from "react-aria-components/TextField";
import { tv } from "tailwind-variants/lite";
import { focusControlOnSurfacePointerDown } from "./field-surface";
import { Label } from "./label";
import type { LabelPlacement } from "./text-field";

/**
 * Goodlam Textarea (t68u): the TextField, taller, with an adjustable height, a
 * drag handle at the bottom-right and a character counter. Every visual value
 * is a --gd-text-area-* CSS variable generated from text-area.* tokens
 * (packages/spec/examples/tokens/components.tokens.json); most of them alias
 * the text-field.* tokens, so the two stay identical. Class strings are
 * literal so Tailwind can scan them.
 * - Sizes 48 / 44 / 40 / 36 / 32 / 28 with the TextField paddings, radius and
 *   type. The height is not part of the size: it starts at text-area.height.min
 *   and the user drags the handle up to text-area.height.max.
 * - States like TextField: hover (state layer), focus (outside stroke),
 *   danger (isInvalid), disabled, loading (isPending), skeleton (isSkeleton).
 * - Handle: a separator (role="separator", focusable, ArrowUp / ArrowDown /
 *   Home / End) with a 24 x 24 px hit area. Hidden while disabled or skeleton.
 * - Counter: shown when maxLength is set, at the right of the helper row
 *   ("42/200"). maxLength is a soft limit: typing is not blocked, the counter
 *   and the field turn danger when the text is longer. isLimitEnforced also
 *   sets the native maxlength (typing stops at the limit).
 * - Label: optional. isLabelHidden hides it visually and keeps it for
 *   assistive tech. Without a label pass aria-label.
 *   Adopting the Label primitive (feat/primitives): replace the RAC Label
 *   import and the `label` slot by <Label description=...>; the field, the
 *   helper row and the tokens stay as they are.
 * - Motion: colors and strokes change over text-area.transition.* (aliases of
 *   motion.duration.fast and motion.easing.standard). Height changes by the
 *   handle are not animated. prefers-reduced-motion collapses the durations.
 */
export const textArea = tv({
  slots: {
    root: [
      "group/ta relative flex min-w-0 w-full flex-col gap-(--gd-text-area-gap)",
      "font-(family-name:--gd-text-area-font-family) font-(--gd-text-area-font-weight)",
    ],
    label: "",
    field: [
      "group/field relative flex flex-col overflow-hidden h-(--ta-h) min-h-(--ta-min) max-h-(--ta-max)",
      "rounded-(--ta-r) bg-(--gd-text-area-background-color-default) cursor-text",
      "[--ta-bd:var(--gd-text-area-border-color-default)] shadow-[0_0_0_var(--gd-text-area-border-width)_var(--ta-bd)]",
      "data-focus-within:[--ta-bd:var(--gd-text-area-border-color-focus)]",
      "data-invalid:[--ta-bd:var(--gd-text-area-danger-border-color)]",
      "data-disabled:cursor-default data-disabled:bg-(--gd-text-area-background-color-disabled) data-disabled:shadow-none",
      "transition-[box-shadow,background-color] duration-(--gd-text-area-transition-duration) ease-(--gd-text-area-transition-easing) motion-reduce:transition-none",
    ],
    layer: [
      "pointer-events-none absolute inset-0 rounded-[inherit] bg-(--gd-text-area-state-layer-color) opacity-0 group-data-hovered/field:opacity-(--gd-text-area-state-layer-opacity-hover)",
      "transition-opacity duration-(--gd-text-area-transition-duration) ease-(--gd-text-area-transition-easing) motion-reduce:transition-none",
    ],
    input: [
      "relative box-border block h-full min-h-0 w-full min-w-0 flex-1 resize-none overflow-y-auto bg-transparent outline-none",
      "py-(--ta-pb) pl-[calc(var(--ta-px)+var(--ta-ipx))] pr-[calc(var(--ta-px)+var(--ta-ipx))]",
      "text-(length:--ta-fs) leading-(--ta-lh) text-(--gd-text-area-value-color) caret-(--gd-text-area-caret-color)",
      "placeholder:text-(--gd-text-area-placeholder-color)",
      "[scrollbar-width:thin] [scrollbar-color:var(--gd-text-area-handle-color-default)_transparent]",
      "data-disabled:text-(--gd-text-area-foreground-color-disabled) data-disabled:placeholder:text-(--gd-text-area-foreground-color-disabled)",
      "transition-colors duration-(--gd-text-area-transition-duration) ease-(--gd-text-area-transition-easing) motion-reduce:transition-none",
    ],
    handle: [
      "absolute right-0 bottom-0 flex size-(--gd-text-area-handle-hit-size) cursor-ns-resize touch-none items-end justify-end p-1 outline-none",
      "text-(--gd-text-area-handle-color-default) hover:text-(--gd-text-area-handle-color-active) data-dragging:text-(--gd-text-area-handle-color-active)",
      "focus-visible:text-(--gd-text-area-handle-color-active) focus-visible:rounded-br-[inherit] focus-visible:shadow-[inset_0_0_0_var(--gd-text-area-border-width)_var(--gd-text-area-border-color-focus)]",
      "transition-colors duration-(--gd-text-area-transition-duration) ease-(--gd-text-area-transition-easing) motion-reduce:transition-none",
    ],
    grip: "pointer-events-none block size-(--gd-text-area-handle-size)",
    spinner:
      "pointer-events-none absolute right-(--ta-px) top-[calc(var(--ta-pb)+(var(--ta-lh)-var(--ta-icon))/2)] size-(--ta-icon) animate-spin rounded-full motion-reduce:animate-none [background:conic-gradient(#0000,var(--gd-text-area-spinner-color))] [mask:radial-gradient(closest-side,#0000_78%,#000_80%)]",
    footer: "flex items-start gap-(--gd-text-area-counter-gap)",
    helper: [
      "min-w-0 flex-1 text-(length:--gd-text-area-helper-font-size) leading-(--gd-text-area-helper-line-height) text-(--gd-text-area-helper-color) group-data-invalid/ta:text-(--gd-text-area-danger-helper-color)",
      "transition-colors duration-(--gd-text-area-transition-duration) ease-(--gd-text-area-transition-easing) motion-reduce:transition-none",
    ],
    counter: [
      "ml-auto shrink-0 tabular-nums text-(length:--gd-text-area-counter-font-size) leading-(--gd-text-area-counter-line-height) text-(--gd-text-area-counter-color-default) data-exceeded:text-(--gd-text-area-counter-color-exceeded)",
      "transition-colors duration-(--gd-text-area-transition-duration) ease-(--gd-text-area-transition-easing) motion-reduce:transition-none",
    ],
  },
  variants: {
    pending: {
      true: {
        input: "pr-[calc(var(--ta-px)*2+var(--ta-ipx)+var(--ta-icon))]",
      },
    },
    labelPlacement: {
      top: {},
      "inline-end": {
        root: "flex-row flex-wrap items-center",
        field: "order-1 min-w-0 flex-1",
        label: "order-2",
        helper: "order-3 basis-full",
      },
    },
    hideLabel: {
      true: { label: "sr-only" },
    },
    skeleton: {
      true: {
        label:
          "*:rounded-(--gd-text-area-skeleton-radius) *:bg-(--gd-text-area-background-color-skeleton) *:text-transparent",
        helper:
          "rounded-(--gd-text-area-skeleton-radius) bg-(--gd-text-area-background-color-skeleton) text-transparent group-data-invalid/ta:text-transparent",
        counter:
          "rounded-(--gd-text-area-skeleton-radius) bg-(--gd-text-area-background-color-skeleton) text-transparent data-exceeded:text-transparent",
        field:
          "bg-(--gd-text-area-background-color-skeleton) data-disabled:bg-(--gd-text-area-background-color-skeleton) *:opacity-0",
      },
    },
  },
});

export type TextAreaSize = "48" | "44" | "40" | "36" | "32" | "28";

/** Maps a size onto local --ta-* properties (values are --gd-text-area-size-N-* variables). */
export function textAreaVars(size: TextAreaSize): CSSProperties {
  const s = (p: string) => `var(--gd-text-area-size-${size}-${p})`;
  return {
    "--ta-px": s("padding-inline"),
    "--ta-ipx": s("input-padding-inline"),
    "--ta-pb": s("padding-block"),
    "--ta-icon": s("icon-size"),
    "--ta-r": s("border-radius"),
    "--ta-fs": s("font-size"),
    "--ta-lh": s("line-height"),
  } as CSSProperties;
}

export interface TextAreaProps
  extends Omit<
    AriaTextFieldProps,
    "className" | "style" | "children" | "maxLength" | "type"
  > {
  className?: string;
  style?: CSSProperties;
  /** Visible label, associated with the textarea (RAC Label). Optional: without it pass aria-label. */
  label?: ReactNode;
  /** Hide the label visually and keep it for assistive tech (Figma boolean Label off). */
  isLabelHidden?: boolean;
  /** Label above the field, or inline at the end of the field row. Default top. */
  labelPlacement?: LabelPlacement;
  /** One gray line under the label (Label description), added to aria-describedby. */
  labelDescription?: ReactNode;
  /** Placeholder text shown while the field is empty. */
  placeholder?: string;
  /** Helper text under the field (RAC Text slot="description"). */
  description?: ReactNode;
  /** Error message shown instead of the helper text while isInvalid (RAC FieldError). */
  errorMessage?: ReactNode;
  /** Character limit. Shows the counter ("42/200") at the right of the helper row; the counter and the field turn danger when the text is longer. Soft limit unless isLimitEnforced. */
  maxLength?: number;
  /** Also set the native maxlength: typing and pasting stop at the limit. Default false (soft limit, the counter shows the overflow). */
  isLimitEnforced?: boolean;
  /** Smallest height in px. Default: the text-area.height.min token (80). */
  minHeight?: number;
  /** Largest height in px the handle can reach; the text scrolls beyond it. Default: the text-area.height.max token (256). */
  maxHeight?: number;
  /** Starting height in px (between min and max). Default: the minimum height. */
  defaultHeight?: number;
  /** Called with the new height in px while the user drags or uses the keyboard on the handle. */
  onHeightChange?: (height: number) => void;
  /** Show the resize handle at the bottom-right. Default true. */
  isResizable?: boolean;
  /** Loading: a spinner at the top-right and aria-busy on the textarea; the field stays editable. */
  isPending?: boolean;
  /** Placeholder while surrounding content loads. Not interactive, hidden from assistive tech. */
  isSkeleton?: boolean;
  /** Text size and paddings: 48, 44, 40, 36, 32, or 28 (same as Button and TextField). Default 40. */
  size?: TextAreaSize;
}

// Two diagonal strokes in a 12 x 12 box, drawn inline: no icon dependency.
const GRIP = (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M10.5 3.5l-7 7M10.5 7.5l-3 3" />
  </svg>
);

const px = (n: number | undefined, fallback: string) =>
  n == null ? fallback : `${n}px`;

export function TextArea({
  className,
  style,
  label,
  isLabelHidden = false,
  labelPlacement = "top",
  labelDescription,
  placeholder,
  description,
  errorMessage,
  maxLength,
  isLimitEnforced = false,
  minHeight,
  maxHeight,
  defaultHeight,
  onHeightChange,
  isResizable = true,
  isPending = false,
  isSkeleton = false,
  size = "40",
  isDisabled,
  isInvalid,
  value,
  defaultValue,
  onChange,
  "aria-describedby": describedBy,
  ref,
  ...props
}: TextAreaProps & RefAttributes<HTMLTextAreaElement>) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const hasLimit = maxLength != null;
  const exceeded = hasLimit && current.length > maxLength;
  const invalid = Boolean(isInvalid) || exceeded;
  const s = textArea({
    skeleton: isSkeleton,
    pending: isPending,
    hideLabel: isLabelHidden,
    labelPlacement,
  });
  const disabled = isDisabled || isSkeleton;
  const showError = Boolean(isInvalid) && errorMessage != null;
  const counterId = useId();
  const labelDescId = useId();

  // Height: undefined = the minimum; a number once the user resizes.
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const areaRef = useRef<HTMLTextAreaElement | null>(null);
  const drag = useRef<{ y: number; h: number } | null>(null);
  const [height, setHeight] = useState<number | undefined>(defaultHeight);
  const [dragging, setDragging] = useState(false);
  const [range, setRange] = useState({ min: 0, max: Infinity, now: 0 });

  const measure = () => {
    const el = fieldRef.current;
    if (!el) return null;
    const cs = getComputedStyle(el);
    const min = Number.parseFloat(cs.minHeight) || 0;
    const max = Number.parseFloat(cs.maxHeight);
    return {
      min,
      max: Number.isFinite(max) ? max : Number.POSITIVE_INFINITY,
      now: el.offsetHeight,
    };
  };
  // Keep aria-valuenow / min / max in step with the real box.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when the inputs of the CSS height change
  useEffect(() => {
    const r = measure();
    if (r) setRange(r);
  }, [height, minHeight, maxHeight, size]);

  const commit = (next: number) => {
    const r = measure();
    if (!r) return;
    const h = Math.round(Math.min(r.max, Math.max(r.min, next)));
    if (h === r.now && height !== undefined) return;
    setHeight(h);
    setRange({ ...r, now: h });
    onHeightChange?.(h);
  };
  const onHandleDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = fieldRef.current;
    if (!el || e.button !== 0) return;
    e.preventDefault();
    if (typeof e.currentTarget.setPointerCapture === "function") {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    drag.current = { y: e.clientY, h: el.offsetHeight };
    setDragging(true);
  };
  const onHandleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) commit(drag.current.h + e.clientY - drag.current.y);
  };
  const onHandleUp = () => {
    drag.current = null;
    setDragging(false);
  };
  const onHandleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const r = measure();
    if (!r) return;
    const line =
      Number.parseFloat(
        areaRef.current ? getComputedStyle(areaRef.current).lineHeight : "",
      ) || 20;
    const next: Record<string, number> = {
      ArrowDown: r.now + line,
      ArrowUp: r.now - line,
      End: r.max,
      Home: r.min,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    commit(next[e.key] as number);
  };

  const setValue = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  const footer = showError || description != null || hasLimit;
  return (
    <AriaTextField
      {...props}
      value={current}
      onChange={setValue}
      isDisabled={disabled}
      isInvalid={invalid || undefined}
      aria-describedby={
        [
          labelDescription != null ? labelDescId : undefined,
          describedBy,
          hasLimit && !isSkeleton ? counterId : undefined,
        ]
          .filter(Boolean)
          .join(" ") || undefined
      }
      data-size={size}
      data-skeleton={isSkeleton || undefined}
      data-pending={isPending || undefined}
      ref={(el: HTMLDivElement | null) => {
        // RAC filters aria-hidden from DOM props; set it here (like Button).
        if (!el) return;
        if (isSkeleton) el.setAttribute("aria-hidden", "true");
        else el.removeAttribute("aria-hidden");
      }}
      data-label-placement={labelPlacement}
      className={s.root({ className })}
      style={{ ...textAreaVars(size), ...style }}
    >
      {label != null && (
        <Label
          className={s.label()}
          description={labelDescription}
          descriptionId={labelDescription != null ? labelDescId : undefined}
          isDisabled={disabled}
          onPointerDown={(event) =>
            focusControlOnSurfacePointerDown(event, areaRef.current, !!disabled)
          }
          onMouseDown={(event) =>
            focusControlOnSurfacePointerDown(event, areaRef.current, !!disabled)
          }
        >
          {label}
        </Label>
      )}
      <Group
        ref={fieldRef}
        role="presentation"
        isDisabled={disabled}
        isInvalid={invalid || undefined}
        className={s.field()}
        onPointerDown={(event) =>
          focusControlOnSurfacePointerDown(event, areaRef.current, !!disabled)
        }
        onMouseDown={(event) =>
          focusControlOnSurfacePointerDown(event, areaRef.current, !!disabled)
        }
        style={
          {
            "--ta-min": px(minHeight, "var(--gd-text-area-height-min)"),
            "--ta-max": px(maxHeight, "var(--gd-text-area-height-max)"),
            "--ta-h": height == null ? "var(--ta-min)" : `${height}px`,
          } as CSSProperties
        }
      >
        <span aria-hidden className={s.layer()} />
        <AriaTextArea
          ref={(el: HTMLTextAreaElement | null) => {
            areaRef.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          placeholder={placeholder}
          maxLength={isLimitEnforced ? maxLength : undefined}
          aria-busy={isPending || undefined}
          className={s.input()}
        />
        {isPending && <span aria-hidden data-spinner className={s.spinner()} />}
        {isResizable && !disabled && (
          // biome-ignore lint/a11y/useSemanticElements: a focusable separator is the window splitter pattern; <hr> is not focusable or draggable
          <div
            role="separator"
            aria-orientation="horizontal"
            aria-label="Resize"
            aria-valuemin={range.min}
            aria-valuemax={Number.isFinite(range.max) ? range.max : undefined}
            aria-valuenow={range.now}
            tabIndex={0}
            data-handle=""
            data-dragging={dragging || undefined}
            className={s.handle()}
            onPointerDown={onHandleDown}
            onPointerMove={onHandleMove}
            onPointerUp={onHandleUp}
            onPointerCancel={onHandleUp}
            onKeyDown={onHandleKey}
          >
            <span className={s.grip()}>{GRIP}</span>
          </div>
        )}
      </Group>
      {footer && (
        <div className={s.footer()}>
          {showError ? (
            <FieldError className={s.helper()}>{errorMessage}</FieldError>
          ) : (
            description != null && (
              <Text slot="description" className={s.helper()}>
                {description}
              </Text>
            )
          )}
          {hasLimit && (
            <span
              id={counterId}
              data-counter=""
              data-exceeded={exceeded || undefined}
              className={s.counter()}
            >
              <span className="sr-only">
                {current.length} of {maxLength} characters
              </span>
              <span aria-hidden>
                {current.length}/{maxLength}
              </span>
            </span>
          )}
        </div>
      )}
    </AriaTextField>
  );
}
