import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import {
  AppShell,
  breakpointForWidth,
  Card,
  Grid,
  GridItem,
  LAYOUT_BREAKPOINTS,
  LAYOUT_CONTROL_SIZE,
  LAYOUT_GRID_COLUMNS,
  LAYOUT_MOBILE_ACTION_SIZE,
  LAYOUT_TOUCH_CONTROL_SIZE,
  type LayoutBreakpoint,
  layoutVars,
  PageHeader,
  resolveSpan,
  Sidebar,
  SidebarItem,
  SidebarSection,
  useLayout,
} from "./layout";

const tokens = (file: string) =>
  JSON.parse(
    readFileSync(
      resolve(process.cwd(), "../spec/examples/tokens", file),
      "utf8",
    ),
  );
const base = tokens("base.tokens.json");
const comp = tokens("components.tokens.json");
const ref = (alias: string) =>
  alias
    .replace(/[{}]/g, "")
    .split(".")
    .reduce(
      (o: Record<string, unknown>, k) => o[k] as Record<string, unknown>,
      {
        ...base,
        ...comp,
      } as Record<string, unknown>,
    ) as { $value: unknown };
const px = (alias: string): number => {
  let val: unknown = alias;
  for (let i = 0; i < 5 && typeof val === "string"; i++) val = ref(val).$value;
  return typeof val === "object" && val
    ? Number((val as { value: number }).value)
    : Number(val);
};

function Nav() {
  return (
    <Sidebar
      header={<span>Oxtra</span>}
      footer={<SidebarItem>Settings</SidebarItem>}
    >
      <SidebarSection title="Main menu">
        <SidebarItem isActive count={12}>
          Dashboard
        </SidebarItem>
        <SidebarItem>Orders</SidebarItem>
      </SidebarSection>
    </Sidebar>
  );
}

function Probe() {
  const l = useLayout();
  return (
    <output data-testid="probe">{`${l.breakpoint} ${l.controlSize} ${l.buttonShape}`}</output>
  );
}

function shell(
  breakpoint: LayoutBreakpoint,
  extra: Record<string, unknown> = {},
) {
  return render(
    <AppShell breakpoint={breakpoint} sidebar={<Nav />} {...extra}>
      <PageHeader
        title="Dashboard"
        actions={<button type="button">Export</button>}
        compactActions={<button type="button">More</button>}
        primaryAction={<button type="button">Add product</button>}
      />
      <Probe />
    </AppShell>,
  );
}

