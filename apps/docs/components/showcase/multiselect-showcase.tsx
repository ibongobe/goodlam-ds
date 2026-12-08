"use client";

import {
  ListPopoverContent,
  Multiselect,
  type SelectSize,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/multiselect.rules.json";
import { StaticPanel } from "./menu-shared";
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
import {
  Caption,
  ForcedState,
  iconUsers,
  PLAYERS,
  SIZES,
  STATES,
  stateProps,
} from "./select-shared";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;
const PICKED = ["1", "3", "4", "6", "7"];

/** Evgeny's reference (Figma node 113-1598): Label, world-pin icon, "Value, value2, val…", count 12, chevron, helper. */
const REFERENCE = Array.from({ length: 14 }, (_, i) => ({
  id: String(i + 1),
  label: i === 0 ? "Value" : `value${i + 1}`,
}));

function Field({
  size = "40",
  state = "default",
  filled = true,
  label = "Players",
}: {
  size?: SelectSize;
  state?: (typeof STATES)[number];
  filled?: boolean;
  label?: string;
}) {
  return (
    <ForcedState state={state}>
      <Multiselect
        size={size}
        label={label}
        description="Up to 11 players start the game."
        placeholder="Choose players"
        iconBefore={iconUsers}
        items={PLAYERS}
        defaultValue={filled ? PICKED : undefined}
        {...stateProps(state)}
      />
    </ForcedState>
  );
}

function OpenList({
  size = "36" as "40" | "36" | "32" | "28",
  width = 280,
  search = true,
}) {
  return (
    <StaticPanel size={size} width={width}>
      <ListPopoverContent
        aria-label="Players"
        items={PLAYERS}
        defaultSelectedKeys={PICKED}
        isSearchable={search}
        hasTabs={search}
        hasFooter={search}
        size={size}
      />
    </StaticPanel>
  );
}

export function MultiselectShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Multiselect (a RAC Button in a
          DialogTrigger that opens the Goodlam ListPopover), styled only by{" "}
          <code>--gd-select-*</code> variables that alias{" "}
          <code>--gd-text-field-*</code>, the Badge and the Popover tokens.{" "}
          {comp("multiselect").notes} Component status: placeholder.
        </p>
        <Caption>Figma reference (node 113-1598), size 48</Caption>
        <div className="mb-8 w-[240px]" data-reference="">
          <Multiselect
            size="48"
            label="Label"
            description="You are verifying a registered company."
            iconBefore={iconUsers}
            items={REFERENCE}
            defaultValue={REFERENCE.slice(0, 12).map((r) => r.id)}
          />
        </div>
        <div className="mb-8 grid max-w-[560px] gap-6 sm:grid-cols-2">
          <Multiselect
            label="Players"
            placeholder="Choose players"
            iconBefore={iconUsers}
            items={PLAYERS}
            defaultValue={["1", "3"]}
            size="40"
          />
          <Multiselect
            label="Positions"
            placeholder="Choose positions"
            items={PLAYERS.slice(0, 5)}
            isSearchable={false}
            size="40"
          />
        </div>
        <Caption>
          Open: search variant (Selected / All items tabs, footer) and the plain
          variant
        </Caption>
        <div className="mb-8 flex flex-wrap items-start gap-6">
          <div className="flex w-[280px] flex-col gap-1.5">
            <Field size="40" state="open" />
            <OpenList />
          </div>
          <OpenList search={false} width={240} />
        </div>
        <Caption>States, size 48 (placeholder and filled)</Caption>
        <div className="mb-8 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {STATES.flatMap((st) =>
            [false, true].map((filled) => (
              <div key={`${st}-${filled}`}>
                <Caption>
                  {st} · {filled ? "filled" : "placeholder"}
                </Caption>
                <Field size="48" state={st} filled={filled} />
              </div>
            )),
          )}
        </div>
        <Caption>
          Sizes 48 / 44 / 40 / 36 / 32 / 28 (count Badge 18 / 18 / 16 / 16 / 16
          / 14)
        </Caption>
        <div className="grid max-w-[560px] gap-4 sm:grid-cols-2">
          {SIZES.map((s) => (
            <Field key={s} size={s} label={`Size ${s}`} />
          ))}
        </div>
        <StatesTable id="multiselect" />
      </ShowcaseSection>
      <ModesPreview>
        <div className="flex flex-col gap-4">
          <Field size="40" />
          <Field size="40" state="danger" filled={false} />
          <OpenList width={260} />
        </div>
      </ModesPreview>
      <StylesTable id="multiselect" />
      <MotionNote>
        The stroke and the state layer use <code>select.transition.*</code>{" "}
        (fast 120 ms, standard easing); the count Badge enters with{" "}
        <code>badge.transition.*</code>. The chevron turns 180° on open with{" "}
        <code>select.chevron.transition.*</code> (base 200 ms, emphasized
        easing). The popover enters and exits with{" "}
        <code>popover.transition.*</code>. Reduced motion collapses every
        duration to 0.
      </MotionNote>
      <ShowcaseSection title="Tabs">
        <p className="text-sm" style={muted}>
          The Selected / All items tabs are the Goodlam{" "}
          <a href="/docs/tabs">Tabs</a> underline (size 36) inside the
          ListPopover; the indicator slides between them. Multiselect props
          (selectedTabLabel, allTabLabel, defaultTab) did not change.
        </p>
      </ShowcaseSection>
      <RulesSections
        id="multiselect"
        doc={doc}
        examples={{
          "multiselect-count-badge": {
            do: (
              <div className="w-[240px]">
                <Field size="48" />
              </div>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Multiselect } from "@goodlam/react/multiselect";

<Multiselect
  size="48"
  label="Players"
  description="Up to 11 players start the game."
  placeholder="Choose players"
  items={players}
  value={picked}
  onChange={setPicked}
  name="players"
/>`}
      />
      <PropsTable
        rows={[
          [
            "size",
            '"48" | "44" | "40" | "36" | "32" | "28"',
            '"40"',
            "The TextField sizes; the popover rows follow (48/44 → 40, 40/36 → 36, 32, 28).",
          ],
          [
            "items",
            "{ id, label, description?, icon?, slotBefore?, hotkey?, isDisabled? }[]",
            "—",
            "Options (the ListPopover shape).",
          ],
          [
            "value / defaultValue / onChange",
            "Key[]",
            "—",
            "Selected keys in list order.",
          ],
          [
            "isSearchable",
            "boolean",
            "true",
            "Search field, Selected / All items tabs and footer count; false: a plain checkbox list.",
          ],
          [
            "hasTabs / hasFooter",
            "boolean",
            "= isSearchable",
            "Tabs and footer on their own.",
          ],
          [
            "showCount / countLabel",
            "boolean / (n) => string",
            'true / "{n} selected"',
            "Count Badge in the field; the spoken count.",
          ],
          [
            "label / labelDescription / isLabelHidden",
            "ReactNode / boolean",
            "—",
            "The Goodlam Label; hidden keeps the name.",
          ],
          [
            "placeholder",
            "string",
            '"Select"',
            "Shown while nothing is selected.",
          ],
          [
            "description / errorMessage",
            "ReactNode",
            "—",
            "Helper; the error replaces it while isInvalid.",
          ],
          [
            "iconBefore / slotBefore / slotAfter",
            "ReactNode",
            "—",
            "As TextField. The chevron is built in.",
          ],
          [
            "isPending / isSkeleton / isDisabled / isInvalid",
            "boolean",
            "false",
            "Loading, skeleton, disabled, danger.",
          ],
          ["name", "string", "—", "One hidden input per selected key."],
        ]}
      />
    </>
  );
}
