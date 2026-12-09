"use client";

import { Avatar, Badge, ListItem, PopoverMenu } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/list-item.rules.json";
import {
  IconCopy,
  IconLink,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";
import { SHOW_HOVER, StaticPanel } from "./menu-shared";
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

function Anatomy() {
  return (
    <StaticPanel size="36" width={320}>
      <PopoverMenu
        aria-label="Anatomy"
        selectionMode="multiple"
        defaultSelectedKeys={["full"]}
      >
        <ListItem
          id="full"
          className={SHOW_HOVER}
          icon={<IconSettings stroke={1.5} />}
          slotBefore={<Avatar name="Anna" size="20" />}
          description="Gray description line"
          slotAfter={
            <Badge size="16" bullet={false}>
              3
            </Badge>
          }
          hotkey={["⌘", ","]}
          hasChevron
        >
          Every part on
        </ListItem>
        <ListItem id="plain" hasCheckbox={false}>
          Text only
        </ListItem>
        <ListItem
          id="dis"
          icon={<IconLink stroke={1.5} />}
          hotkey={["⌘", "L"]}
          isDisabled
        >
          Disabled
        </ListItem>
      </PopoverMenu>
    </StaticPanel>
  );
}

function Actions() {
  return (
    <StaticPanel size="36" width={260}>
      <PopoverMenu aria-label="Actions">
        <ListItem
          id="copy"
          icon={<IconCopy stroke={1.5} />}
          hotkey={["⌘", "C"]}
        >
          Copy
        </ListItem>
        <ListItem id="link" icon={<IconLink stroke={1.5} />} hasChevron>
          Share
        </ListItem>
        <ListItem id="del" icon={<IconTrash stroke={1.5} />} variant="danger">
          Delete
        </ListItem>
      </PopoverMenu>
    </StaticPanel>
  );
}

export function ListItemShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> ListItem (RAC MenuItem), styled
          only by <code>--gd-list-item-*</code> variables.{" "}
          {comp("list-item").notes} Component status: placeholder. Hover or use
          the arrow keys; the first row is shown hovered.
        </p>
        <div className="flex flex-wrap items-start gap-8">
          <Anatomy />
          <Actions />
        </div>
        <div className="mt-8 mb-2 text-xs" style={muted}>
          Sizes 40 / 36 / 32 / 28 (proposal; default 36)
        </div>
        <div className="flex flex-wrap items-start gap-6">
          {(["40", "36", "32", "28"] as const).map((size) => (
            <StaticPanel key={size} size={size} width={240}>
              <PopoverMenu aria-label={`Size ${size}`}>
                <ListItem
                  id="a"
                  icon={<IconSettings stroke={1.5} />}
                  hotkey={["⌘", ","]}
                  description={size === "28" ? undefined : "Description"}
                >
                  {`Size ${size}`}
                </ListItem>
                <ListItem
                  id="b"
                  icon={<IconTrash stroke={1.5} />}
                  variant="danger"
                >
                  Delete
                </ListItem>
              </PopoverMenu>
            </StaticPanel>
          ))}
        </div>
        <StatesTable id="list-item" />
      </ShowcaseSection>
      <ModesPreview>
        <Actions />
      </ModesPreview>
      <StylesTable id="list-item" />
      <MotionNote>
        The highlight, text and icon colors change with{" "}
        <code>list-item.transition.*</code> (fast, standard easing: color and
        state).
      </MotionNote>
      <RulesSections id="list-item" doc={doc} examples={{}} />
      <CodeBlock
        code={`import { ListItem, Popover, PopoverMenu } from "@goodlam/react";
import { MenuTrigger } from "react-aria-components";

<MenuTrigger>
  <Button>Actions</Button>
  <Popover size="36">
    <PopoverMenu>
      <ListItem icon={<IconCopy stroke={1.5} />} hotkey={["⌘", "C"]}>Copy</ListItem>
      <ListItem variant="danger">Delete</ListItem>
    </PopoverMenu>
  </Popover>
</MenuTrigger>`}
      />
      <PropsTable
        rows={[
          [
            "children",
            "ReactNode",
            "—",
            "Item text (textValue for typeahead when not a string).",
          ],
          ["description", "ReactNode", "—", "Gray line under the text."],
          ["icon", "ReactNode", "—", "Leading decorative icon."],
          [
            "slotBefore / slotAfter",
            "ReactNode",
            "—",
            "Slots around the text.",
          ],
          [
            "hotkey",
            "string[]",
            "—",
            "Shortcut plates (Hotkey at the item size).",
          ],
          [
            "hasChevron",
            "boolean",
            "false (true with a submenu)",
            "Trailing chevron-right.",
          ],
          [
            "hasCheckbox",
            "boolean",
            "true with multiple selection",
            "Checkbox box at the start.",
          ],
          [
            "variant",
            '"default" | "danger"',
            '"default"',
            "Danger: destructive actions after a divider.",
          ],
          [
            "size",
            '"40" | "36" | "32" | "28"',
            '"36"',
            "Inside a Popover the popover size applies.",
          ],
          [
            "isDisabled",
            "boolean",
            "false",
            "Muted and skipped by arrow keys.",
          ],
        ]}
      />
    </>
  );
}
