"use client";

import {
  Button,
  ListItem,
  Popover,
  PopoverMenu,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  type TabsSize,
  type TabsVariant,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/tabs.rules.json";
import {
  IconArchive,
  IconChevronDown,
  IconStar,
  IconUsers,
} from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { type Key, MenuTrigger } from "react-aria-components";
import {
  CodeBlock,
  comp,
  ModesPreview,
  MotionNote,
  muted,
  PropsTable,
  type RulesDoc,
  RulesSections,
  StatesTable,
  StylesTable,
} from "./primitive-shared";
import { Caption } from "./select-shared";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;
const SIZES: TabsSize[] = ["48", "44", "40", "36", "32", "28"];
const VARIANTS: TabsVariant[] = ["underline", "pills"];

const VIEWS = [
  { id: "selected", label: "Selected", count: 3 },
  { id: "all", label: "All items" },
  { id: "captains", label: "Captains" },
  { id: "subs", label: "Substitutes" },
  { id: "injured", label: "Injured" },
  { id: "archive", label: "Archive" },
  { id: "invited", label: "Invited" },
];

/** Five tabs and a "More" menu with the rest; picking one swaps it into the last place and selects it. */
function WithOverflow({
  variant,
  size = "40",
}: {
  variant: TabsVariant;
  size?: TabsSize;
}) {
  const [shown, setShown] = useState(VIEWS.slice(0, 5));
  const [key, setKey] = useState<Key>("all");
  const rest = VIEWS.filter((v) => !shown.some((s) => s.id === v.id));
  return (
    <Tabs
      variant={variant}
      size={size}
      selectedKey={key}
      onSelectionChange={setKey}
    >
      <TabList
        aria-label="Players"
        items={shown}
        slotAfter={
          <MenuTrigger>
            <Button
              variant="ghost"
              size={size}
              iconAfter={<IconChevronDown stroke={1.5} />}
            >
              More
            </Button>
            <Popover size="36" placement="bottom end">
              <PopoverMenu
                aria-label="More views"
                items={rest}
                onAction={(id) => {
                  const v = VIEWS.find((x) => x.id === id);
                  if (!v) return;
                  setShown([...shown.slice(0, 4), v]);
                  setKey(v.id);
                }}
              >
                {(v) => <ListItem id={v.id}>{v.label}</ListItem>}
              </PopoverMenu>
            </Popover>
          </MenuTrigger>
        }
      >
        {(v) => (
          <Tab id={v.id} count={v.count}>
            {v.label}
          </Tab>
        )}
      </TabList>
      {VIEWS.map((v) => (
        <TabPanel key={v.id} id={v.id} className="pt-4 text-sm">
          <span style={muted}>Panel: {v.label}</span>
        </TabPanel>
      ))}
    </Tabs>
  );
}

function Simple({
  variant = "underline",
  size = "40",
  icons = false,
  selected = "all",
  label,
  hasTrack,
}: {
  variant?: TabsVariant;
  size?: TabsSize;
  icons?: boolean;
  selected?: string;
  label?: string;
  hasTrack?: boolean;
}) {
  return (
    <Tabs
      variant={variant}
      size={size}
      defaultSelectedKey={selected}
      hasTrack={hasTrack}
    >
      <TabList aria-label={label ?? `Players ${variant} ${size}`}>
        <Tab
          id="selected"
          count={3}
          icon={icons ? <IconStar stroke={1.5} /> : undefined}
        >
          Selected
        </Tab>
        <Tab id="all" icon={icons ? <IconUsers stroke={1.5} /> : undefined}>
          All items
        </Tab>
        <Tab
          id="archive"
          icon={icons ? <IconArchive stroke={1.5} /> : undefined}
        >
          Archive
        </Tab>
      </TabList>
    </Tabs>
  );
}

type DemoState = "default" | "hover" | "focus" | "selected" | "disabled";
const STATES: DemoState[] = [
  "default",
  "hover",
  "focus",
  "selected",
  "disabled",
];
const ATTR: Partial<Record<DemoState, string>> = {
  hover: "data-hovered",
  focus: "data-focus-visible",
};

/** One tab group with the first tab forced into a state (screenshots cannot hover). */
function StateDemo({
  variant,
  state,
}: {
  variant: TabsVariant;
  state: DemoState;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const a = ATTR[state];
    const root = ref.current;
    if (!a || !root) return;
    // Re-apply after React re-renders the tab (it owns these attributes).
    const apply = () => {
      const el = root.querySelector('[role="tab"]');
      if (el && el.getAttribute(a) !== "true") el.setAttribute(a, "true");
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(root, { subtree: true, childList: true, attributes: true });
    return () => mo.disconnect();
  }, [state]);
  return (
    <div ref={ref}>
      <Tabs
        variant={variant}
        size="36"
        defaultSelectedKey={state === "selected" ? "selected" : "all"}
      >
        <TabList aria-label={`${variant} ${state}`}>
          <Tab id="selected" count={3} isDisabled={state === "disabled"}>
            Selected
          </Tab>
          <Tab id="all">All items</Tab>
        </TabList>
      </Tabs>
    </div>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="mb-8 flex flex-col gap-4">{children}</div>;
}

export function TabsShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Tabs (hand-written on the
          WAI-ARIA tabs pattern, about 8 kB gzip), styled only by{" "}
          <code>--gd-tabs-*</code> variables; sizes alias{" "}
          <code>--gd-button-size-*</code>. {comp("tabs").notes} Component
          status: placeholder. Click the tabs to see the indicator slide.
        </p>
        <Caption>Underline, size 40: five tabs and a More menu</Caption>
        <div className="mb-8 max-w-[680px]">
          <WithOverflow variant="underline" />
        </div>
        <Caption>Pills, size 36: five tabs and a More menu</Caption>
        <div className="mb-8 max-w-[680px]">
          <WithOverflow variant="pills" size="36" />
        </div>
        <Caption>States (first tab), size 36</Caption>
        <div className="mb-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {VARIANTS.flatMap((v) =>
            STATES.map((st) => (
              <div key={`${v}-${st}`}>
                <Caption>
                  {v} · {st}
                </Caption>
                <StateDemo variant={v} state={st} />
              </div>
            )),
          )}
        </div>
        <Caption>
          Track on (default) and off: <code>hasTrack=&#123;false&#125;</code>
        </Caption>
        <Grid>
          <Simple variant="underline" size="36" label="With track" />
          <Simple
            variant="underline"
            size="36"
            hasTrack={false}
            label="Without track"
          />
        </Grid>
        <Caption>With icons (all tabs or none)</Caption>
        <Grid>
          <Simple variant="underline" icons />
          <Simple variant="pills" icons />
        </Grid>
        <Caption>Sizes 48 / 44 / 40 / 36 / 32 / 28 (the Button sizes)</Caption>
        <div className="mb-4 grid gap-x-8 gap-y-4 lg:grid-cols-2">
          {SIZES.map((s) => (
            <div key={s} className="flex flex-col gap-3">
              <Caption>Size {s}</Caption>
              <Simple variant="underline" size={s} />
              <Simple variant="pills" size={s} />
            </div>
          ))}
        </div>
        <StatesTable id="tabs" />
      </ShowcaseSection>
      <ModesPreview>
        <div className="flex flex-col gap-4">
          <Simple variant="underline" size="36" label="Underline" />
          <Simple variant="pills" size="36" label="Pills" />
          <Simple
            variant="pills"
            size="36"
            selected="selected"
            label="Pills selected"
          />
        </div>
      </ModesPreview>
      <StylesTable id="tabs" />
      <MotionNote>
        The indicator (the 2 px brand line or the dark pill) is one element per
        tab list: it slides from the old tab to the new one with{" "}
        <code>tabs.indicator.transition.*</code> (base 200 ms, emphasized
        easing: it is movement), animating translate and width. Label color,
        fill and overlay use <code>tabs.transition.*</code> (fast 120 ms,
        standard easing). Reduced motion collapses every duration to 0, so the
        indicator jumps.
      </MotionNote>
      <RulesSections
        id="tabs"
        doc={doc}
        examples={{
          "tabs-max-five": {
            do: <WithOverflow variant="underline" size="36" />,
          },
          "tabs-pills-one-dark": { do: <Simple variant="pills" size="36" /> },
          "tabs-track-optional": {
            do: (
              <div
                className="rounded-lg border pt-2"
                style={{ borderColor: "var(--gd-popover-divider-color)" }}
              >
                <Simple
                  variant="underline"
                  size="36"
                  hasTrack={false}
                  label="Card tabs"
                />
              </div>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Tab, TabList, TabPanel, Tabs } from "@goodlam/react/tabs";

<Tabs variant="underline" size="40" defaultSelectedKey="all">
  <TabList aria-label="Players" slotAfter={<MoreMenu />}>
    <Tab id="selected" count={3}>Selected</Tab>
    <Tab id="all">All items</Tab>
  </TabList>
  <TabPanel id="selected">…</TabPanel>
  <TabPanel id="all">…</TabPanel>
</Tabs>`}
      />
      <PropsTable
        rows={[
          [
            "Tabs variant",
            '"underline" | "pills"',
            '"underline"',
            "Underline: text tabs with a brand indicator. Pills: gray tabs, the selected one dark.",
          ],
          [
            "Tabs hasTrack",
            "boolean",
            "true",
            "Underline: the 1 px track under the whole bar (Figma boolean Track). ListPopover / Multiselect: hasTabsTrack.",
          ],
          [
            "Tabs keyboardActivation",
            '"automatic" | "manual"',
            '"automatic"',
            "Automatic: arrows select. Manual: arrows move focus, Enter / Space select.",
          ],
          [
            "Tabs size",
            '"48" | "44" | "40" | "36" | "32" | "28"',
            '"40"',
            "The Button sizes (height, padding, text, icon).",
          ],
          [
            "Tabs selectedKey / defaultSelectedKey / onSelectionChange",
            "Key",
            "—",
            "Controlled or uncontrolled selection (default: the first enabled tab); isDisabled and disabledKeys too.",
          ],
          [
            "TabList aria-label",
            "string",
            "—",
            "Name of the tab group (required unless aria-labelledby).",
          ],
          [
            "TabList slotAfter",
            "ReactNode",
            "—",
            "Right slot for an overflow control (More → ListPopover / menu).",
          ],
          [
            "Tab icon",
            "ReactNode",
            "—",
            "Icon before the label; give all tabs an icon or none.",
          ],
          [
            "Tab count",
            "ReactNode",
            "—",
            "Count Badge after the label (size 20 for 48–40, 16 for 36–28).",
          ],
          [
            "Tab isDisabled",
            "boolean",
            "false",
            "Disabled text; the count dims with tabs.count.opacity.disabled; skipped by the arrow keys.",
          ],
          ["TabPanel id", "Key", "—", "Content of the tab with the same id."],
        ]}
      />
    </>
  );
}
