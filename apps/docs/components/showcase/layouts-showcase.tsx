"use client";

import {
  type LayoutDensity,
  type LayoutStyle,
  Tab,
  TabList,
  Tabs,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/layout.rules.json";
import { type Key, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ScreenId } from "./layouts-parts";
import { LayoutScreen } from "./layouts-screens";
import { RulesDownload } from "./rules-download";
import { Badge, ShowcaseSection } from "./ui";

type Device = "desktop" | "tablet" | "mobile";
const DEVICES: Record<Device, { w: number; h: number; label: string }> = {
  desktop: { w: 1280, h: 860, label: "Desktop 1280" },
  tablet: { w: 900, h: 860, label: "Tablet 900" },
  mobile: { w: 390, h: 844, label: "Mobile 390" },
};

const muted = { color: "var(--gd-fg-color-secondary)" };
const line = { borderColor: "var(--gd-bg-color-index-4)" };

function Switcher<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium" style={muted}>
        {label}
      </span>
      <Tabs
        variant="pills"
        size="32"
        selectedKey={value}
        onSelectionChange={(k: Key) => onChange(k as T)}
      >
        <TabList aria-label={label}>
          {options.map(([id, text]) => (
            <Tab key={id} id={id}>
              {text}
            </Tab>
          ))}
        </TabList>
      </Tabs>
    </div>
  );
}

