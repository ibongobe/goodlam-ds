"use client";

import { Switch } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/switch.rules.json";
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

const ROWS = [
  { id: "sw-notif", text: "Notifications", on: true },
  { id: "sw-sounds", text: "Sounds", on: false },
  { id: "sw-sync", text: "Sync over cellular", on: true, disabled: true },
  { id: "sw-beta", text: "Beta features", on: false, disabled: true },
];

function Demo() {
  return (
    <div className="flex w-[240px] flex-col gap-3">
      {ROWS.map((r) => (
        <div key={r.id} className="flex items-center justify-between gap-4">
          <span
            id={r.id}
            className="text-[13px] leading-5"
            style={{ color: "var(--gd-fg-color-default)" }}
          >
            {r.text}
          </span>
          <Switch
            aria-labelledby={r.id}
            defaultSelected={r.on}
            isDisabled={r.disabled}
          />
        </div>
      ))}
    </div>
  );
}

export function SwitchShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Switch, styled only by{" "}
          <code>--gd-switch-*</code> variables. {comp("switch").notes} Component
          status: placeholder.
        </p>
        <div className="grid max-w-[720px] gap-8 sm:grid-cols-2">
          <Demo />
          <div className="flex flex-col gap-3">
            <div className="text-xs" style={muted}>
              Sizes 16 / 20 / 24 (next to text 11 / 13 / 15)
            </div>
            {(["16", "20", "24"] as const).map((size) => (
              <div key={size} className="flex items-center gap-3">
                <Switch aria-label={`Size ${size} off`} size={size} />
                <Switch
                  aria-label={`Size ${size} on`}
                  size={size}
                  defaultSelected
                />
                <span className="text-xs" style={muted}>
                  {size}
                </span>
              </div>
            ))}
          </div>
        </div>
        <StatesTable id="switch" />
      </ShowcaseSection>
      <ModesPreview>
        <Demo />
      </ModesPreview>
      <ShowcaseSection title="Contrast">
        <p className="text-sm" style={muted}>
          The on track vs page and the thumb vs the on track reach 3:1 in every
          mode. The off track (neutral 150 / dark 750) is about 1.5:1 in base
          light and dark, so the thumb shadow and the row text carry it; high
          contrast uses a darker off track (3.7:1) and the harder theme shadow.
        </p>
      </ShowcaseSection>
      <StylesTable id="switch" />
      <MotionNote>
        The track color uses <code>switch.transition.*</code> (standard easing).
        The thumb slides and stretches while pressed with{" "}
        <code>switch.thumb.*</code> (emphasized easing: movement).
      </MotionNote>
      <RulesSections
        id="switch"
        doc={doc}
        examples={{
          "switch-accessible-name": {
            do: (
              <div className="flex items-center gap-3">
                <span id="ex-dark" className="text-[13px]">
                  Dark mode
                </span>
                <Switch aria-labelledby="ex-dark" />
              </div>
            ),
          },
          "switch-size-follows-text": {
            do: <Switch aria-label="Example" size="20" defaultSelected />,
          },
        }}
      />
      <CodeBlock
        code={`import { Switch } from "@goodlam/react";

<span id="notif">Notifications</span>
<Switch aria-labelledby="notif" defaultSelected />`}
      />
      <PropsTable
        rows={[
          ["size", '"16" | "20" | "24"', '"20"', "Track height (t62u)."],
          [
            "aria-label / aria-labelledby",
            "string",
            "—",
            "Required: the switch has no text.",
          ],
          [
            "isSelected / defaultSelected / onChange",
            "boolean",
            "false",
            "On / off.",
          ],
          ["isDisabled", "boolean", "false", "Disabled."],
        ]}
      />
    </>
  );
}
