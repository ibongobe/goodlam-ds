"use client";

import {
  Children,
  type CSSProperties,
  cloneElement,
  createContext,
  type FocusEvent,
  isValidElement,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { tv } from "tailwind-variants/lite";
import { MOTION_REDUCE_SPATIAL } from "./motion";

/**
 * Goodlam Tooltip (t75u): two variants, written for the DS (no
 * react-aria-components) to stay small.
 * - plain: short text on the inverse surface; role tooltip, referenced by the
 *   trigger's aria-describedby; never interactive.
 * - rich: custom content (TooltipMedia, TooltipTitle, TooltipBody,
 *   TooltipActions) on the Popover surface; a non-modal dialog that the
 *   pointer can move onto and Tab can move into.
 * Both open on hover after a delay and at once on keyboard focus, close on
 * Escape, blur and pointer leave (after closeDelay), stay open while the
 * pointer is on the panel (a hover bridge covers the gap), and only one is
 * open at a time; after one closes the next opens at once for 500 ms. On touch
 * a tap toggles the rich variant; plain tooltips are not shown on touch.
 * The panel renders right after the trigger in the DOM (so the Tab order is
 * natural) and is lifted to the top layer with the Popover API when the
 * browser has it (position: fixed otherwise). Placement: top / bottom / left /
 * right with start / end alignment, flip and shift inside the viewport, an
 * optional arrow that points at the trigger. Motion: fade + a short slide from
 * the trigger side (tooltip.transition.*); reduced motion turns it off.
 */
export const tooltip = tv({
  slots: {
    trigger: "contents",
    root: [
      "fixed inset-auto z-50 m-0 box-border flex overflow-visible outline-none",
      "font-(family-name:--gd-tooltip-font-family)",
      `transition-[opacity,translate] duration-(--gd-tooltip-transition-enter-duration) ease-(--gd-tooltip-transition-easing) ${MOTION_REDUCE_SPATIAL}`,
      "starting:opacity-0 data-exiting:opacity-0 data-exiting:duration-(--gd-tooltip-transition-exit-duration)",
      "data-[placement=top]:starting:translate-y-(--gd-tooltip-transition-distance) data-[placement=top]:data-exiting:translate-y-(--gd-tooltip-transition-distance)",
      "data-[placement=bottom]:starting:-translate-y-(--gd-tooltip-transition-distance) data-[placement=bottom]:data-exiting:-translate-y-(--gd-tooltip-transition-distance)",
      "data-[placement=left]:starting:translate-x-(--gd-tooltip-transition-distance) data-[placement=left]:data-exiting:translate-x-(--gd-tooltip-transition-distance)",
      "data-[placement=right]:starting:-translate-x-(--gd-tooltip-transition-distance) data-[placement=right]:data-exiting:-translate-x-(--gd-tooltip-transition-distance)",
      // Hover bridge: an invisible strip over the gap to the trigger.
      "before:absolute before:content-['']",
      "data-[placement=top]:before:inset-x-0 data-[placement=top]:before:top-full data-[placement=top]:before:h-(--gd-tooltip-offset)",
      "data-[placement=bottom]:before:inset-x-0 data-[placement=bottom]:before:bottom-full data-[placement=bottom]:before:h-(--gd-tooltip-offset)",
      "data-[placement=left]:before:inset-y-0 data-[placement=left]:before:left-full data-[placement=left]:before:w-(--gd-tooltip-offset)",
      "data-[placement=right]:before:inset-y-0 data-[placement=right]:before:right-full data-[placement=right]:before:w-(--gd-tooltip-offset)",
    ],
    arrow: [
      "pointer-events-none absolute box-border size-(--gd-tooltip-arrow-size) rotate-(--tt-rot) border-solid border-transparent",
      "data-[placement=top]:top-[calc(100%-var(--gd-tooltip-arrow-size)/2+var(--tt-bw))] data-[placement=bottom]:bottom-[calc(100%-var(--gd-tooltip-arrow-size)/2+var(--tt-bw))]",
      "data-[placement=left]:left-[calc(100%-var(--gd-tooltip-arrow-size)/2+var(--tt-bw))] data-[placement=right]:right-[calc(100%-var(--gd-tooltip-arrow-size)/2+var(--tt-bw))]",
      "data-[placement=top]:[--tt-rot:45deg] data-[placement=bottom]:[--tt-rot:225deg] data-[placement=left]:[--tt-rot:-45deg] data-[placement=right]:[--tt-rot:135deg]",
    ],
    media:
      "block overflow-hidden rounded-(--gd-tooltip-rich-media-border-radius) bg-(--gd-tooltip-rich-media-background-color) *:block *:h-auto *:w-full",
    title:
      "text-(length:--gd-tooltip-rich-title-font-size) leading-(--gd-tooltip-rich-title-line-height) font-(--gd-tooltip-rich-title-font-weight) text-(--gd-tooltip-rich-title-foreground-color)",
    body: "text-(length:--gd-tooltip-rich-body-font-size) leading-(--gd-tooltip-rich-body-line-height) text-(--gd-tooltip-rich-body-foreground-color) [[data-tooltip-title]+&]:-mt-[calc(var(--gd-tooltip-rich-gap)-var(--gd-tooltip-rich-text-gap))]",
    actions: "flex flex-wrap justify-end gap-(--gd-tooltip-rich-actions-gap)",
  },
  variants: {
    variant: {
      plain: {
        root: [
          "pointer-events-auto w-max max-w-[min(var(--tt-max,var(--gd-tooltip-plain-max-width)),calc(100vw-2*var(--gd-tooltip-collision-padding)))] [--tt-bw:0px]",
          "px-(--gd-tooltip-plain-padding-inline) py-(--gd-tooltip-plain-padding-block) rounded-(--gd-tooltip-plain-border-radius)",
          "border-0 bg-(--gd-tooltip-plain-background-color) shadow-(--gd-tooltip-plain-shadow)",
          "text-(length:--gd-tooltip-plain-font-size) leading-(--gd-tooltip-plain-line-height) font-(--gd-tooltip-plain-font-weight) text-(--gd-tooltip-plain-foreground-color) text-start",
        ],
        arrow: "bg-(--gd-tooltip-plain-background-color)",
      },
      rich: {
        root: [
          "w-max min-w-(--gd-tooltip-rich-min-width) max-w-[min(var(--tt-max,var(--gd-tooltip-rich-max-width)),calc(100vw-2*var(--gd-tooltip-collision-padding)))] [--tt-bw:var(--gd-tooltip-rich-border-width)]",
          "flex-col gap-(--gd-tooltip-rich-gap) p-(--gd-tooltip-rich-padding) rounded-(--gd-tooltip-rich-border-radius)",
          "border-solid border-(length:--gd-tooltip-rich-border-width) border-(--gd-tooltip-rich-border-color) bg-(--gd-tooltip-rich-background-color) shadow-(--gd-tooltip-rich-shadow) text-start text-(--gd-tooltip-rich-title-foreground-color)",
        ],
        arrow:
          "bg-(--gd-tooltip-rich-background-color) border-r-(length:--gd-tooltip-rich-border-width) border-b-(length:--gd-tooltip-rich-border-width) border-r-(--gd-tooltip-rich-border-color) border-b-(--gd-tooltip-rich-border-color)",
      },
    },
  },
});

export type TooltipVariant = "plain" | "rich";
export type TooltipSide = "top" | "bottom" | "left" | "right";
export type TooltipPlacement =
  | TooltipSide
  | `${TooltipSide} start`
  | `${TooltipSide} end`;

/** Mirrors tooltip.offset (size.8, px). */
export const TOOLTIP_OFFSET = 8;
/** Mirrors tooltip.collision-padding (size.8, px). */
export const TOOLTIP_COLLISION_PADDING = 8;
/** Arrow center to panel edge minimum = radius + tooltip.arrow.inset (4) + half the arrow base (8 px square: 5.66). */
const ARROW_MIN: Record<TooltipVariant, number> = {
  plain: 6 + 4 + 5.66,
  rich: 16 + 4 + 5.66,
};
/** Default delays (ms), components.json props.delay / closeDelay (proposal). */
export const TOOLTIP_DELAY: Record<
  TooltipVariant,
  { open: number; close: number }
> = {
  plain: { open: 500, close: 100 },
  rich: { open: 300, close: 300 },
};
/** After a tooltip closes, the next one opens without delay for this long (ms). */
export const TOOLTIP_WARMUP = 500;

const OPPOSITE: Record<TooltipSide, TooltipSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

export interface TooltipPosition {
  x: number;
  y: number;
  side: TooltipSide;
  /** Arrow center along the panel edge (px from the panel's left or top). */
  arrow: number;
}

/** Places a w × h panel next to an anchor rect inside a vw × vh viewport: flip, then shift. */
export function computeTooltipPosition(
  anchor: { top: number; left: number; width: number; height: number },
  size: { width: number; height: number },
  placement: TooltipPlacement,
  opts: {
    vw: number;
    vh: number;
    offset?: number;
    padding?: number;
    arrowMin?: number;
    rtl?: boolean;
  },
): TooltipPosition {
  const offset = opts.offset ?? TOOLTIP_OFFSET;
  const pad = opts.padding ?? TOOLTIP_COLLISION_PADDING;
  const { vw, vh } = opts;
  const { width: w, height: h } = size;
  const right = anchor.left + anchor.width;
  const bottom = anchor.top + anchor.height;
  const [first, rawAlign] = placement.split(" ") as [
    TooltipSide,
    "start" | "end" | undefined,
  ];
  const space: Record<TooltipSide, number> = {
    top: anchor.top - pad,
    bottom: vh - bottom - pad,
    left: anchor.left - pad,
    right: vw - right - pad,
  };
  const need = (s: TooltipSide) =>
    (s === "top" || s === "bottom" ? h : w) + offset;
  let side = first;
  if (space[side] < need(side)) {
    const o = OPPOSITE[side];
    if (space[o] >= need(o) || space[o] > space[side]) side = o;
  }
  const vertical = side === "top" || side === "bottom";
  // start / end are logical along a horizontal edge (mirrored in RTL).
  let align = rawAlign;
  if (vertical && opts.rtl && align)
    align = align === "start" ? "end" : "start";
  const clamp = (v: number, lo: number, hi: number) =>
    hi < lo ? (lo + hi) / 2 : Math.min(Math.max(v, lo), hi);
  let x: number;
  let y: number;
  if (vertical) {
    y = side === "top" ? anchor.top - offset - h : bottom + offset;
    x =
      align === "start"
        ? anchor.left
        : align === "end"
          ? right - w
          : anchor.left + anchor.width / 2 - w / 2;
    x = clamp(x, pad, vw - pad - w);
  } else {
    x = side === "left" ? anchor.left - offset - w : right + offset;
    y =
      align === "start"
        ? anchor.top
        : align === "end"
          ? bottom - h
          : anchor.top + anchor.height / 2 - h / 2;
    y = clamp(y, pad, vh - pad - h);
  }
  const min = opts.arrowMin ?? 0;
  const len = vertical ? w : h;
  const center = vertical
    ? anchor.left + anchor.width / 2 - x
    : anchor.top + anchor.height / 2 - y;
  const arrow = len < 2 * min ? len / 2 : clamp(center, min, len - min);
  return { x: Math.round(x), y: Math.round(y), side, arrow };
}

// ---- shared state: one open tooltip, warm-up, input modality ----
let active: { close: () => void } | null = null;
let lastClose = 0;
let keyboard = true;
let listening = false;
function trackModality() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  document.addEventListener(
    "keydown",
    (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.altKey) keyboard = true;
    },
    true,
  );
  const pointer = () => {
    keyboard = false;
  };
  document.addEventListener("pointerdown", pointer, true);
  document.addEventListener("mousedown", pointer, true);
}