/** Fixed-size device frame, scaled down to the column width. */
function Preview({
  device,
  fit,
  children,
}: {
  device: Device;
  fit: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const { w, h } = DEVICES[device];
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setAvail(e?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = fit && avail ? Math.min(1, avail / w) : 1;
  return (
    <div ref={ref} className="w-full">
      <div style={{ height: h * scale, width: w * scale }} className="mx-auto">
        <div
          data-layout-preview={device}
          className="not-prose overflow-hidden rounded-[var(--gd-radius-12)]"
          style={{
            boxShadow: "0 0 0 1px var(--gd-bg-color-index-4)",
            width: w,
            height: h,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

type Rule = {
  id: string;
  class: string;
  status: string;
  summary: string;
};

export function LayoutsShowcase() {
  const [style, setStyle] = useState<LayoutStyle>("rounded");
  const [density, setDensity] = useState<LayoutDensity>("standard");
  const [screen, setScreen] = useState<ScreenId>("dashboard");
  const [device, setDevice] = useState<Device>("desktop");
  const [fit, setFit] = useState(true);
  const [bare, setBare] = useState(false);

  // Query params for links and screenshots: ?style=sharp&density=compact&screen=finance&device=mobile&fit=0&bare=1
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const pick = <T extends string>(
      k: string,
      allowed: T[],
      set: (v: T) => void,
    ) => {
      const v = q.get(k) as T | null;
      if (v && allowed.includes(v)) set(v);
    };
    pick("style", ["rounded", "sharp"], setStyle);
    pick("density", ["standard", "compact"], setDensity);
    pick("screen", ["kanban", "dashboard", "finance"], setScreen);
    pick("device", ["desktop", "tablet", "mobile"], setDevice);
    if (q.get("fit") === "0") setFit(false);
    if (q.get("bare") === "1") setBare(true);
  }, []);

  const preview = (
    <Preview device={device} fit={fit}>
      <LayoutScreen
        key={`${device}-${style}`}
        screen={screen}
        layoutStyle={style}
        density={density}
      />
    </Preview>
  );
  if (bare) return <div className="gd-showcase">{preview}</div>;

  const rules = (rulesDoc as { groupRules?: Rule[] }).groupRules ?? [];
  const L =
    (
      rulesDoc as {
        layout?: Record<string, { value: number | string; token?: string }>;
      }
    ).layout ?? {};
  const val = (k: string) => String(L[k]?.value ?? "—");

  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          Three app screens built only from <code>@goodlam/react</code>{" "}
          components and the layout parts (AppShell, Sidebar, TopBar,
          PageHeader, Card, Container, Grid). Style and density are layout
          settings: they switch <code>--gd-layout-*</code> tokens through the
          AppShell, never per component. Theme and high contrast come from the
          toolbar above. The preview is a real AppShell at the device width: it
          measures its own width, so the sidebar, header, grid and lists change
          exactly as they would in the app. Accepted (t73u): compact controls
          are 32, boards scroll sideways on phones, content is at most 1536
          wide, and sharp-style buttons are Rounded in Figma. Every other layout
          token and rule is a proposal.
        </p>
        <div className="mb-4 flex flex-wrap gap-4">
          <Switcher
            label="Screen"
            value={screen}
            onChange={setScreen}
            options={[
              ["kanban", "Kanban"],
              ["dashboard", "Dashboard"],
              ["finance", "Finance"],
            ]}
          />
          <Switcher
            label="Style"
            value={style}
            onChange={setStyle}
            options={[
              ["rounded", "Rounded"],
              ["sharp", "Sharp"],
            ]}
          />
          <Switcher
            label="Density"
            value={density}
            onChange={setDensity}
            options={[
              ["standard", "Standard"],
              ["compact", "Compact"],
            ]}
          />
          <Switcher
            label="Device"
            value={device}
            onChange={setDevice}
            options={[
              ["desktop", "Desktop"],
              ["tablet", "Tablet"],
              ["mobile", "Mobile"],
            ]}
          />
        </div>
        {preview}
      </ShowcaseSection>

      <RulesDownload component="layout" rulesHref="#rules" />

      <ShowcaseSection title="Responsive tiers">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b text-start" style={line}>
                {[
                  "Tier",
                  "Shell width",
                  "Columns",
                  "Gutter std / compact",
                  "Sidebar",
                  "Header",
                  "Controls",
                ].map((h) => (
                  <th
                    key={h}
                    className="py-2 pe-4 text-start font-medium"
                    style={muted}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                [
                  "Mobile",
                  `< ${val("breakpointTablet")}`,
                  val("columnsMobile"),
                  `${val("gutterStandardMobile")} / ${val("gutterCompactMobile")}`,
                  "Off-canvas drawer from the top bar",
                  "Top bar 56; primary action pinned at the bottom (48)",
                  `${val("touchTarget")} (density ignored)`,
                ],
                [
                  "Tablet",
                  `${val("breakpointTablet")}–${Number(val("breakpointDesktop")) - 1}`,
                  val("columnsTablet"),
                  `${val("gutterStandardTablet")} / ${val("gutterCompactTablet")}`,
                  `Icon rail ${val("sidebarRailStandard")} (compact ${val("sidebarRailCompact")})`,
                  "Secondary actions in an overflow menu",
                  `${val("controlStandard")} / ${val("controlCompact")}`,
                ],
                [
                  "Desktop",
                  `≥ ${val("breakpointDesktop")}`,
                  val("columnsDesktop"),
                  `${val("gutterStandardDesktop")} / ${val("gutterCompactDesktop")}`,
                  `Expanded ${val("sidebarExpanded")}, collapsible to the rail`,
                  "All actions inline",
                  `${val("controlStandard")} / ${val("controlCompact")}`,
                ],
                [
                  "Wide",
                  `≥ ${val("breakpointWide")}`,
                  val("columnsDesktop"),
                  `${val("gutterStandardDesktop")} / ${val("gutterCompactDesktop")}`,
                  "Expanded",
                  "All actions inline; chart 8 + side 4",
                  `${val("controlStandard")} / ${val("controlCompact")}`,
                ],
              ].map((r) => (
                <tr key={r[0]} className="border-b" style={line}>
                  {r.map((cell, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed table
                    <td key={i} className="py-2 pe-4 align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Status and data tokens (proposal, t73u)">
        <p className="mb-4 text-sm" style={muted}>
          Dedicated tokens for statuses (
          <code>--gd-status-&lt;kind&gt;-foreground</code>,{" "}
          <code>-background</code>, <code>-solid</code>) and a categorical
          palette for charts (<code>--gd-viz-1</code> to <code>--gd-viz-8</code>
          ). They follow light, dark and high contrast; text reaches 4.5:1 (7:1
          in high contrast), marks and series 3:1 (4.5:1). Never rely on color
          alone: label series and statuses with text. In the light themes viz.3
          (orange) and viz.6 (yellow) use clean saturated steps that are below
          3:1 on the surface (t76u); pair them with a label, a direct value or a
          pattern.
        </p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
          {(["success", "warning", "danger", "info", "neutral"] as const).map(
            (k) => (
              <div
                key={k}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
                style={{
                  background: `var(--gd-status-${k}-background)`,
                  color: `var(--gd-status-${k}-foreground)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ background: `var(--gd-status-${k}-solid)` }}
                />
                status.{k}
              </div>
            ),
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="flex items-center gap-2 text-sm">
              <span
                aria-hidden="true"
                className="size-6 rounded-md"
                style={{ background: `var(--gd-viz-${n})` }}
              />
              viz.{n}
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Imports and sizes (gzip, React Aria included)">
        <p className="mb-4 text-sm" style={muted}>
          Every part has its own entry point and size limit; the bundler drops
          the parts you do not import (checked by{" "}
          <code>pnpm --filter @goodlam/react size:treeshake</code>). AppShell
          includes the phone drawer (React Aria Modal and Dialog) and the
          default TopBar, so it contains a Button.
        </p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b" style={line}>
              <th className="py-2 pe-4 text-start font-medium" style={muted}>
                Import
              </th>
              <th className="py-2 pe-4 text-start font-medium" style={muted}>
                Measured
              </th>
              <th className="py-2 text-start font-medium" style={muted}>
                Limit
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ["@goodlam/react/app-shell", "35.4 kB", "37 kB"],
              ["@goodlam/react/sidebar", "23.0 kB", "24 kB"],
              ["@goodlam/react/top-bar", "21.4 kB", "22 kB"],
              ["@goodlam/react/page-header", "0.8 kB", "1 kB"],
              ["@goodlam/react/card", "0.6 kB", "1 kB"],
              ["@goodlam/react/grid", "0.7 kB", "1 kB"],
              ["@goodlam/react/layout (all parts)", "38.2 kB", "39 kB"],
            ].map((r) => (
              <tr key={r[0]} className="border-b" style={line}>
                <td className="py-2 pe-4">
                  <code>{r[0]}</code>
                </td>
                <td className="py-2 pe-4">{r[1]}</td>
                <td className="py-2">{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ShowcaseSection>

      <ShowcaseSection title="Rules">
        <div id="rules" className="flex flex-col divide-y" style={line}>
          {rules.map((r) => (
            <div key={r.id} className="flex flex-col gap-1 py-3" style={line}>
              <div className="flex flex-wrap items-center gap-2">
                <code className="text-sm font-semibold">{r.id}</code>
                <Badge tone={r.class === "STRICT" ? "warn" : "default"}>
                  {r.class}
                </Badge>
                <Badge>{r.status}</Badge>
              </div>
              <p className="text-sm" style={muted}>
                {r.summary}
              </p>
            </div>
          ))}
        </div>
      </ShowcaseSection>
    </>
  );
}
