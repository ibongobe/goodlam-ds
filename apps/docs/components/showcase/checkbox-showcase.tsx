"use client";

import { Checkbox, CheckboxGroup } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/checkbox.rules.json";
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

function Demo() {
  return (
    <CheckboxGroup
      label="Notifications"
      description="Choose which channels we use."
      defaultValue={["email"]}
    >
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="push">Push</Checkbox>
      <Checkbox value="sms">SMS</Checkbox>
      <Checkbox value="slack" isDisabled>
        Slack
      </Checkbox>
      <Checkbox value="all" isIndeterminate>
        Select all
      </Checkbox>
    </CheckboxGroup>
  );
}

export function CheckboxShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Checkbox and CheckboxGroup,
          styled only by <code>--gd-checkbox-*</code> variables.{" "}
          {comp("checkbox").notes} Component status: placeholder.
        </p>
        <div className="grid max-w-[720px] gap-8 sm:grid-cols-2">
          <Demo />
          <div className="flex flex-col gap-3">
            <div className="text-xs" style={muted}>
              Sizes (control tied to text 11 / 13 / 15 → 14 / 16 / 18)
            </div>
            {(["11", "13", "15"] as const).map((size) => (
              <Checkbox key={size} size={size} defaultSelected>
                {size} px text
              </Checkbox>
            ))}
            <Checkbox isInvalid defaultSelected>
              Accept the terms
            </Checkbox>
          </div>
        </div>
        <StatesTable id="checkbox" />
      </ShowcaseSection>
      <ModesPreview>
        <Demo />
      </ModesPreview>
      <ShowcaseSection title="Contrast">
        <p className="text-sm" style={muted}>
          Selected fill vs page and white mark vs fill reach 3:1 in every mode.
          The unselected stroke is the TextField stroke (bg.color.index-4,
          Evgeny t70u): 1.2:1 in light and 1.4:1 in dark, below the 3:1 non-text
          requirement. In high contrast the stroke is just darker
          (fg.color.muted) and 1.5 px: 7.8:1 and 8.4:1. Always show the item
          text next to the control.
        </p>
      </ShowcaseSection>
      <StylesTable id="checkbox" />
      <MotionNote>
        Colors and the state layer use <code>checkbox.transition.*</code>{" "}
        (motion.duration.fast, standard easing). The check mark draws with
        stroke-dashoffset and the indeterminate dash uses{" "}
        <code>checkbox.mark.*</code> (duration base, emphasized easing). Pressed
        shrinks the control to <code>motion.scale.pressed</code> (0.92).
      </MotionNote>
      <RulesSections
        id="checkbox"
        doc={doc}
        examples={{
          "checkbox-size-follows-text": {
            do: <Checkbox size="13">Email me updates</Checkbox>,
          },
          "checkbox-group-label": {
            do: (
              <CheckboxGroup label="Access" defaultValue={["read"]}>
                <Checkbox value="read">Read</Checkbox>
                <Checkbox value="write">Write</Checkbox>
              </CheckboxGroup>
            ),
          },
          "checkbox-indeterminate-parent": {
            do: (
              <Checkbox isIndeterminate defaultSelected>
                Select all
              </Checkbox>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Checkbox, CheckboxGroup } from "@goodlam/react";

<CheckboxGroup label="Notifications" description="Choose which channels we use.">
  <Checkbox value="email">Email</Checkbox>
  <Checkbox value="push">Push</Checkbox>
  <Checkbox value="all" isIndeterminate>Select all</Checkbox>
</CheckboxGroup>`}
      />
      <PropsTable
        rows={[
          ["children", "ReactNode", "—", "Item text (Figma: Label)."],
          ["size", '"11" | "13" | "15"', '"13"', "Tied to the text (t62u)."],
          ["isSelected / defaultSelected", "boolean", "—", "Checked."],
          ["isIndeterminate", "boolean", "false", "Dash mark (t62u)."],
          ["isDisabled / isInvalid", "boolean", "false", "Disabled / invalid."],
          [
            "CheckboxGroup label / description / size / orientation",
            "—",
            "—",
            "Label on top; size cascades to items.",
          ],
        ]}
      />
    </>
  );
}