describe("layout tokens and constants", () => {
  it("breakpoints equal the layout.breakpoint.* tokens", () => {
    const b = comp.layout.breakpoint;
    expect(LAYOUT_BREAKPOINTS.tablet).toBe(px(b.tablet.$value));
    expect(LAYOUT_BREAKPOINTS.desktop).toBe(px(b.desktop.$value));
    expect(LAYOUT_BREAKPOINTS.wide).toBe(px(b.wide.$value));
    expect(LAYOUT_BREAKPOINTS.mobileWide).toBe(px(b["mobile-wide"].$value));
  });
  it("grid columns and control sizes equal the tokens", () => {
    const g = comp.layout.grid.columns;
    expect(LAYOUT_GRID_COLUMNS.mobile).toBe(px(g.mobile.$value));
    expect(LAYOUT_GRID_COLUMNS.tablet).toBe(px(g.tablet.$value));
    expect(LAYOUT_GRID_COLUMNS.desktop).toBe(px(g.desktop.$value));
    const d = comp.layout.density;
    expect(Number(LAYOUT_CONTROL_SIZE.standard)).toBe(
      px(d.standard["control-size"].$value),
    );
    expect(Number(LAYOUT_CONTROL_SIZE.compact)).toBe(
      px(d.compact["control-size"].$value),
    );
    expect(Number(LAYOUT_TOUCH_CONTROL_SIZE)).toBe(
      px(comp.layout["touch-target"].min.$value),
    );
    expect(Number(LAYOUT_MOBILE_ACTION_SIZE)).toBe(
      px(comp.layout["mobile-action"]["control-size"].$value),
    );
  });
  it("maps widths to breakpoints", () => {
    expect(breakpointForWidth(390)).toBe("mobile");
    expect(breakpointForWidth(767)).toBe("mobile");
    expect(breakpointForWidth(768)).toBe("tablet");
    expect(breakpointForWidth(1024)).toBe("desktop");
    expect(breakpointForWidth(1440)).toBe("wide");
  });
  it("style and density pick only layout tokens; sharp overrides control radius", () => {
    const r = layoutVars("rounded", "standard", "desktop");
    expect(r["--gl-panel-r"]).toBe(
      "var(--gd-layout-style-rounded-panel-radius)",
    );
    expect(r["--gl-gutter"]).toBe(
      "var(--gd-layout-density-standard-gutter-desktop)",
    );
    expect(r["--gd-text-field-size-40-border-radius"]).toBeUndefined();
    const s = layoutVars("sharp", "compact", "tablet");
    expect(s["--gl-gutter"]).toBe(
      "var(--gd-layout-density-compact-gutter-tablet)",
    );
    expect(s["--gd-text-field-size-40-border-radius"]).toBe(
      "var(--gd-layout-style-sharp-control-radius)",
    );
    expect(s["--gd-button-size-32-rounded-border-radius"]).toBe(
      "var(--gd-layout-style-sharp-control-radius)",
    );
    const m = layoutVars("rounded", "compact", "mobile");
    expect(m["--gl-panel-r"]).toBe("0px");
    expect(m["--gl-nav-h"]).toBe("var(--gd-layout-touch-target-min)");
    for (const value of Object.values(s))
      expect(value).toMatch(/^var\(--gd-layout-/);
  });
  it("resolves grid spans from the closest smaller breakpoint", () => {
    expect(resolveSpan({ mobile: 4, desktop: 3 }, "tablet")).toBe(4);
    expect(resolveSpan({ mobile: 4, desktop: 3 }, "wide")).toBe(3);
    expect(resolveSpan(6, "mobile")).toBe(6);
    expect(resolveSpan(undefined, "desktop")).toBeUndefined();
  });
});

describe("rail search (t73u, proposal)", () => {
  const search = <input aria-label="Search the store" />;
  it("rail: the search field is hidden and a Search icon button expands the sidebar and focuses the field", async () => {
    const { container } = render(
      <AppShell
        breakpoint="tablet"
        sidebar={
          <Sidebar header={<span>Oxtra</span>} search={search}>
            <SidebarSection>
              <SidebarItem>Orders</SidebarItem>
            </SidebarSection>
          </Sidebar>
        }
      >
        <p>content</p>
      </AppShell>,
    );
    expect(screen.queryByLabelText("Search the store")).toBeNull();
    const btn = screen.getByRole("button", { name: "Search" });
    await act(async () => {
      fireEvent.click(btn);
    });
    expect(container.querySelector("aside[data-collapsed]")).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByLabelText("Search the store"),
    );
  });
  it("expanded: no Search icon button, the field is shown", () => {
    render(
      <AppShell breakpoint="desktop" sidebar={<Sidebar search={search} />}>
        <p>content</p>
      </AppShell>,
    );
    expect(screen.queryByRole("button", { name: "Search" })).toBeNull();
    expect(screen.getByLabelText("Search the store")).toBeTruthy();
  });
});

describe("per-part entry points (t73u)", () => {
  it("every part is importable from its own module and is the same object as in the barrel", async () => {
    const parts = [
      ["./app-shell", "AppShell"],
      ["./sidebar", "Sidebar"],
      ["./top-bar", "TopBar"],
      ["./page-header", "PageHeader"],
      ["./card", "Card"],
      ["./grid", "Grid"],
    ] as const;
    const barrel = (await import("./layout")) as Record<string, unknown>;
    for (const [path, name] of parts) {
      const mod = (await import(/* @vite-ignore */ path)) as Record<
        string,
        unknown
      >;
      expect(mod[name]).toBe(barrel[name]);
    }
  });
});

