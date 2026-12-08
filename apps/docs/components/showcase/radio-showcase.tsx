"use client";

import { Radio, RadioGroup } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/radio.rules.json";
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
    <RadioGroup
      label="Access"
      description="Who can open this project."
      defaultValue="team"
    >
      <Radio value="private">Private</Radio>
      <Radio value="team">Team</Radio>
      <Radio value="public">Public</Radio>
      <Radio value="org" isDisabled>
        Organization
      </Radio>
      <Radio value="custom">Custom roles</Radio>
    </RadioGroup>
  );
}

export function RadioShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Radio and RadioGroup, styled only
          by <code>--gd-radio-*</code> variables. {comp("radio").notes}{" "}
          Component status: placeholder.
        </p>
        <div className="grid max-w-[720px] gap-8 sm:grid-cols-2">
          <Demo />
          <div className="flex flex-col gap-3">
            <div className="text-xs" style={muted}>
              Sizes (control tied to text 11 / 13 / 15 → 14 / 16 / 18)
            </div>
            {(["11", "13", "15"] as const).map((size) => (
              <RadioGroup
                key={size}
                label={`${size} px`}
                size={size}
                defaultValue="a"
              >
                <Radio value="a">Option A</Radio>
                <Radio value="b">Option B</Radio>
              </RadioGroup>
            ))}
          </div>
        </div>
        <StatesTable id="radio" />
      </ShowcaseSection>
      <ModesPreview>
        <Demo />
      </ModesPreview>
      <ShowcaseSection title="Contrast">
        <p className="text-sm" style={muted}>
          Selected fill vs page and the white dot vs fill reach 3:1 in every
          mode. The unselected stroke is the TextField stroke (bg.color.index-4,
          Evgeny t70u), below 3:1 in base light and dark; in high contrast it is
          just darker (fg.color.muted) and 1.5 px, and passes. Always show the
          option text next to the control.
        </p>
      </ShowcaseSection>
      <StylesTable id="radio" />
      <MotionNote>
        Colors and the state layer use <code>radio.transition.*</code> (standard
        easing). The white dot pops in with a scale (<code>radio.mark.*</code>,
        emphasized easing). Pressed shrinks the control to{" "}
        <code>motion.scale.pressed</code>.
      </MotionNote>
      <RulesSections
        id="radio"
        doc={doc}
        examples={{
          "radio-size-follows-text": {
            do: (
              <RadioGroup label="Plan" size="13" defaultValue="m">
                <Radio value="m">Monthly</Radio>
                <Radio value="y">Yearly</Radio>
              </RadioGroup>
            ),
          },
          "radio-group-label": {
            do: (
              <RadioGroup label="Access" defaultValue="team">
                <Radio value="private">Private</Radio>
                <Radio value="team">Team</Radio>
              </RadioGroup>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Radio, RadioGroup } from "@goodlam/react";

<RadioGroup label="Access" description="Who can open this project." defaultValue="team">
  <Radio value="private">Private</Radio>
  <Radio value="team">Team</Radio>
  <Radio value="public">Public</Radio>
</RadioGroup>`}
      />
      <PropsTable
        rows={[
          ["children", "ReactNode", "—", "Option text (Figma: Label)."],
          ["value", "string", "—", "Option value (required)."],
          ["size", '"11" | "13" | "15"', '"13"', "Tied to the text (t62u)."],
          ["isDisabled / isInvalid", "boolean", "false", "Disabled / invalid."],
          [
            "RadioGroup label / description / size / orientation / value",
            "—",
            "—",
            "Label on top; size cascades to items.",
          ],
        ]}
      />
    </>
  );
}
