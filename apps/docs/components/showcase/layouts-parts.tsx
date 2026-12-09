"use client";

import {
  Avatar,
  Badge,
  Button,
  Card,
  Hotkey,
  type HotkeySize,
  ListItem,
  Popover,
  PopoverMenu,
  Sidebar,
  SidebarItem,
  SidebarSection,
  TextField,
  TopBar,
  useLayout,
} from "@goodlam/react";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconBell,
  IconBuildingBank,
  IconChartBar,
  IconDots,
  IconFileText,
  IconHelp,
  IconLayoutDashboard,
  IconLayoutKanban,
  IconMenu2,
  IconPackage,
  IconPhoneCall,
  IconSearch,
  IconSelector,
  IconSettings,
  IconUsers,
  IconWallet,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { MenuTrigger } from "react-aria-components";

export type ScreenId = "kanban" | "dashboard" | "finance";

/** Sizes every screen control takes from the AppShell (density, phone, style). */
export function useCtl() {
  const l = useLayout();
  const size = l.controlSize;
  const hk: HotkeySize = size === "32" || size === "28" ? "18" : "20";
  return {
    size,
    shape: l.buttonShape,
    hk,
    style: l.layoutStyle,
    phone: l.breakpoint === "mobile",
    wide: l.breakpoint === "desktop" || l.breakpoint === "wide",
    xl: l.breakpoint === "wide",
    compact: l.density === "compact",
  };
}

const ICON = { size: 18, stroke: 1.75 } as const;

function Logo() {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-(--gd-radius-8) bg-(--gd-fg-color-default) text-sm font-bold text-(--gd-bg-color-default)"
    >
      G
    </span>
  );
}

/** Rounded (Oxtra) or sharp (Vigil) sidebar, same items, ids per screen. */
export function AppSidebar({ active }: { active: ScreenId }) {
  const c = useCtl();
  const search = (
    <TextField
      label="Search"
      isLabelHidden
      placeholder="Search"
      size={c.phone ? "44" : c.compact ? "32" : "36"}
      iconBefore={<IconSearch />}
      slotAfter={<Hotkey keys={["⌘", "K"]} size={c.hk} />}
    />
  );
  const footer = (
    <>
      <SidebarItem icon={<IconSettings {...ICON} />}>Settings</SidebarItem>
      <SidebarItem icon={<IconHelp {...ICON} />}>Help</SidebarItem>
    </>
  );
  if (c.style === "sharp")
    return (
      <Sidebar
        headerCollapsed={<Avatar size="28" type="text" name="Acme Ops" />}
        header={
          <MenuTrigger>
            <Button
              variant="ghost"
              size={c.phone ? "44" : "36"}
              shape="rounded"
              fullWidth
              iconBefore={<Avatar size="24" type="text" name="Acme Ops" />}
              iconAfter={<IconSelector size={16} />}
              className="justify-start"
            >
              Acme Ops
            </Button>
            <Popover size="36" placement="bottom start">
              <PopoverMenu aria-label="Workspaces">
                <ListItem id="acme">Acme Ops</ListItem>
                <ListItem id="labs">Acme Labs</ListItem>
              </PopoverMenu>
            </Popover>
          </MenuTrigger>
        }
        search={search}
        footer={footer}
      >
        <SidebarSection title="Monitor">
          <SidebarItem
            icon={<IconLayoutDashboard {...ICON} />}
            isActive={active === "dashboard"}
          >
            Dashboard
          </SidebarItem>
          <SidebarItem icon={<IconAlertTriangle {...ICON} />} count={4}>
            Alerts
          </SidebarItem>
        </SidebarSection>
        <SidebarSection title="Explore">
          <SidebarItem
            icon={<IconLayoutKanban {...ICON} />}
            isActive={active === "kanban"}
            count={12}
          >
            Board
          </SidebarItem>
          <SidebarItem
            icon={<IconWallet {...ICON} />}
            isActive={active === "finance"}
          >
            Finance
          </SidebarItem>
          <SidebarItem icon={<IconFileText {...ICON} />}>Reports</SidebarItem>
        </SidebarSection>
        <SidebarSection title="Respond">
          <SidebarItem icon={<IconBell {...ICON} />} count={2}>
            Incidents
          </SidebarItem>
          <SidebarItem icon={<IconPhoneCall {...ICON} />}>On-call</SidebarItem>
        </SidebarSection>
      </Sidebar>
    );
  return (
    <Sidebar
      headerCollapsed={<Logo />}
      header={
        <span className="flex items-center gap-2 font-semibold">
          <Logo /> Goodlam
        </span>
      }
      search={search}
      footer={footer}
    >
      <SidebarSection title="Main menu">
        <SidebarItem
          icon={<IconLayoutDashboard {...ICON} />}
          isActive={active === "dashboard"}
        >
          Dashboard
        </SidebarItem>
        <SidebarItem
          icon={<IconLayoutKanban {...ICON} />}
          isActive={active === "kanban"}
          count={12}
        >
          Board
        </SidebarItem>
        <SidebarItem
          icon={<IconWallet {...ICON} />}
          isActive={active === "finance"}
        >
          Finance
        </SidebarItem>
        <SidebarItem icon={<IconPackage {...ICON} />} count={3}>
          Orders
        </SidebarItem>
        <SidebarItem icon={<IconUsers {...ICON} />}>Customers</SidebarItem>
      </SidebarSection>
      <SidebarSection title="Insights">
        <SidebarItem icon={<IconChartBar {...ICON} />}>Analytics</SidebarItem>
        <SidebarItem icon={<IconBuildingBank {...ICON} />}>
          Accounts
        </SidebarItem>
      </SidebarSection>
    </Sidebar>
  );
}

