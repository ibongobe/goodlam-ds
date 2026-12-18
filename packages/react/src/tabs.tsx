"use client";

import {
  Children,
  type CSSProperties,
  createContext,
  Fragment,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { tv } from "tailwind-variants/lite";
import { Badge } from "./badge";

/**
 * Goodlam Tabs (t74u, t76u): accessible tabs in two variants, written for the
 * DS (no react-aria-components) to stay inside the 20 kB budget.
 * - underline: text tabs; a 2 px brand (aqua) indicator under the selected
 *   tab; an optional 1 px track under the whole bar (hasTrack).
 * - pills: rounded pills; unselected tabs are gray (the secondary Button fill),
 *   the selected tab is dark (the accent Button fill).
 * A tab has the Button properties: sizes 48–28 (tabs.size.N alias
 * button.size.N), an optional icon and an optional count Badge. One indicator
 * per tab list slides to the selected tab with tabs.indicator.transition.*
 * (base duration, emphasized easing); reduced motion makes it instant.
 * Accessibility follows the WAI-ARIA tabs pattern: tablist / tab / tabpanel,
 * aria-selected, aria-controls and aria-labelledby, roving tabindex, Left /
 * Right (mirrored in RTL), Home / End, wrap, disabled tabs skipped, automatic or
 * manual activation. TabList takes a right slot for an overflow control
 * ("More" opening a ListPopover); it sits outside the tablist.
 */
export const tabs = tv({
  slots: {
    root: "flex min-w-0 flex-col",
    bar: "relative flex min-w-0 items-stretch gap-(--gd-tabs-slot-gap)",
    track:
      "pointer-events-none absolute inset-x-0 bottom-0 h-(--gd-tabs-underline-track-width) bg-(--gd-tabs-underline-track-color)",
    list: "relative flex min-w-0 items-center gap-(--t-list-gap)",
    tab: [
      "group relative flex h-(--t-h) shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap px-(--t-px) outline-none",
      "font-(family-name:--gd-tabs-font-family) font-(--gd-tabs-font-weight) text-(length:--t-fs) leading-(--t-lh) text-(--t-fg)",
      "transition-[color,background-color] duration-(--gd-tabs-transition-duration) ease-(--gd-tabs-transition-easing)",
      "data-disabled:cursor-default",
      "data-disabled:[&_[data-count]]:opacity-(--gd-tabs-count-opacity-disabled)",
    ],
    indicator:
      "pointer-events-none absolute start-0 z-[1] w-(--ti-w) translate-x-(--ti-x) data-[ready]:transition-[translate,width] duration-(--gd-tabs-indicator-transition-duration) ease-(--gd-tabs-indicator-transition-easing) motion-reduce:transition-none group-data-[motion=reduce]/motion:transition-none",
    layer:
      "absolute inset-0 z-[2] rounded-[inherit] bg-(--gd-tabs-state-layer-color) opacity-0 transition-opacity duration-(--gd-tabs-transition-duration) ease-(--gd-tabs-transition-easing) group-data-hovered:opacity-(--gd-tabs-state-layer-opacity-hover) group-data-pressed:opacity-(--gd-tabs-state-layer-opacity-pressed) group-data-disabled:opacity-0",
    content: "relative z-[3] inline-flex items-center gap-(--t-gap)",
    label: "px-(--t-lpx)",
    icon: "flex shrink-0 size-(--t-icon) text-current *:size-full [&_svg]:stroke-current",
    slot: "relative z-[4] ms-auto flex shrink-0 items-center",
    panel:
      "outline-none focus-visible:shadow-[0_0_0_var(--gd-tabs-focus-ring-outer-width)_var(--gd-tabs-focus-ring-outer-color)]",
  },
  variants: {
    variant: {
      underline: {
        tab: [
          "rounded-sm",
          "[--t-fg:var(--gd-tabs-underline-foreground-color-default)] data-hovered:[--t-fg:var(--gd-tabs-underline-foreground-color-hover)] data-selected:[--t-fg:var(--gd-tabs-underline-foreground-color-selected)] data-disabled:[--t-fg:var(--gd-tabs-foreground-color-disabled)]",
          // The ring surrounds the whole tab: half the gap past each side (t76u).
          "after:pointer-events-none after:absolute after:inset-y-0 after:-start-(--t-ring-px) after:-end-(--t-ring-px) after:rounded-sm after:content-['']",
          "data-focus-visible:after:shadow-[0_0_0_var(--gd-tabs-focus-ring-inner-width)_var(--gd-tabs-focus-ring-inner-color),0_0_0_calc(var(--gd-tabs-focus-ring-inner-width)+var(--gd-tabs-focus-ring-outer-width))_var(--gd-tabs-focus-ring-outer-color)]",
        ],
        indicator:
          "bottom-0 h-(--gd-tabs-underline-indicator-width) bg-(--gd-tabs-underline-indicator-color)",
        layer: "hidden",
      },
      pills: {
        tab: [
          "rounded-(--gd-tabs-pills-border-radius) bg-(--gd-tabs-pills-background-color-default) data-disabled:bg-(--gd-tabs-pills-background-color-disabled)",
          "[--t-fg:var(--gd-tabs-pills-foreground-color-default)] data-selected:[--t-fg:var(--gd-tabs-pills-foreground-color-selected)] data-disabled:[--t-fg:var(--gd-tabs-foreground-color-disabled)]",
          "data-selected:[--gd-badge-neutral-filled-background:var(--gd-tabs-pills-count-background-color-selected)] data-selected:[--gd-badge-neutral-filled-foreground:var(--gd-tabs-pills-count-foreground-color-selected)]",
          "data-focus-visible:shadow-[0_0_0_var(--gd-tabs-focus-ring-inner-width)_var(--gd-tabs-focus-ring-inner-color),0_0_0_calc(var(--gd-tabs-focus-ring-inner-width)+var(--gd-tabs-focus-ring-outer-width))_var(--gd-tabs-focus-ring-outer-color)]",
        ],
        indicator:
          "top-0 h-full rounded-(--gd-tabs-pills-border-radius) bg-(--gd-tabs-pills-background-color-selected)",
      },
    },
  },
});

export type TabsVariant = "underline" | "pills";
export type TabsSize = "48" | "44" | "40" | "36" | "32" | "28";
export type TabKey = string | number;

type Vars = Record<`--t-${string}`, string>;
/** Maps a variant and size onto local --t-* properties (values are tabs.* variables). */
export function tabsVars(variant: TabsVariant, size: TabsSize): Vars {
  const s = (p: string) => `var(--gd-tabs-size-${size}-${p})`;
  const line = variant === "underline";
  return {
    "--t-h": s("height"),
    "--t-px": line ? "0px" : s("padding-inline"),
    "--t-lpx": line ? "0px" : s("label-padding-inline"),
    "--t-gap": line ? s("label-padding-inline") : s("gap"),
    "--t-icon": s("icon-size"),
    "--t-fs": s("font-size"),
    "--t-lh": s("line-height"),
    "--t-list-gap": `var(--gd-tabs-${variant}-size-${size}-gap)`,
    "--t-ring-px": line
      ? `var(--gd-tabs-underline-size-${size}-focus-ring-padding-inline)`
      : "0px",
  };
}

/** Count Badge size for a tab size: 20 for 48–40, 16 for 36–28. */
export const TABS_COUNT_SIZE: Record<TabsSize, "16" | "20"> = {
  "48": "20",
  "44": "20",
  "40": "20",
  "36": "16",
  "32": "16",
  "28": "16",
};

// Keyboard vs pointer modality, for data-focus-visible (like :focus-visible,
// but kept while selection moves with the arrows).
let keyboardModality = false;
if (typeof document !== "undefined") {
  const kb = (e: Event) => {
    const k = e as globalThis.KeyboardEvent;
    if (!k.metaKey && !k.altKey && !k.ctrlKey) keyboardModality = true;
  };
  const ptr = () => {
    keyboardModality = false;
  };
  document.addEventListener("keydown", kb, true);
  document.addEventListener("pointerdown", ptr, true);
  document.addEventListener("mousedown", ptr, true);
}

interface TabsState {
  variant: TabsVariant;
  size: TabsSize;
  base: string;
  selected: TabKey | null;
  select: (key: TabKey) => void;
  isTabDisabled: (key: TabKey, own?: boolean) => boolean;
  keyboardActivation: "automatic" | "manual";
  hasTrack: boolean;
  panels: Set<string>;
  setPanel: (key: TabKey, on: boolean) => void;
  setFirstKey: (key: TabKey | null) => void;
}
const TabsContext = createContext<TabsState | null>(null);
/** The one tab that takes Tab-key focus (roving tabindex), set by TabList. */
const RovingContext = createContext<TabKey | null>(null);
function useTabs(name: string): TabsState {
  const c = useContext(TabsContext);
  if (!c) throw new Error(`<${name}> must be inside <Tabs>.`);
  return c;
}
const domId = (base: string, part: string, key: TabKey) =>
  `${base}-${part}-${String(key).replace(/\s+/g, "_")}`;

export interface TabsProps {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  id?: string;
  /** underline (default) or pills (gray tabs, the selected one dark). */
  variant?: TabsVariant;
  /** Height in px, the Button sizes: 48, 44, 40, 36, 32 or 28. Default 40. */
  size?: TabsSize;
  /** Underline only: the 1 px track under the whole bar (t76u). Default true. */
  hasTrack?: boolean;
  /** Controlled selected tab. */
  selectedKey?: TabKey | null;
  /** Initially selected tab (uncontrolled). Default: the first enabled tab. */
  defaultSelectedKey?: TabKey;
  onSelectionChange?: (key: TabKey) => void;
  /** Tabs that cannot be selected. */
  disabledKeys?: Iterable<TabKey>;
  /** Disable every tab. */
  isDisabled?: boolean;
  /** automatic (default): arrows select. manual: arrows move focus, Enter / Space select. */
  keyboardActivation?: "automatic" | "manual";
  ref?: Ref<HTMLDivElement>;
}

export function Tabs({
  variant = "underline",
  size = "40",
  hasTrack = true,
  className,
  style,
  children,
  id,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  disabledKeys,
  isDisabled = false,
  keyboardActivation = "automatic",
  ref,
}: TabsProps) {
  const autoId = useId();
  const base = id ?? `gd-tabs${autoId.replace(/:/g, "")}`;
  const [inner, setInner] = useState<TabKey | null>(defaultSelectedKey ?? null);
  const [firstKey, setFirstKey] = useState<TabKey | null>(null);
  const [panels, setPanels] = useState<Set<string>>(() => new Set());
  const disabled = useMemo(() => new Set(disabledKeys ?? []), [disabledKeys]);
  const controlled = selectedKey !== undefined;
  const selected = (controlled ? selectedKey : inner) ?? firstKey;
  const select = useCallback(
    (key: TabKey) => {
      if (!controlled) setInner(key);
      if (key !== selected) onSelectionChange?.(key);
    },
    [controlled, onSelectionChange, selected],
  );
  const setPanel = useCallback((key: TabKey, on: boolean) => {
    setPanels((p) => {
      const k = String(key);
      if (p.has(k) === on) return p;
      const n = new Set(p);
      if (on) n.add(k);
      else n.delete(k);
      return n;
    });
  }, []);
  const state: TabsState = {
    variant,
    size,
    base,
    selected,
    select,
    isTabDisabled: (key, own) =>
      isDisabled || own === true || disabled.has(key),
    keyboardActivation,
    hasTrack,
    panels,
    setPanel,
    setFirstKey,
  };
  return (
    <TabsContext.Provider value={state}>
      <div
        ref={ref}
        id={id}
        data-variant={variant}
        data-size={size}
        data-track={variant === "underline" && hasTrack ? "" : undefined}
        className={tabs().root({ className })}
        style={{ ...tabsVars(variant, size), ...style }}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export interface TabListProps<T extends object = object> {
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Tabs as elements, or a render function over items. */
  children?: ReactNode | ((item: T) => ReactNode);
  items?: Iterable<T>;
  /** Right slot after the tabs, for an overflow control ("More" opening a ListPopover). Not part of the tablist. */
  slotAfter?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** Direct Tab elements (fragments flattened), to know the order before the DOM exists. */
function tabKeys(nodes: ReactNode, out: Array<{ id: TabKey; off: boolean }>) {
  Children.forEach(nodes, (n) => {
    if (!isValidElement(n)) return;
    const el = n as ReactElement<{
      children?: ReactNode;
      id?: TabKey;
      isDisabled?: boolean;
    }>;
    if (el.type === Fragment) tabKeys(el.props.children, out);
    else if (el.type === Tab && el.props.id != null)
      out.push({ id: el.props.id, off: el.props.isDisabled === true });
  });
  return out;
}

export function TabList<T extends object = object>({
  className,
  style,
  children,
  items,
  slotAfter,
  ref,
  ...aria
}: TabListProps<T>) {
  const s = useTabs("TabList");
  const t = tabs({ variant: s.variant });
  const listRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const nodes: ReactNode =
    typeof children === "function"
      ? Array.from(items ?? [], (item) =>
          (children as (i: T) => ReactNode)(item),
        )
      : children;
  const keys = tabKeys(nodes, []);
  const firstId = keys.find((k) => !s.isTabDisabled(k.id, k.off))?.id ?? null;
  const sel = keys.find((k) => k.id === s.selected);
  const roving = sel && !s.isTabDisabled(sel.id, sel.off) ? sel.id : firstId;
  const { setFirstKey } = s;
  useLayoutEffect(() => {
    setFirstKey(firstId);
  }, [firstId, setFirstKey]);

  // Place the single indicator on the selected tab; animate only after the first placement.
  const place = useCallback(() => {
    const list = listRef.current;
    const ind = indRef.current;
    if (!list || !ind) return;
    const el = list.querySelector<HTMLElement>(
      '[role="tab"][aria-selected="true"]',
    );
    ind.hidden = !el;
    if (!el) return;
    const rtl = getComputedStyle(list).direction === "rtl";
    const x = rtl
      ? list.clientWidth - el.offsetLeft - el.offsetWidth
      : el.offsetLeft;
    ind.style.setProperty("--ti-x", `${rtl ? -x : x}px`);
    ind.style.setProperty("--ti-w", `${el.offsetWidth}px`);
    if (!ind.hasAttribute("data-ready"))
      requestAnimationFrame(() => ind.setAttribute("data-ready", ""));
  }, []);
  useLayoutEffect(place);
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(list);
    for (const el of list.children) ro.observe(el);
    return () => ro.disconnect();
  }, [place]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const all = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(
        '[role="tab"]:not([aria-disabled="true"])',
      ),
    );
    const i = all.indexOf(document.activeElement as HTMLElement);
    if (i < 0 || all.length === 0) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let n = -1;
    if (e.key === next) n = (i + 1) % all.length;
    else if (e.key === prev) n = (i - 1 + all.length) % all.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = all.length - 1;
    else if (
      (e.key === "Enter" || e.key === " ") &&
      s.keyboardActivation === "manual"
    ) {
      e.preventDefault();
      const k = all[i]?.dataset.key;
      if (k != null) s.select(keyOf(k, nodes));
      return;
    }
    if (n < 0) return;
    e.preventDefault();
    const el = all[n] as HTMLElement;
    el.focus();
    if (s.keyboardActivation === "automatic" && el.dataset.key != null)
      s.select(keyOf(el.dataset.key, nodes));
  };

  return (
    <div
      className={t.bar({ className })}
      style={style}
      data-tabs-bar=""
      ref={ref}
    >
      {s.variant === "underline" && s.hasTrack && (
        <span aria-hidden data-track="" className={t.track()} />
      )}
      <div
        ref={listRef}
        role="tablist"
        aria-orientation="horizontal"
        {...aria}
        onKeyDown={onKeyDown}
        className={t.list()}
      >
        <span
          ref={indRef}
          aria-hidden
          data-indicator=""
          className={t.indicator()}
        />
        <RovingContext.Provider value={roving}>{nodes}</RovingContext.Provider>
      </div>
      {slotAfter != null && <div className={t.slot()}>{slotAfter}</div>}
    </div>
  );
}

/** data-key is a string; give back the original key type (number ids stay numbers). */
function keyOf(k: string, nodes: ReactNode): TabKey {
  const hit = tabKeys(nodes, []).find((x) => String(x.id) === k);
  return hit ? hit.id : k;
}

export interface TabProps {
  /** Key of this tab; the TabPanel with the same id shows its content. */
  id: TabKey;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  "aria-label"?: string;
  isDisabled?: boolean;
  /** Icon before the label, sized by tabs.size.N.icon.size. */
  icon?: ReactNode;
  /** Count Badge after the label (neutral; light on the selected pill; dimmed when disabled). */
  count?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function Tab({
  id,
  className,
  style,
  children,
  icon,
  count,
  isDisabled,
  ref,
  ...aria
}: TabProps) {
  const s = useTabs("Tab");
  const t = tabs({ variant: s.variant });
  const selected = s.selected === id;
  const off = s.isTabDisabled(id, isDisabled);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  // Roving tabindex: the selected tab, or the first enabled tab when the selected one is disabled.
  const roving = useContext(RovingContext);
  const tabbable = !off && (roving == null ? selected : roving === id);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: arrows, Home / End, Enter / Space are handled on the tablist (roving tabindex)
    <div
      ref={ref}
      role="tab"
      id={domId(s.base, "tab", id)}
      data-key={String(id)}
      aria-selected={selected}
      aria-controls={
        selected && s.panels.has(String(id))
          ? domId(s.base, "panel", id)
          : undefined
      }
      aria-disabled={off || undefined}
      tabIndex={tabbable ? 0 : -1}
      data-selected={selected || undefined}
      data-disabled={off || undefined}
      data-hovered={(hovered && !off) || undefined}
      data-pressed={(pressed && !off) || undefined}
      data-focus-visible={focusVisible || undefined}
      {...aria}
      className={t.tab({ className })}
      style={style}
      onFocus={() => setFocusVisible(keyboardModality)}
      onBlur={() => setFocusVisible(false)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
        setPressed(false);
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onClick={() => {
        if (!off) s.select(id);
      }}
    >
      <span aria-hidden className={t.layer()} />
      <span className={t.content()}>
        {icon != null && (
          <span aria-hidden className={t.icon()}>
            {icon}
          </span>
        )}
        {children != null && <span className={t.label()}>{children}</span>}
        {count != null && (
          <Badge size={TABS_COUNT_SIZE[s.size]} bullet={false} data-count="">
            {count}
          </Badge>
        )}
      </span>
    </div>
  );
}

export interface TabPanelProps {
  id: TabKey;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** Keep the panel in the DOM (hidden) while its tab is not selected. */
  shouldForceMount?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function TabPanel({
  id,
  className,
  style,
  children,
  shouldForceMount = false,
  ref,
}: TabPanelProps) {
  const s = useTabs("TabPanel");
  const { setPanel } = s;
  useEffect(() => {
    setPanel(id, true);
    return () => setPanel(id, false);
  }, [id, setPanel]);
  const selected = s.selected === id;
  if (!selected && !shouldForceMount) return null;
  return (
    <div
      ref={ref}
      role="tabpanel"
      id={domId(s.base, "panel", id)}
      aria-labelledby={domId(s.base, "tab", id)}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: WAI-ARIA tabs: the panel is a tab stop so keyboard users reach its content
      tabIndex={0}
      hidden={!selected || undefined}
      data-panel-key={String(id)}
      className={tabs().panel({ className })}
      style={style}
    >
      {children}
    </div>
  );
}
