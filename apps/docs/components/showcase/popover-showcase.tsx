"use client";

import {
  Button,
  ListPopover,
  ListPopoverContent,
  Popover,
  PopoverDialog,
  PopoverLoading,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/popover.rules.json";
import { DialogTrigger, MenuTrigger } from "react-aria-components";
import { GameMenu, StaticPanel } from "./menu-shared";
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
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;

const PLAYERS = [
  { id: "1", label: "Анна Петрова", description: "Капитан" },
  { id: "2", label: "Борис Смирнов" },
  { id: "3", label: "Вера Ковалёва" },
  { id: "4", label: "Глеб Орлов", description: "Запасной" },
  { id: "5", label: "Дарья Лебедева" },
  { id: "6", label: "Егор Волков" },
];

function Label({ children }: { children: string }) {
  return (
    <div className="mb-2 text-xs" style={muted}>
      {children}
    </div>
  );
}

function EmptyContent() {
  return (
    <div
      className="flex h-24 items-center justify-center rounded-[var(--gd-radius-8)] border border-dashed text-xs"
      style={{
        borderColor: "var(--gd-bg-color-index-4)",
        color: "var(--gd-fg-color-muted)",
      }}
    >
      Slot
    </div>
  );
}

export function PopoverShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Popover (RAC Popover, Menu,
          Dialog, Autocomplete, Tabs), styled only by{" "}
          <code>--gd-popover-*</code> variables. {comp("popover").notes}{" "}
          Component status: placeholder. Panels below are rendered in place; the
          buttons open the real popovers with the enter / exit motion.
        </p>
        <div className="mb-6 flex flex-wrap gap-3">
          <MenuTrigger>
            <Button variant="secondary" size="36">
              Menu
            </Button>
            <Popover size="36" placement="bottom start">
              <GameMenu hovered={false} />
            </Popover>
          </MenuTrigger>
          <DialogTrigger>
            <Button variant="secondary" size="36">
              Players
            </Button>
            <ListPopover
              aria-label="Players"
              items={PLAYERS}
              defaultSelectedKeys={["1", "3"]}
              placement="bottom start"
            />
          </DialogTrigger>
          <DialogTrigger>
            <Button variant="secondary" size="36">
              Empty
            </Button>
            <Popover placement="bottom start">
              <PopoverDialog aria-label="Empty popover">
                <EmptyContent />
              </PopoverDialog>
            </Popover>
          </DialogTrigger>
        </div>
        <div className="flex flex-wrap items-start gap-8">
          <div>
            <Label>List popover (reference, first item hovered)</Label>
            <StaticPanel size="36">
              <GameMenu />
            </StaticPanel>
          </div>
          <div>
            <Label>List popover with search, tabs and footer</Label>
            <StaticPanel size="36" width={288}>
              <ListPopoverContent
                aria-label="Players"
                items={PLAYERS}
                defaultSelectedKeys={["1", "3"]}
              />
            </StaticPanel>
          </div>
          <div className="flex flex-col gap-8">
            <div>
              <Label>Empty with a slot</Label>
              <StaticPanel size="36" width={224}>
                <PopoverDialog aria-label="Empty popover">
                  <EmptyContent />
                </PopoverDialog>
              </StaticPanel>
            </div>
            <div>
              <Label>Loading</Label>
              <StaticPanel size="36" width={224}>
                <PopoverLoading />
              </StaticPanel>
            </div>
          </div>
        </div>
        <div className="mt-8">
          <Label>Sizes 40 / 36 / 32 / 28 (radius 16 / 12 / 12 / 10)</Label>
          <div className="flex flex-wrap items-start gap-6">
            {(["40", "36", "32", "28"] as const).map((size) => (
              <StaticPanel key={size} size={size}>
                <GameMenu hovered={false} />
              </StaticPanel>
            ))}
          </div>
        </div>
        <StatesTable id="popover" />
      </ShowcaseSection>
      <ModesPreview>
        <div className="flex flex-wrap items-start gap-4">
          <StaticPanel size="32">
            <GameMenu />
          </StaticPanel>
        </div>
      </ModesPreview>
      <StylesTable id="popover" />
      <MotionNote>
        Appearance uses <code>popover.transition.*</code>: fade and a{" "}
        <code>size.4</code> slide from the trigger side, enter base (200 ms) and
        exit fast (120 ms), emphasized easing (movement and appearance). Reduced
        motion collapses both durations to 0.
      </MotionNote>
      <ShowcaseSection title="Tabs">
        <p className="text-sm" style={muted}>
          The Selected / All items tabs inside ListPopover are a small RAC Tabs
          block on <code>popover.tabs.*</code> tokens. When the Tabs component
          ships (underline and pill styles), ListPopover renders{" "}
          <code>&lt;Tabs variant=&quot;underline&quot;&gt;</code> instead; its
          props (tab labels, the count Badge, defaultTab) do not change, and the{" "}
          <code>popover.tabs.*</code> tokens are replaced by aliases to the Tabs
          tokens.
        </p>
      </ShowcaseSection>
      <RulesSections
        id="popover"
        doc={doc}
        examples={{
          "popover-loading": {
            do: (
              <StaticPanel size="36" width={224}>
                <PopoverLoading />
              </StaticPanel>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { ListItem, ListPopover, Popover, PopoverDivider, PopoverMenu, PopoverSection } from "@goodlam/react";
import { DialogTrigger, MenuTrigger } from "react-aria-components";

<MenuTrigger>
  <Button>Игра</Button>
  <Popover size="36">
    <PopoverMenu>
      <PopoverSection aria-label="Игра">
        <ListItem>Заявка на игру</ListItem>
        <ListItem>Стартовый состав</ListItem>
      </PopoverSection>
      <PopoverDivider />
      <PopoverSection aria-label="Опасные действия">
        <ListItem variant="danger">Техническое поражение</ListItem>
      </PopoverSection>
    </PopoverMenu>
  </Popover>
</MenuTrigger>

<DialogTrigger>
  <Button>Players</Button>
  <ListPopover aria-label="Players" items={players} defaultSelectedKeys={["1"]} />
</DialogTrigger>`}
      />
      <PropsTable
        rows={[
          [
            "size",
            '"40" | "36" | "32" | "28"',
            '"36"',
            "Item size inside; sets padding, radius, widths, offset.",
          ],
          ["isLoading", "boolean", "false", "Only a centered spinner."],
          [
            "placement / offset / …",
            "RAC Popover",
            "offset from tokens",
            "Positioning (RAC).",
          ],
          [
            "ListPopover items",
            "{ id, label, description?, icon?, hotkey?, isDisabled? }[]",
            "—",
            "Rows with checkboxes.",
          ],
          [
            "ListPopover isSearchable / hasTabs / hasFooter",
            "boolean",
            "true",
            "Search field, tabs, footer count.",
          ],
          [
            "ListPopover footer",
            "(counts) => ReactNode",
            '"{shown} items"',
            "Footer text.",
          ],
        ]}
      />
    </>
  );
}
