"use client";

import {
  AppShell,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Checkbox,
  Container,
  Grid,
  GridItem,
  type LayoutBreakpoint,
  type LayoutDensity,
  type LayoutStyle,
  PageHeader,
  Select,
  Switch,
  Tab,
  TabList,
  Tabs,
  TextField,
} from "@goodlam/react";
import {
  IconBell,
  IconCash,
  IconChartLine,
  IconCoin,
  IconDownload,
  IconEye,
  IconPercentage,
  IconPlus,
  IconSearch,
  IconSend,
  IconShoppingBag,
  IconUsers,
  IconWallet,
} from "@tabler/icons-react";
import TokenBTC from "@web3icons/react/icons/tokens/TokenBTC";
import TokenETH from "@web3icons/react/icons/tokens/TokenETH";
import TokenSOL from "@web3icons/react/icons/tokens/TokenSOL";
import TokenTON from "@web3icons/react/icons/tokens/TokenTON";
import TokenUSDT from "@web3icons/react/icons/tokens/TokenUSDT";
import type { ReactNode } from "react";
import {
  AppSidebar,
  AppTopBar,
  Bars,
  ChannelBar,
  Delta,
  type Kpi,
  KpiCard,
  LineChart,
  Overflow,
  type ScreenId,
  StatusBadge,
  useCtl,
} from "./layouts-parts";

const I = { size: 16, stroke: 1.75 } as const;

function Range() {
  const c = useCtl();
  return (
    <Tabs variant="pills" size={c.size} defaultSelectedKey="30d">
      <TabList aria-label="Range">
        <Tab id="7d">7D</Tab>
        <Tab id="30d">30D</Tab>
        <Tab id="90d">90D</Tab>
      </TabList>
    </Tabs>
  );
}

function Primary({ children, icon }: { children: string; icon: ReactNode }) {
  const c = useCtl();
  return (
    <Button
      variant="primary"
      size={c.phone ? "48" : c.size}
      shape={c.shape}
      iconBefore={icon}
      fullWidth={c.phone}
    >
      {children}
    </Button>
  );
}

function Secondary({ children, icon }: { children: string; icon?: ReactNode }) {
  const c = useCtl();
  return (
    <Button variant="secondary" size={c.size} shape={c.shape} iconBefore={icon}>
      {children}
    </Button>
  );
}

function Filter({
  label,
  value,
  items,
}: {
  label: string;
  value: string;
  items: string[];
}) {
  const c = useCtl();
  return (
    <Select
      label={label}
      isLabelHidden
      size={c.size}
      slotBefore={
        <span className="text-sm whitespace-nowrap text-(--gd-fg-color-secondary)">
          {label}:
        </span>
      }
      items={items.map((i) => ({ id: i, label: i }))}
      defaultValue={value}
      style={c.phone ? undefined : { width: 240 }}
    />
  );
}

