import IconCheck from "@tabler/icons-react/icons/IconCheck";
import IconChevronDown from "@tabler/icons-react/icons/IconChevronDown";
import IconChevronRight from "@tabler/icons-react/icons/IconChevronRight";
import IconLayoutSidebarLeftCollapse from "@tabler/icons-react/icons/IconLayoutSidebarLeftCollapse";
import IconLayoutSidebarLeftExpand from "@tabler/icons-react/icons/IconLayoutSidebarLeftExpand";
import IconMenu2 from "@tabler/icons-react/icons/IconMenu2";
import IconSearch from "@tabler/icons-react/icons/IconSearch";
import IconX from "@tabler/icons-react/icons/IconX";

/**
 * DS icons (t76u): Tabler, 24 px master, 1.5 px stroke (Evgeny's "icon" page in
 * Figma, node 163-6241, is the same set). Imported one by one (per-icon
 * subpaths) so a component only ships the glyphs it draws. The size comes from
 * the component's icon-size token (16 / 18 / 20 / 24) via CSS; the stroke is in
 * viewBox units, so it scales with the icon (1.5 at 24, 1.125 at 18, 1 at 16),
 * like the outlined Figma masters with Scale constraints.
 */
export const ICON_STROKE = 1.5;

const props = { stroke: ICON_STROKE, "aria-hidden": true } as const;

export const ICON_CHEVRON_DOWN = <IconChevronDown {...props} />;
export const ICON_CHEVRON_RIGHT = <IconChevronRight {...props} />;
export const ICON_CHECK = <IconCheck {...props} />;
export const ICON_SEARCH = <IconSearch {...props} />;
export const ICON_X = <IconX {...props} />;
export const ICON_MENU = <IconMenu2 {...props} />;
export const ICON_LAYOUT_SIDEBAR_COLLAPSE = (
  <IconLayoutSidebarLeftCollapse {...props} />
);
export const ICON_LAYOUT_SIDEBAR_EXPAND = (
  <IconLayoutSidebarLeftExpand {...props} />
);