describe("AppShell", () => {
  it("desktop: expanded sidebar, collapse to the rail with the toggle", () => {
    const { container } = shell("desktop");
    const aside = container.querySelector("aside") as HTMLElement;
    expect(aside.style.width).toBe("var(--gd-layout-sidebar-width-expanded)");
    const toggle = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle);
    expect(aside.style.width).toBe("var(--gl-rail-w)");
    expect(
      screen.getByRole("button", { name: "Expand sidebar" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("button", { name: /Dashboard, 12/ }),
    ).toHaveAttribute("aria-current", "page");
  });
  it("tablet: icon rail by default, captions kept for screen readers", () => {
    const { container } = shell("tablet");
    expect((container.querySelector("aside") as HTMLElement).style.width).toBe(
      "var(--gl-rail-w)",
    );
    expect(screen.getByText("Main menu")).toHaveClass("sr-only");
    expect(screen.getByRole("button", { name: "More" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Export" })).toBeNull();
  });
  it("mobile: no inline sidebar, top bar menu opens the drawer, navigation closes it", async () => {
    const { container } = shell("mobile", {
      mobileAction: <button type="button">Add product</button>,
    });
    expect(container.querySelector("aside")).toBeNull();
    expect(screen.getByTestId("probe")).toHaveTextContent("mobile 44 pill");
    expect(screen.getAllByRole("button", { name: "Add product" })).toHaveLength(
      1,
    );
    const menu = screen.getByRole("button", { name: "Open navigation" });
    await act(async () => fireEvent.click(menu));
    const dialog = await screen.findByRole("dialog", { name: "Navigation" });
    expect(dialog).toBeInTheDocument();
    expect(container.contains(dialog)).toBe(true);
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: /Orders/ })),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("density and style flow to useLayout()", () => {
    render(
      <AppShell breakpoint="wide" density="compact" layoutStyle="sharp">
        <Probe />
      </AppShell>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("wide 32 rounded");
  });
  it("page header adapts: overflow below 1024, no breadcrumbs or primary on phones", () => {
    const header = (bp: LayoutBreakpoint) =>
      render(
        <AppShell breakpoint={bp}>
          <PageHeader
            title="Wallet"
            breadcrumbs={[{ label: "accounts", href: "#" }, { label: "main" }]}
            actions={<button type="button">Export</button>}
            compactActions={<button type="button">More</button>}
            primaryAction={<button type="button">Send</button>}
          />
        </AppShell>,
      );
    const names = (bp: LayoutBreakpoint) => {
      const { container, unmount } = header(bp);
      const out = [
        ...[...container.querySelectorAll("button")].map((b) => b.textContent),
        container.querySelector('nav[aria-label="Breadcrumb"]') ? "crumbs" : "",
      ].join(" ");
      unmount();
      return out;
    };
    expect(names("desktop")).toBe("Export Send crumbs");
    expect(names("tablet")).toBe("More Send crumbs");
    // The empty name is the top bar menu button (icon only).
    expect(names("mobile")).toBe(" More ");
  });
  it("grid items clamp to the columns of the breakpoint", () => {
    const { container } = render(
      <AppShell breakpoint="mobile">
        <Grid>
          <GridItem span={{ mobile: 4, desktop: 3 }}>A</GridItem>
          <GridItem span={8}>B</GridItem>
          <GridItem>C</GridItem>
        </Grid>
      </AppShell>,
    );
    const items = container.querySelectorAll(".grid > div");
    expect((items[0] as HTMLElement).style.gridColumn).toContain("span 4");
    expect((items[1] as HTMLElement).style.gridColumn).toContain("span 4");
    expect((items[2] as HTMLElement).style.gridColumn).toBe("1 / -1");
  });
  it("has no axe violations (desktop shell with cards)", async () => {
    const { container } = render(
      <AppShell breakpoint="desktop" sidebar={<Nav />}>
        <PageHeader
          title="Dashboard"
          breadcrumbs={[{ label: "Home", href: "#" }, { label: "Dashboard" }]}
        />
        <Card title="Revenue">42</Card>
        <Card variant="strip" title="Visitors">
          1,204
        </Card>
      </AppShell>,
    );
    const result = await axe.run(container, {
      rules: { region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});
