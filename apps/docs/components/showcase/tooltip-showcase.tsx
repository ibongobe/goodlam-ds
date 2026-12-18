"use client";

import { Button, Tooltip, TooltipBody, TooltipTitle } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/tooltip.rules.json";
import { IconInfoCircle, IconKeyboard } from "@tabler/icons-react";
import {
  comp,
  ModesPreview,
  muted,
  type RulesDoc,
  RulesSections,
} from "./primitive-shared";
import { RulesDownload } from "./rules-download";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;
const PLACEMENTS = ["top", "bottom", "left", "right"] as const;

export function TooltipShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          Tooltip explains a control on hover and keyboard focus. Plain is a
          short hint. Rich can hold a title, body, and actions.{" "}
          {comp("tooltip").notes}
        </p>
        <RulesDownload component="tooltip" rulesPage={false} />
      </ShowcaseSection>
      <ShowcaseSection title="Plain placements">
        <div className="flex flex-wrap gap-3">
          {PLACEMENTS.map((placement) => (
            <Tooltip
              key={placement}
              placement={placement}
              content={`Opens on the ${placement} side.`}
            >
              <Button variant="secondary" size="36">
                <IconInfoCircle stroke={1.5} aria-hidden />
                {placement}
              </Button>
            </Tooltip>
          ))}
        </div>
      </ShowcaseSection>
      <ShowcaseSection title="Rich">
        <Tooltip
          variant="rich"
          placement="bottom"
          content={
            <>
              <TooltipTitle>Keyboard shortcut</TooltipTitle>
              <TooltipBody>
                Save the draft from the keyboard without leaving the field.
              </TooltipBody>
            </>
          }
        >
          <Button variant="tinted" size="36">
            <IconKeyboard stroke={1.5} aria-hidden />
            Save draft
          </Button>
        </Tooltip>
      </ShowcaseSection>
      <ModesPreview>
        <Tooltip content="Same hint in both themes.">
          <Button size="32" variant="ghost">
            Hint
          </Button>
        </Tooltip>
      </ModesPreview>
      <RulesSections id="tooltip" doc={doc} />
    </>
  );
}