/** Phone top bar: rounded opens the drawer, sharp is a detail screen with a back button. */
export function AppTopBar({ title }: { title: string }) {
  const { layoutStyle, setDrawerOpen } = useLayout();
  if (layoutStyle === "sharp")
    return (
      <TopBar
        title={title}
        start={
          <Button
            variant="ghost"
            size="44"
            aria-label="Back"
            iconBefore={<IconArrowLeft />}
          />
        }
        end={
          <Button
            variant="ghost"
            size="44"
            aria-label="Open navigation"
            iconBefore={<IconMenu2 />}
            onPress={() => setDrawerOpen(true)}
          />
        }
      />
    );
  return (
    <TopBar
      title={title}
      end={
        <Button
          variant="ghost"
          size="44"
          aria-label="Notifications"
          iconBefore={<IconBell />}
        />
      }
    />
  );
}

/** Below 1024 px the secondary actions collapse into this menu. */
export function Overflow({ items }: { items: string[] }) {
  const c = useCtl();
  return (
    <MenuTrigger>
      <Button
        variant="secondary"
        size={c.size}
        shape={c.shape}
        aria-label="More actions"
        iconBefore={<IconDots />}
      />
      <Popover size={c.phone ? "40" : "36"} placement="bottom end">
        <PopoverMenu aria-label="More actions">
          {items.map((i) => (
            <ListItem key={i} id={i}>
              {i}
            </ListItem>
          ))}
        </PopoverMenu>
      </Popover>
    </MenuTrigger>
  );
}

/** Value with gray decimals (Oxtra KPI). */
export function Amount({
  value,
  size = "lg",
}: {
  value: string;
  size?: "lg" | "md";
}) {
  const [int, dec] = value.split(".");
  return (
    <span
      className={`font-semibold tabular-nums tracking-tight ${size === "lg" ? "text-[28px] leading-9" : "text-xl leading-7"}`}
    >
      {int}
      {dec !== undefined && (
        <span className="text-(--gd-fg-color-muted)">.{dec}</span>
      )}
    </span>
  );
}

export function Delta({
  value,
  label = "vs last mo",
}: {
  value: number;
  label?: string;
}) {
  const color =
    value >= 0
      ? "var(--gd-status-success-foreground)"
      : "var(--gd-status-danger-foreground)";
  return (
    <span className="text-xs">
      <span className="font-medium" style={{ color }}>
        {value >= 0 ? "+" : ""}
        {value.toFixed(1)}%
      </span>{" "}
      <span className="text-(--gd-fg-color-secondary)">{label}</span>
    </span>
  );
}