function FilterRow({ children }: { children: ReactNode }) {
  const c = useCtl();
  return (
    <div
      className={`mb-(--gl-gutter) flex gap-2 ${c.phone ? "flex-col" : "flex-wrap items-center"}`}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- Dashboard */

const DASH_KPIS: Kpi[] = [
  {
    title: "Revenue",
    icon: <IconCash {...I} />,
    value: "$48,295.40",
    delta: 12.4,
    bars: [4, 6, 5, 7, 6, 8, 9],
  },
  {
    title: "Orders",
    icon: <IconShoppingBag {...I} />,
    value: "1,284",
    delta: 8.1,
    bars: [5, 4, 6, 6, 7, 6, 8],
  },
  {
    title: "Visitors",
    icon: <IconUsers {...I} />,
    value: "23.9",
    unit: "k",
    delta: 3.6,
    bars: [6, 7, 6, 8, 7, 7, 8],
  },
  {
    title: "Conversion",
    icon: <IconPercentage {...I} />,
    value: "3.42",
    unit: "%",
    delta: -0.4,
    bars: [8, 7, 7, 6, 7, 6, 6],
  },
];

const ORDERS = [
  {
    name: "Mira Chen",
    id: "#3021",
    src: "Instagram",
    amount: "$249.00",
    status: "Paid" as const,
  },
  {
    name: "Leo Park",
    id: "#3020",
    src: "Website",
    amount: "$89.50",
    status: "Pending" as const,
  },
  {
    name: "Ana Ruiz",
    id: "#3019",
    src: "Referral",
    amount: "$412.00",
    status: "Refunded" as const,
  },
  {
    name: "Sam Okafor",
    id: "#3018",
    src: "Website",
    amount: "$64.90",
    status: "Paid" as const,
  },
];

function KpiRow({ kpis }: { kpis: Kpi[] }) {
  return (
    <Grid className="mb-(--gl-gutter)">
      {kpis.map((k) => (
        <GridItem key={k.title} span={{ mobile: 4, tablet: 4, desktop: 3 }}>
          <KpiCard kpi={k} />
        </GridItem>
      ))}
    </Grid>
  );
}

function ViewAll() {
  const c = useCtl();
  return (
    <Button variant="ghost" size={c.phone ? "44" : "28"} shape={c.shape}>
      View all
    </Button>
  );
}

function RecentOrders() {
  return (
    <Card title="Recent orders" actions={<ViewAll />}>
      <ul className="flex flex-col">
        {ORDERS.map((o) => (
          <li
            key={o.id}
            className="flex items-center gap-3 border-b border-(--gd-layout-divider-color) py-2 last:border-0"
          >
            <Avatar size="32" type="text" name={o.name} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{o.name}</div>
              <div className="truncate text-xs text-(--gd-fg-color-secondary)">
                {o.id} · {o.src}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-medium tabular-nums">
                {o.amount}
              </span>
              <StatusBadge status={o.status} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DashboardScreen() {
  const c = useCtl();
  const sharp = c.style === "sharp";
  return (
    <Container>
      <PageHeader
        title={sharp ? "Store health" : "Dashboard"}
        breadcrumbs={
          sharp
            ? [{ label: "overview", href: "#" }, { label: "production" }]
            : undefined
        }
        badges={
          sharp ? (
            <Badge size="20" variant="success" appearance="tinted" bullet>
              Live
            </Badge>
          ) : undefined
        }
        meta={
          sharp ? (
            <>
              <Avatar size="20" type="text" name="Mira Chen" /> Owned by Mira
              Chen · updated 2 min ago
            </>
          ) : undefined
        }
        actions={
          <>
            {!sharp && (
              <Button
                variant="secondary"
                size={c.size}
                shape={c.shape}
                aria-label="Notifications"
                iconBefore={<IconBell />}
              />
            )}
            <Range />
            <Secondary icon={<IconDownload />}>Export</Secondary>
          </>
        }
        compactActions={
          <>
            {!c.phone && <Range />}
            <Overflow items={["Export", "Notifications"]} />
          </>
        }
        primaryAction={<Primary icon={<IconPlus />}>Add product</Primary>}
      />
      {c.phone && (
        <div className="mb-(--gl-gutter) [&_[role=tablist]]:w-full [&_[role=tab]]:flex-1">
          {sharp ? (
            <Tabs variant="pills" size="44" defaultSelectedKey="overview">
              <TabList aria-label="Sections">
                <Tab id="overview">Overview</Tab>
                <Tab id="orders">Orders</Tab>
                <Tab id="traffic">Traffic</Tab>
              </TabList>
            </Tabs>
          ) : (
            <Range />
          )}
        </div>
      )}
      {sharp && (
        <FilterRow>
          <Filter
            label="Environment"
            value="Production"
            items={["Production", "Staging"]}
          />
          <Filter label="Region" value="EU" items={["EU", "US", "APAC"]} />
        </FilterRow>
      )}
      <KpiRow kpis={DASH_KPIS} />
      <Grid>
        <GridItem span={{ wide: 8 }}>
          <Card
            title="Revenue"
            icon={<IconChartLine {...I} />}
            actions={
              <Badge
                size="20"
                variant="neutral"
                appearance="tinted"
                bullet={false}
              >
                Last 30 days
              </Badge>
            }
          >
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold tabular-nums">
                $48,295
              </span>
              <Delta value={12.4} />
            </div>
            <LineChart
              a={[12, 18, 15, 22, 19, 27, 24, 31, 29, 35, 33, 40]}
              b={[10, 13, 14, 16, 18, 19, 21, 22, 24, 25, 27, 28]}
              labels={
                c.phone
                  ? ["Nov 8", "Nov 22", "Dec 8"]
                  : [
                      "Nov 8",
                      "Nov 13",
                      "Nov 18",
                      "Nov 23",
                      "Nov 28",
                      "Dec 3",
                      "Dec 8",
                    ]
              }
            />
          </Card>
          <Card title="Sales by channel" className="mt-(--gl-gutter)">
            <ChannelBar />
          </Card>
        </GridItem>
        <GridItem span={{ wide: 4 }}>
          {/* Side stack: one column next to the chart from 1280, a pair below it from 768. */}
          <div
            className="grid items-start gap-(--gl-gutter)"
            style={{ gridTemplateColumns: c.phone || c.xl ? "1fr" : "1fr 1fr" }}
          >
            <Card title="Visitors" icon={<IconEye {...I} />}>
              <div className="flex items-end justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-semibold tabular-nums">
                    23,912
                  </span>
                  <Delta value={3.6} />
                </div>
                <Bars
                  data={[3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10]}
                  width={120}
                  height={40}
                />
              </div>
            </Card>
            <RecentOrders />
          </div>
        </GridItem>
      </Grid>
    </Container>
  );
}

/* ---------------------------------------------------------------- Kanban */

type Task = {
  title: string;
  tag: string;
  tagVariant: "blue" | "violet" | "warning" | "danger" | "neutral";
  people: string[];
  done?: boolean;
};
const COLUMNS: { id: string; title: string; tasks: Task[] }[] = [
  {
    id: "backlog",
    title: "Backlog",
    tasks: [
      {
        title: "Pricing page copy",
        tag: "Content",
        tagVariant: "violet",
        people: ["Ana Ruiz"],
      },
      {
        title: "Referral emails",
        tag: "Growth",
        tagVariant: "blue",
        people: ["Leo Park", "Mira Chen"],
      },
      {
        title: "Refund flow audit",
        tag: "Risk",
        tagVariant: "warning",
        people: ["Sam Okafor"],
      },
    ],
  },
  {
    id: "progress",
    title: "In progress",
    tasks: [
      {
        title: "Checkout redesign",
        tag: "Design",
        tagVariant: "violet",
        people: ["Mira Chen", "Ana Ruiz", "Leo Park"],
      },
      {
        title: "Payments webhook retries",
        tag: "Bug",
        tagVariant: "danger",
        people: ["Sam Okafor"],
      },
    ],
  },
  {
    id: "review",
    title: "Review",
    tasks: [
      {
        title: "Onboarding checklist",
        tag: "Product",
        tagVariant: "blue",
        people: ["Leo Park"],
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    tasks: [
      {
        title: "Launch analytics events",
        tag: "Data",
        tagVariant: "neutral",
        people: ["Ana Ruiz"],
        done: true,
      },
      {
        title: "Brand assets",
        tag: "Design",
        tagVariant: "violet",
        people: ["Mira Chen"],
        done: true,
      },
    ],
  },
];

function KanbanScreen() {
  const c = useCtl();
  const sharp = c.style === "sharp";
  return (
    <Container width="full" className="flex min-h-full flex-col">
      <PageHeader
        title="Product launch"
        breadcrumbs={
          sharp
            ? [{ label: "projects", href: "#" }, { label: "launch-q1" }]
            : undefined
        }
        badges={
          <Badge size="20" variant="warning" appearance="tinted" bullet>
            At risk
          </Badge>
        }
        meta={
          <>
            <AvatarGroup size="20" max={3} aria-label="Team">
              <Avatar type="text" name="Mira Chen" />
              <Avatar type="text" name="Leo Park" />
              <Avatar type="text" name="Ana Ruiz" />
            </AvatarGroup>
            8 tasks · due Dec 18
          </>
        }
        actions={
          <>
            <TextField
              label="Search tasks"
              isLabelHidden
              placeholder="Search tasks"
              size={c.size}
              iconBefore={<IconSearch />}
              style={{ width: 224 }}
            />
            <Secondary>Share</Secondary>
          </>
        }
        compactActions={<Overflow items={["Search", "Share", "Filters"]} />}
        primaryAction={<Primary icon={<IconPlus />}>New task</Primary>}
      />
      {sharp && !c.phone && (
        <FilterRow>
          <Filter label="Assignee" value="Anyone" items={["Anyone", "Me"]} />
          <Filter label="Label" value="All" items={["All", "Design", "Bug"]} />
        </FilterRow>
      )}
      <ul
        aria-label="Board"
        className="-mx-(--gl-page-px) flex flex-1 snap-x snap-mandatory scroll-px-(--gl-page-px) gap-(--gl-gutter) overflow-x-auto px-(--gl-page-px) pb-2"
      >
        {COLUMNS.map((col) => (
          <li
            key={col.id}
            className={`flex shrink-0 snap-start flex-col ${c.phone ? "w-[85%]" : "min-w-68 flex-1"}`}
          >
            <Card
              variant="strip"
              title={`${col.title} · ${col.tasks.length}`}
              actions={
                <Button
                  variant="ghost"
                  size={c.phone ? "44" : "28"}
                  shape={c.shape}
                  aria-label={`Add task to ${col.title}`}
                  iconBefore={<IconPlus />}
                />
              }
            >
              <ul className="flex flex-col">
                {col.tasks.map((t) => (
                  <li
                    key={t.title}
                    className="flex flex-col gap-2 border-b border-(--gd-layout-divider-color) py-2.5 first:pt-0 last:border-0 last:pb-0"
                  >
                    <Checkbox
                      size={c.compact ? "13" : "15"}
                      defaultSelected={t.done}
                    >
                      <span
                        className={
                          t.done
                            ? "text-(--gd-fg-color-secondary) line-through"
                            : ""
                        }
                      >
                        {t.title}
                      </span>
                    </Checkbox>
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        size="20"
                        variant={t.tagVariant}
                        appearance="tinted"
                        bullet={false}
                      >
                        {t.tag}
                      </Badge>
                      <AvatarGroup size="20" max={3} aria-label="Assignees">
                        {t.people.map((p) => (
                          <Avatar key={p} type="text" name={p} />
                        ))}
                      </AvatarGroup>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
  );
}

/* ---------------------------------------------------------------- Finance */

const FIN_KPIS: Kpi[] = [
  {
    title: "Total balance",
    icon: <IconWallet {...I} />,
    value: "$128,450.32",
    delta: 6.2,
    bars: [5, 6, 6, 7, 7, 8, 9],
  },
  {
    title: "Cash (USD)",
    icon: <IconCash {...I} />,
    value: "$42,180.00",
    delta: 1.8,
    bars: [6, 6, 7, 6, 7, 7, 7],
  },
  {
    title: "Crypto",
    icon: <IconCoin {...I} />,
    value: "$86,270.32",
    delta: 9.4,
    bars: [4, 5, 7, 6, 8, 7, 9],
  },
  {
    title: "Spent this month",
    icon: <IconShoppingBag {...I} />,
    value: "$6,412.90",
    delta: -4.1,
    bars: [8, 7, 8, 6, 7, 5, 6],
  },
];

const ASSETS = [
  {
    name: "Bitcoin",
    sym: "BTC",
    icon: <TokenBTC variant="background" />,
    amount: "0.8421",
    value: "$58,940.12",
    delta: 4.2,
  },
  {
    name: "Ethereum",
    sym: "ETH",
    icon: <TokenETH variant="background" />,
    amount: "5.130",
    value: "$18,620.40",
    delta: 2.7,
  },
  {
    name: "Solana",
    sym: "SOL",
    icon: <TokenSOL variant="background" />,
    amount: "31.20",
    value: "$5,412.00",
    delta: -1.3,
  },
  {
    name: "Toncoin",
    sym: "TON",
    icon: <TokenTON variant="background" />,
    amount: "410.0",
    value: "$2,297.80",
    delta: 0.6,
  },
  {
    name: "Tether",
    sym: "USDT",
    icon: <TokenUSDT variant="background" />,
    amount: "1,000.00",
    value: "$1,000.00",
    delta: 0,
  },
];

const TXS = [
  {
    date: "Dec 8, 14:20",
    who: "Figma",
    cat: "Software",
    amount: "−$45.00",
    status: "Done" as const,
  },
  {
    date: "Dec 8, 09:02",
    who: "Bought BTC",
    cat: "Crypto",
    amount: "−$2,000.00",
    status: "Pending" as const,
  },
  {
    date: "Dec 7, 18:45",
    who: "Acme Ltd",
    cat: "Salary",
    amount: "+$8,400.00",
    status: "Done" as const,
  },
  {
    date: "Dec 6, 12:10",
    who: "Aeroflot",
    cat: "Travel",
    amount: "−$612.30",
    status: "Failed" as const,
  },
  {
    date: "Dec 5, 20:31",
    who: "Sent to Leo Park",
    cat: "Transfer",
    amount: "−$150.00",
    status: "Done" as const,
  },
];

const amountColor = (a: string) =>
  a.startsWith("+") ? "var(--gd-status-success-foreground)" : undefined;

function Transactions() {
  const c = useCtl();
  const th =
    "px-3 py-2 text-start text-xs font-medium text-(--gd-fg-color-secondary)";
  return (
    <Card
      title="Transactions"
      actions={
        !c.phone && (
          <Select
            label="Type"
            isLabelHidden
            size={c.compact ? "28" : "32"}
            items={[
              { id: "all", label: "All types" },
              { id: "in", label: "Income" },
              { id: "out", label: "Spending" },
            ]}
            defaultValue="all"
            className="w-36"
          />
        )
      }
    >
      <TextField
        label="Search transactions"
        isLabelHidden
        placeholder="Search transactions"
        size={c.size}
        iconBefore={<IconSearch />}
      />
      {c.phone ? (
        <ul className="flex flex-col">
          {TXS.map((t) => (
            <li
              key={t.date + t.who}
              className="flex min-h-14 items-center gap-3 border-b border-(--gd-layout-divider-color) py-2 last:border-0"
            >
              <Avatar size="32" type="text" name={t.who} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{t.who}</div>
                <div className="truncate text-xs text-(--gd-fg-color-secondary)">
                  {t.date} · {t.cat}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span
                  className="text-sm font-medium tabular-nums"
                  style={{ color: amountColor(t.amount) }}
                >
                  {t.amount}
                </span>
                <StatusBadge status={t.status} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="-mx-(--gl-card-p) overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-(--gd-layout-divider-color)">
                <th className={`${th} ps-(--gl-card-p)`}>Date</th>
                <th className={th}>Description</th>
                <th className={th}>Category</th>
                <th className={th}>Status</th>
                <th className={`${th} pe-(--gl-card-p) text-end`}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {TXS.map((t) => (
                <tr
                  key={t.date + t.who}
                  className="border-b border-(--gd-layout-divider-color) last:border-0"
                >
                  <td
                    className={`whitespace-nowrap px-3 ps-(--gl-card-p) text-(--gd-fg-color-secondary) ${c.compact ? "py-1.5" : "py-2.5"}`}
                  >
                    {t.date}
                  </td>
                  <td className="px-3">
                    <span className="flex items-center gap-2">
                      <Avatar size="24" type="text" name={t.who} />
                      {t.who}
                    </span>
                  </td>
                  <td className="px-3">
                    <Badge
                      size="20"
                      variant="neutral"
                      appearance="tinted"
                      bullet={false}
                    >
                      {t.cat}
                    </Badge>
                  </td>
                  <td className="px-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td
                    className="px-3 pe-(--gl-card-p) text-end font-medium whitespace-nowrap tabular-nums"
                    style={{ color: amountColor(t.amount) }}
                  >
                    {t.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function SmallSwitch() {
  const c = useCtl();
  return (
    <Switch size={c.phone ? "24" : "16"} aria-label="Hide small balances" />
  );
}

function Assets() {
  return (
    <Card
      title="Assets"
      actions={
        <span className="flex items-center gap-2 text-xs text-(--gd-fg-color-secondary)">
          Hide small
          <SmallSwitch />
        </span>
      }
    >
      <ul className="flex flex-col">
        {ASSETS.map((a) => (
          <li
            key={a.sym}
            className="flex min-h-12 items-center gap-3 border-b border-(--gd-layout-divider-color) py-2 last:border-0"
          >
            <Avatar size="32" type="crypto" name={a.name} icon={a.icon} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{a.name}</div>
              <div className="truncate text-xs text-(--gd-fg-color-secondary)">
                {a.amount} {a.sym}
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-sm font-medium tabular-nums">
                {a.value}
              </span>
              <Delta value={a.delta} label="24h" />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function FinanceScreen() {
  const c = useCtl();
  const sharp = c.style === "sharp";
  return (
    <Container>
      <PageHeader
        title="Wallet"
        breadcrumbs={
          sharp
            ? [{ label: "accounts", href: "#" }, { label: "main-wallet" }]
            : undefined
        }
        badges={
          <Badge size="20" variant="success" appearance="tinted" bullet>
            Verified
          </Badge>
        }
        meta={sharp ? <>Updated Dec 8, 16:40 (UTC+3)</> : undefined}
        actions={
          <>
            <Range />
            <Secondary icon={<IconDownload />}>Statement</Secondary>
          </>
        }
        compactActions={
          <>
            {!c.phone && <Range />}
            <Overflow items={["Statement", "Add funds"]} />
          </>
        }
        primaryAction={<Primary icon={<IconSend />}>Send money</Primary>}
      />
      <KpiRow kpis={FIN_KPIS} />
      <Grid>
        <GridItem span={{ tablet: 8, desktop: 7, wide: 8 }}>
          <Transactions />
        </GridItem>
        <GridItem span={{ tablet: 8, desktop: 5, wide: 4 }}>
          <Assets />
        </GridItem>
      </Grid>
    </Container>
  );
}

/* ---------------------------------------------------------------- App */

const TITLES: Record<ScreenId, string> = {
  kanban: "Product launch",
  dashboard: "Dashboard",
  finance: "Wallet",
};
const ACTIONS: Record<ScreenId, [string, ReactNode]> = {
  kanban: ["New task", <IconPlus key="i" />],
  dashboard: ["Add product", <IconPlus key="i" />],
  finance: ["Send money", <IconSend key="i" />],
};

export function LayoutScreen({
  screen,
  layoutStyle,
  density,
  breakpoint,
}: {
  screen: ScreenId;
  layoutStyle: LayoutStyle;
  density: LayoutDensity;
  breakpoint?: LayoutBreakpoint;
}) {
  const [label, icon] = ACTIONS[screen];
  const title =
    screen === "dashboard" && layoutStyle === "sharp"
      ? "Store health"
      : TITLES[screen];
  return (
    <AppShell
      layoutStyle={layoutStyle}
      density={density}
      breakpoint={breakpoint}
      sidebar={<AppSidebar active={screen} />}
      topBar={<AppTopBar title={title} />}
      mobileAction={<Primary icon={icon}>{label}</Primary>}
    >
      {screen === "kanban" ? (
        <KanbanScreen />
      ) : screen === "dashboard" ? (
        <DashboardScreen />
      ) : (
        <FinanceScreen />
      )}
    </AppShell>
  );
}
