"use client";

import {
  popoverStyles,
  Select,
  SelectOption,
  type SelectSize,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/select.rules.json";
import { ListBox } from "react-aria-components";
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
  COUNTRIES,
  ForcedState,
  iconWorld,
  SIZES,
  STATES,
  stateProps,
} from "./select-shared";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;

/** The open list rendered in place (screenshots): a RAC ListBox of SelectOption rows in a static popover panel. */
function OpenList({
  size = "36",
  indicator = "checkmark",
  width = 240,
}: {
  size?: "40" | "36" | "32" | "28";
  indicator?: "checkmark" | "none";
  width?: number;
}) {
  return (
    <StaticPanel size={size} width={width}>
      <ListBox
        aria-label="Country"
        selectionMode="single"
        defaultSelectedKeys={["kz"]}
        items={COUNTRIES}
        className={popoverStyles().menu()}
      >
        {(it) => (
          <SelectOption
            id={it.id}
            isDisabled={it.isDisabled}
            hasCheckmark={indicator === "checkmark"}
          >
            {it.label}
          </SelectOption>
        )}
      </ListBox>
    </StaticPanel>
  );
}

function Field({
  size = "40",
  state = "default",
  filled = true,
  label = "Country",
}: {
  size?: SelectSize;
  state?: (typeof STATES)[number];
  filled?: boolean;
  label?: string;
}) {
  return (
    <ForcedState state={state}>
      <Select
        size={size}
        label={label}
        description="Where the company is registered."
        placeholder="Choose a country"
        iconBefore={iconWorld}
        items={COUNTRIES}
        defaultValue={filled ? "kz" : undefined}
        {...stateProps(state)}
      />
    </ForcedState>
  );
}

export function SelectShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Select (RAC Select + ListBox in
          the Goodlam Popover), styled only by <code>--gd-select-*</code>{" "}
          variables that alias <code>--gd-text-field-*</code>.{" "}
          {comp("select").notes} Component status: placeholder.
        </p>
        <div className="mb-8 grid max-w-[560px] gap-6 sm:grid-cols-2">
          <Select
            label="Country"
            description="Where the company is registered."
            placeholder="Choose a country"
            iconBefore={iconWorld}
            items={COUNTRIES}
            size="48"
          />
          <Select
            label="Country"
            placeholder="Choose a country"
            items={COUNTRIES}
            indicator="none"
            defaultValue="am"
            size="40"
          />
        </div>
        <Caption>
          Open list (size 40 field → 36 rows): checkmark (default) and plain
        </Caption>
        <div className="mb-8 flex flex-wrap items-start gap-6">
          <div className="flex w-[240px] flex-col gap-1.5">
            <Field size="40" state="open" />
            <OpenList size="36" />
          </div>
          <OpenList size="36" indicator="none" />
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
          Sizes 48 / 44 / 40 / 36 / 32 / 28 (the TextField sizes)
        </Caption>
        <div className="grid max-w-[560px] gap-4 sm:grid-cols-2">
          {SIZES.map((s) => (
            <Field key={s} size={s} label={`Size ${s}`} />
          ))}
        </div>
        <StatesTable id="select" />
      </ShowcaseSection>
      <ModesPreview>
        <div className="flex flex-col gap-4">
          <Field size="40" />
          <Field size="40" state="danger" filled={false} />
          <OpenList size="36" width={260} />
        </div>
      </ModesPreview>
      <StylesTable id="select" />
      <MotionNote>
        The stroke and the state layer use <code>select.transition.*</code>{" "}
        (fast 120 ms, standard easing). The chevron turns 180° on open with{" "}
        <code>select.chevron.transition.*</code> (base 200 ms, emphasized
        easing: it is movement). The popover enters and exits with{" "}
        <code>popover.transition.*</code>. Reduced motion collapses every
        duration to 0.
      </MotionNote>
      <RulesSections
        id="select"
        doc={doc}
        examples={{
          "select-indicator": { do: <OpenList size="36" /> },
        }}
      />
      <CodeBlock
        code={`import { Select } from "@goodlam/react/select";

<Select
  size="40"
  label="Country"
  description="Where the company is registered."
  placeholder="Choose a country"
  items={[{ id: "ru", label: "Russia" }, { id: "kz", label: "Kazakhstan" }]}
  onChange={(key) => setCountry(key)}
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
            "{ id, label, description?, icon?, slotBefore?, slotAfter?, isDisabled?, variant? }[]",
            "—",
            "Options; or children (SelectOption, SelectSection).",
          ],
          [
            "value / defaultValue / onChange",
            "Key | null",
            "—",
            "Selected key (RAC Select).",
          ],
          [
            "indicator",
            '"checkmark" | "none"',
            '"checkmark"',
            "Trailing checkmark on the selected option, or plain rows.",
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
          [
            "name / isRequired / …",
            "RAC Select",
            "—",
            "Forms and validation (hidden native select).",
          ],
        ]}
      />
    </>
  );
}