/** Small bar sparkline on layout.chart tokens. */
export function Bars({
  data,
  width = 64,
  height = 28,
}: {
  data: number[];
  width?: number;
  height?: number;
}) {
  const max = Math.max(...data);
  const w = width / data.length;
  return (
    <svg width={width} height={height} aria-hidden="true" className="shrink-0">
      {data.map((d, i) => (
        <rect
          // biome-ignore lint/suspicious/noArrayIndexKey: static chart data
          key={i}
          x={i * w + 1}
          width={Math.max(w - 2, 1)}
          y={height - (d / max) * height}
          height={(d / max) * height}
          rx={1.5}
          fill={
            i === data.length - 1
              ? "var(--gd-viz-1)"
              : "var(--gd-layout-chart-track-color)"
          }
        />
      ))}
    </svg>
  );
}

const pathFor = (data: number[], w: number, h: number, max: number) =>
  data
    .map(
      (d, i) =>
        `${i ? "L" : "M"}${(i / (data.length - 1)) * w},${h - (d / max) * h}`,
    )
    .join(" ");

/** Line chart with two series and grid lines; scales to its box. */
export function LineChart({
  a,
  b,
  labels,
}: {
  a: number[];
  b: number[];
  labels: string[];
}) {
  const W = 600;
  const H = 200;
  const max = Math.max(...a, ...b) * 1.1;
  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-52 w-full"
        aria-hidden="true"
      >
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={0}
            x2={W}
            y1={H * t}
            y2={H * t}
            stroke="var(--gd-layout-divider-color)"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path
          d={`${pathFor(a, W, H, max)} L${W},${H} L0,${H} Z`}
          fill="var(--gd-viz-1)"
          opacity={0.08}
        />
        <path
          d={pathFor(a, W, H, max)}
          fill="none"
          stroke="var(--gd-viz-1)"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={pathFor(b, W, H, max)}
          fill="none"
          stroke="var(--gd-viz-8)"
          strokeWidth={2}
          strokeDasharray="6 4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex justify-between text-xs text-(--gd-fg-color-muted)">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}

export type Kpi = {
  title: string;
  icon: ReactNode;
  value: string;
  unit?: string;
  delta: number;
  bars: number[];
};

/** KPI: strip card with a nested value card (rounded), flat bordered card (sharp). */
export function KpiCard({ kpi }: { kpi: Kpi }) {
  const c = useCtl();
  const body = (
    <div className="flex items-end justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex items-baseline gap-1">
          <Amount value={kpi.value} size={c.compact ? "md" : "lg"} />
          {kpi.unit && (
            <span className="text-sm text-(--gd-fg-color-secondary)">
              {kpi.unit}
            </span>
          )}
        </span>
        <Delta value={kpi.delta} />
      </div>
      <Bars data={kpi.bars} />
    </div>
  );
  return c.style === "rounded" ? (
    <Card variant="strip" title={kpi.title} icon={kpi.icon}>
      {body}
    </Card>
  ) : (
    <Card title={kpi.title} icon={kpi.icon}>
      {body}
    </Card>
  );
}

export const STATUS = {
  Paid: "success",
  Refunded: "danger",
  Pending: "warning",
  Done: "success",
  Failed: "danger",
} as const;

export function StatusBadge({ status }: { status: keyof typeof STATUS }) {
  return (
    <Badge size="20" variant={STATUS[status]} appearance="tinted" bullet>
      {status}
    </Badge>
  );
}

/** Sales split: a segmented bar and a legend on the categorical data tokens (viz.1 to viz.8). */
export const CHANNELS = [
  { name: "Website", pct: 42, color: "var(--gd-viz-1)" },
  { name: "Instagram", pct: 24, color: "var(--gd-viz-2)" },
  { name: "Referral", pct: 16, color: "var(--gd-viz-3)" },
  { name: "Email", pct: 11, color: "var(--gd-viz-4)" },
  { name: "Other", pct: 7, color: "var(--gd-viz-8)" },
];

export function ChannelBar() {
  return (
    <div className="flex flex-col gap-4">
      <div
        role="img"
        aria-label={`Sales by channel: ${CHANNELS.map((c) => `${c.name} ${c.pct}%`).join(", ")}`}
        className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full"
      >
        {CHANNELS.map((c) => (
          <span
            key={c.name}
            className="h-full first:rounded-s-full last:rounded-e-full"
            style={{ width: `${c.pct}%`, background: c.color }}
          />
        ))}
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-x-4 gap-y-2">
        {CHANNELS.map((c) => (
          <li key={c.name} className="flex items-center gap-2 text-sm">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ background: c.color }}
            />
            <span className="min-w-0 flex-1 truncate">{c.name}</span>
            <span className="font-medium tabular-nums">{c.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
