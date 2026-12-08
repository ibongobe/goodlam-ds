"use client";

import { Label } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/label.rules.json";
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
    <div className="flex flex-col gap-5">
      <Label description="Choose which projects can call Goodlam MCP tools.">
        MCP tool usage
      </Label>
      <Label showDescription={false}>Work email</Label>
      <Label description="Set by your administrator." isDisabled>
        Organization ID
      </Label>
    </div>
  );
}

export function LabelShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Label (RAC Label + Text
          slot=description), styled only by <code>--gd-label-*</code> variables.{" "}
          {comp("label").notes} Component status: placeholder (waiting for
          approval).
        </p>
        <div className="grid max-w-[640px] gap-8 sm:grid-cols-2">
          <Demo />
          <div className="flex flex-col gap-2">
            <div className="text-xs" style={muted}>
              Anatomy: title 13/20 medium · gap 2 · description 11/18
            </div>
            <Label description="Shown on your public profile.">Website</Label>
          </div>
        </div>
        <StatesTable id="label" />
      </ShowcaseSection>
      <ModesPreview>
        <Demo />
      </ModesPreview>
      <StylesTable id="label" />
      <MotionNote>
        The title and description fade their colors with{" "}
        <code>label.transition.*</code> (motion.duration.fast, easing standard)
        when the field becomes disabled or enabled.
      </MotionNote>
      <RulesSections
        id="label"
        doc={doc}
        examples={{
          "label-type-pairing": {
            do: (
              <Label description="Choose which projects can call Goodlam MCP tools.">
                MCP tool usage
              </Label>
            ),
          },
          "label-description-short": {
            do: (
              <Label description="New chats open in this project.">
                Default project
              </Label>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Label } from "@goodlam/react";

<Label description="Choose which projects can call Goodlam MCP tools.">
  MCP tool usage
</Label>

// Without the description (Figma: Description off)
<Label htmlFor="email" showDescription={false}>Work email</Label>

// Inside a RAC field or group it is associated automatically:
// <RadioGroup><Label description="…">Access</Label>…</RadioGroup>`}
      />
      <PropsTable
        rows={[
          [
            "children",
            "ReactNode",
            "—",
            "Title: the name of the field or group (13/20 medium).",
          ],
          [
            "description",
            "ReactNode",
            "—",
            "One line of help under the title (11/18, gray).",
          ],
          [
            "showDescription",
            "boolean",
            "true",
            "Show or hide the description (Evgeny, t62u).",
          ],
          [
            "isDisabled",
            "boolean",
            "false",
            "Disabled colors, together with the disabled field or group.",
          ],
          [
            "htmlFor, id, …",
            "RAC LabelProps",
            "—",
            "Everything else from react-aria-components Label.",
          ],
        ]}
      />
    </>
  );
}
