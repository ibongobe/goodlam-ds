"use client";

import { Hotkey } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/hotkey.rules.json";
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
const SIZES = [
  ["24", "40"],
  ["22", "36"],
  ["20", "32"],
  ["18", "28"],
] as const;

function Demo() {
  return (
    <div className="flex flex-col gap-3">
      {SIZES.map(([size, item]) => (
        <div key={size} className="flex items-center gap-4">
          <Hotkey keys={["⌘", "K"]} size={size} />
          <Hotkey keys={["⌘", "⇧", "P"]} size={size} />
          <Hotkey keys={["Ctrl", "Enter"]} size={size} />
          <Hotkey keys={["⌘", "K"]} size={size} isDisabled />
          <span className="text-xs" style={muted}>
            {size} (list item {item})
          </span>
        </div>
      ))}
    </div>
  );
}

export function HotkeyShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Hotkey, styled only by{" "}
          <code>--gd-hotkey-*</code> variables. {comp("hotkey").notes} Component
          status: placeholder.
        </p>
        <Demo />
        <StatesTable id="hotkey" />
      </ShowcaseSection>
      <ModesPreview>
        <Demo />
      </ModesPreview>
      <StylesTable id="hotkey" />
      <MotionNote>
        Plate colors change with <code>hotkey.transition.*</code> (fast,
        standard easing) when the item becomes disabled.
      </MotionNote>
      <RulesSections
        id="hotkey"
        doc={doc}
        examples={{
          "hotkey-plates": { do: <Hotkey keys={["⌘", "K"]} /> },
        }}
      />
      <CodeBlock
        code={`import { Hotkey } from "@goodlam/react";

<Hotkey keys={["⌘", "K"]} />
// inside a menu item the item size applies
<ListItem hotkey={["⌘", "S"]}>Save</ListItem>`}
      />
      <PropsTable
        rows={[
          ["keys", "string[]", "—", "One plate per key."],
          [
            "size",
            '"24" | "22" | "20" | "18"',
            '"22"',
            "Plate height; a ListItem sets it from its size.",
          ],
          ["isDisabled", "boolean", "false", "Disabled colors."],
        ]}
      />
    </>
  );
}