function durationMs(el: HTMLElement | null): number {
  if (!el || typeof getComputedStyle === "undefined") return 0;
  const parts = getComputedStyle(el).transitionDuration.split(",");
  let max = 0;
  for (const p of parts) {
    const v = Number.parseFloat(p);
    if (Number.isFinite(v))
      max = Math.max(max, p.includes("ms") ? v : v * 1000);
  }
  return max;
}

const RichContext = createContext<{ titleId: string } | null>(null);

export interface TooltipProps {
  /** plain (default): short text, not interactive. rich: media, title, body and actions. */
  variant?: TooltipVariant;
  /** Plain: the text. Rich: TooltipMedia / TooltipTitle / TooltipBody / TooltipActions. */
  content: ReactNode;
  /** One focusable trigger element (a Button, a link, an element with tabIndex 0). */
  children: ReactElement;
  /** Side of the trigger and alignment. Default "top". Flips and shifts to stay in the viewport. */
  placement?: TooltipPlacement;
  /** Arrow pointing at the trigger. Default true. */
  hasArrow?: boolean;
  /** Hover open delay in ms. Default 500 (plain) / 300 (rich). Keyboard focus opens at once. */
  delay?: number;
  /** Close delay in ms after the pointer leaves the trigger and the panel. Default 100 (plain) / 300 (rich). */
  closeDelay?: number;
  /** Escape hatch for the max width in px; the default is tooltip.<variant>.max-width. */
  maxWidth?: number;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  isDisabled?: boolean;
  /** Rich without a TooltipTitle: names the dialog. */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

type ShowPopover = HTMLElement & { showPopover?: () => void };

/** Top layer only where the Popover API exists; otherwise a plain fixed panel. */
const HAS_POPOVER =
  typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

export function Tooltip({
  variant = "plain",
  content,
  children,
  placement = "top",
  hasArrow = true,
  delay,
  closeDelay,
  maxWidth,
  isOpen,
  defaultOpen = false,
  onOpenChange,
  isDisabled = false,
  "aria-label": ariaLabel,
  className,
  style,
}: TooltipProps) {
  const rich = variant === "rich";
  const id = useId();
  const panelId = `${id}tip`;
  const titleId = `${id}title`;
  const openDelay = delay ?? TOOLTIP_DELAY[variant].open;
  const hideDelay = closeDelay ?? TOOLTIP_DELAY[variant].close;
  const [own, setOwn] = useState(defaultOpen);
  const open = !isDisabled && (isOpen ?? own);
  const [mounted, setMounted] = useState(open);
  const [exiting, setExiting] = useState(false);
  const [pos, setPos] = useState<TooltipPosition | null>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef(false);
  const lastPointer = useRef<string>("mouse");
  const openRef = useRef(open);
  openRef.current = open;
  const self = useRef<{ close: () => void }>({ close: () => {} });

  const trigger = useCallback(
    () => (wrapRef.current?.firstElementChild as HTMLElement | null) ?? null,
    [],
  );
  const setOpen = useCallback(
    (next: boolean) => {
      clearTimeout(timer.current);
      if (next === openRef.current) return;
      if (next) {
        if (active && active !== self.current) active.close();
        active = self.current;
      } else {
        if (active === self.current) active = null;
        lastClose = Date.now();
      }
      if (isOpen === undefined) {
        openRef.current = next;
        setOwn(next);
      }
      onOpenChange?.(next);
    },
    [isOpen, onOpenChange],
  );
  self.current.close = () => setOpen(false);
  const schedule = (next: boolean, ms: number) => {
    clearTimeout(timer.current);
    if (ms <= 0) setOpen(next);
    else timer.current = setTimeout(() => setOpen(next), ms);
  };
  const warm = () => active !== null || Date.now() - lastClose < TOOLTIP_WARMUP;

  useEffect(() => {
    trackModality();
    return () => {
      clearTimeout(timer.current);
      if (active === self.current) active = null;
    };
  }, []);

  // Presence: keep the panel mounted while it fades out.
  useLayoutEffect(() => {
    if (open) {
      setMounted(true);
      setExiting(false);
      return;
    }
    if (!mounted) return;
    const ms = durationMs(panelRef.current);
    if (ms <= 0) {
      setMounted(false);
      setPos(null);
      return;
    }
    setExiting(true);
    const t = setTimeout(() => {
      setMounted(false);
      setExiting(false);
      setPos(null);
    }, ms);
    return () => clearTimeout(t);
  }, [open, mounted]);

  // Position: top layer, measure, flip / shift; follow scroll, resize and content size.
  useLayoutEffect(() => {
    const panel = panelRef.current as ShowPopover | null;
    if (!mounted || !panel) return;
    try {
      panel.showPopover?.();
    } catch {
      // Not connected yet or already shown.
    }
    let frame = 0;
    const update = () => {
      const t = trigger();
      if (!t || !panel.isConnected) return;
      const r = t.getBoundingClientRect();
      setPos(
        computeTooltipPosition(
          r,
          { width: panel.offsetWidth, height: panel.offsetHeight },
          placement,
          {
            vw: document.documentElement.clientWidth || window.innerWidth,
            vh: document.documentElement.clientHeight || window.innerHeight,
            arrowMin: ARROW_MIN[variant],
            rtl: getComputedStyle(t).direction === "rtl",
          },
        ),
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule);
    ro?.observe(panel);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      ro?.disconnect();
    };
  }, [mounted, placement, variant, trigger]);

  // Escape (also when only hovered) and tap outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      if (panelRef.current?.contains(document.activeElement))
        trigger()?.focus();
      setOpen(false);
    };
    const onDown = (e: Event) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [open, setOpen, trigger]);

  const inPanel = (n: EventTarget | null) =>
    n instanceof Node && Boolean(panelRef.current?.contains(n));
  // Press and tap: native listeners on the wrapper, because press-aware
  // triggers (RAC Button) stop React propagation of pointerdown / click.
  const pressRef = useRef({
    down: (_e: Event) => {},
    click: (_e: Event) => {},
  });
  pressRef.current = {
    down: (e) => {
      if (isDisabled) return;
      lastPointer.current = (e as globalThis.PointerEvent).pointerType;
      // Pressing the trigger hides a plain hint.
      if (!rich && !inPanel(e.target)) setOpen(false);
    },
    click: (e) => {
      if (isDisabled) return;
      if (rich && lastPointer.current === "touch" && !inPanel(e.target))
        setOpen(!openRef.current);
    },
  };
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const down = (e: Event) => pressRef.current.down(e);
    const click = (e: Event) => pressRef.current.click(e);
    el.addEventListener("pointerdown", down);
    el.addEventListener("click", click);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("click", click);
    };
  }, []);

  const handlers = isDisabled
    ? {}
    : {
        onPointerEnter: (e: PointerEvent) => {
          lastPointer.current = e.pointerType;
          if (e.pointerType === "touch") return;
          hovered.current = true;
          if (openRef.current) clearTimeout(timer.current);
          else schedule(true, warm() ? 0 : openDelay);
        },
        onPointerLeave: (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          hovered.current = false;
          const focusInside = wrapRef.current?.contains(document.activeElement);
          if (rich && focusInside && openRef.current) {
            clearTimeout(timer.current);
            return;
          }
          if (openRef.current) schedule(false, hideDelay);
          else clearTimeout(timer.current);
        },
        onFocus: (e: FocusEvent) => {
          if (inPanel(e.target)) {
            clearTimeout(timer.current);
            return;
          }
          // Keyboard focus only (RAC-style modality), not focus after a click.
          if (keyboard) setOpen(true);
        },
        onBlur: (e: FocusEvent) => {
          const next = e.relatedTarget as Node | null;
          if (next && wrapRef.current?.contains(next)) return;
          if (!hovered.current) setOpen(false);
        },
      };

  const child = Children.only(children);
  const childProps = (isValidElement(child) ? child.props : {}) as Record<
    string,
    unknown
  >;
  const shown = mounted;
  const describedBy = [
    childProps["aria-describedby"] as string | undefined,
    !rich && shown ? panelId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const triggerEl = cloneElement(child, {
    "aria-describedby": describedBy || undefined,
    ...(rich && {
      "aria-expanded": open,
      "aria-controls": shown ? panelId : undefined,
    }),
  } as Record<string, unknown>);

  const s = tooltip({ variant });
  const side = pos?.side ?? (placement.split(" ")[0] as TooltipSide);
  const vertical = side === "top" || side === "bottom";
  return (
    <span
      ref={wrapRef}
      data-tooltip-trigger=""
      className={s.trigger()}
      {...handlers}
    >
      {triggerEl}
      {shown && (
        <div
          ref={panelRef}
          id={panelId}
          popover={HAS_POPOVER ? "manual" : undefined}
          {...(rich
            ? {
                role: "dialog",
                "aria-label": ariaLabel,
                "aria-labelledby": ariaLabel ? undefined : titleId,
              }
            : { role: "tooltip" })}
          data-tooltip=""
          data-variant={variant}
          data-placement={side}
          data-exiting={exiting || undefined}
          className={s.root({ className })}
          style={{
            left: pos?.x ?? 0,
            top: pos?.y ?? 0,
            visibility: pos ? undefined : "hidden",
            ...(maxWidth != null &&
              ({ "--tt-max": `${maxWidth}px` } as CSSProperties)),
            ...style,
          }}
        >
          {hasArrow && (
            <span
              aria-hidden
              data-tooltip-arrow=""
              data-placement={side}
              className={s.arrow()}
              style={
                vertical
                  ? {
                      left: `calc(${pos?.arrow ?? 0}px - var(--gd-tooltip-arrow-size) / 2 - var(--tt-bw))`,
                    }
                  : {
                      top: `calc(${pos?.arrow ?? 0}px - var(--gd-tooltip-arrow-size) / 2 - var(--tt-bw))`,
                    }
              }
            />
          )}
          {rich ? (
            <RichContext.Provider value={{ titleId }}>
              {content}
            </RichContext.Provider>
          ) : (
            content
          )}
        </div>
      )}
    </span>
  );
}

type SlotProps = { className?: string; children?: ReactNode };

/** Rich: one image or one short muted looping video, full width, at the top. */
export function TooltipMedia({ className, children }: SlotProps) {
  return (
    <div data-tooltip-media="" className={tooltip().media({ className })}>
      {children}
    </div>
  );
}

/** Rich: the title (2–5 words); it names the dialog. */
export function TooltipTitle({ className, children }: SlotProps) {
  const ctx = useContext(RichContext);
  return (
    <div
      id={ctx?.titleId}
      data-tooltip-title=""
      className={tooltip().title({ className })}
    >
      {children}
    </div>
  );
}

/** Rich: 1–3 lines of secondary text under the title. */
export function TooltipBody({ className, children }: SlotProps) {
  return (
    <div data-tooltip-body="" className={tooltip().body({ className })}>
      {children}
    </div>
  );
}

/** Rich: up to 2 Goodlam Buttons size 32 (at most one accent), aligned to the end. */
export function TooltipActions({ className, children }: SlotProps) {
  return (
    <div data-tooltip-actions="" className={tooltip().actions({ className })}>
      {children}
    </div>
  );
}
