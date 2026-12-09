"use client";

import {
  Button,
  Tooltip,
  TooltipActions,
  TooltipBody,
  TooltipMedia,
  type TooltipPlacement,
  type TooltipSide,
  TooltipTitle,
  type TooltipVariant,
  tooltipStyles,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/tooltip.rules.json";
import {
  IconCopy,
  IconPhoto,
  IconPlayerPlayFilled,
  IconShare,
  IconStar,
  IconTrash,
} from "@tabler/icons-react";
import type { CSSProperties, ReactNode } from "react";
import {
  CodeBlock,
  comp,
  line,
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

function Label({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 text-xs" style={muted}>
      {children}
    </div>
  );
}

/**
 * A tooltip panel rendered in place (no trigger, no positioning) for the
 * anatomy, modes and rules examples. Same classes and tokens as the real one.
 */
function StaticTooltip({
  variant = "plain",
  side = "top",
  arrow = "50%",
  hasArrow = true,
  width,
  children,
}: {
  variant?: TooltipVariant;
  side?: TooltipSide;
  /** Arrow center along the edge (CSS length). */
  arrow?: string;
  hasArrow?: boolean;
  width?: number;
  children: ReactNode;
}) {
  const s = tooltipStyles({ variant });
  const vertical = side === "top" || side === "bottom";
  const at = `calc(${arrow} - var(--gd-tooltip-arrow-size) / 2 - var(--tt-bw))`;
  return (
    <div
      data-tooltip=""
      data-variant={variant}
      data-placement={side}
      // Pictures, not controls: keep the example Buttons out of the Tab order.
      inert
      className={s.root()}
      style={{ position: "relative", width } as CSSProperties}
    >
      {hasArrow && (
        <span
          aria-hidden
          data-tooltip-arrow=""
          data-placement={side}
          className={s.arrow()}
          style={vertical ? { left: at } : { top: at }}
        />
      )}
      {children}
    </div>
  );
}

/** Media placeholder: a 16:9 frame from tooltip.rich.media.* tokens. */
function MediaArt({ kind = "image" }: { kind?: "image" | "video" }) {
  return (
    <div
      className="relative"
      style={{
        aspectRatio: "16 / 9",
        background:
          "linear-gradient(135deg, var(--gd-bg-color-index-2), var(--gd-bg-color-index-4))",
        color: "var(--gd-fg-color-muted)",
      }}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        {kind === "video" ? (
          <>
            <span
              className="flex size-9 items-center justify-center rounded-full"
              style={{
                background: "var(--gd-bg-color-inverse)",
                color: "var(--gd-fg-color-inverse)",
              }}
            >
              <IconPlayerPlayFilled size={16} />
            </span>
            <span
              className="absolute right-2 bottom-2 rounded px-1.5 text-[11px] leading-[18px] font-medium"
              style={{
                background: "var(--gd-bg-color-inverse)",
                color: "var(--gd-fg-color-inverse)",
              }}
            >
              0:12
            </span>
          </>
        ) : (
          <IconPhoto size={28} stroke={1.5} />
        )}
      </div>
    </div>
  );
}

function RichContent({
  media = "image",
  actions = 2,
}: {
  media?: "image" | "video" | null;
  actions?: 0 | 1 | 2;
}) {
  return (
    <>
      {media && (
        <TooltipMedia>
          <MediaArt kind={media} />
        </TooltipMedia>
      )}
      <TooltipTitle>Live scoreboard</TooltipTitle>
      <TooltipBody>
        Pin the board to follow every match of the round in one place.
      </TooltipBody>
      {actions > 0 && (
        <TooltipActions>
          {actions === 2 && (
            <Button variant="secondary" size="32">
              Not now
            </Button>
          )}
          <Button variant="accent" size="32">
            Pin board
          </Button>
        </TooltipActions>
      )}
    </>
  );
}

const ICONS: Array<[TooltipPlacement, string, ReactNode]> = [
  ["top", "Copy link", <IconCopy key="c" size={18} />],
  ["bottom", "Share", <IconShare key="s" size={18} />],
  ["left", "Add to favorites", <IconStar key="f" size={18} />],
  ["right", "Delete", <IconTrash key="d" size={18} />],
];

export function TooltipShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Tooltip, styled only by{" "}
          <code>--gd-tooltip-*</code> variables. {comp("tooltip").notes}{" "}
          Component status: placeholder. Hover or Tab to the triggers below; on
          a touch screen, tap the rich triggers.
        </p>
        <Label>Plain: icon buttons, one placement each</Label>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          {ICONS.map(([placement, text, icon]) => (
            <Tooltip key={text} content={text} placement={placement}>
              <Button variant="secondary" size="36" aria-label={text}>
                {icon}
              </Button>
            </Tooltip>
          ))}
          <Tooltip
            content="Exports the table with the current filters as a CSV file. Large tables can take a minute."
            placement="bottom start"
          >
            <Button variant="secondary" size="36">
              Long text, bottom start
            </Button>
          </Tooltip>
        </div>
        <Label>Rich: media, title, body, actions</Label>
        <div className="flex flex-wrap items-center gap-3">
          <Tooltip variant="rich" content={<RichContent />}>
            <Button variant="secondary" size="36">
              Image + 2 actions
            </Button>
          </Tooltip>
          <Tooltip
            variant="rich"
            placement="bottom start"
            content={<RichContent media="video" actions={1} />}
          >
            <Button variant="secondary" size="36">
              Video, bottom start
            </Button>
          </Tooltip>
          <Tooltip
            variant="rich"
            placement="right"
            content={<RichContent media={null} actions={0} />}
          >
            <Button variant="secondary" size="36">
              Text only, right
            </Button>
          </Tooltip>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Anatomy and placements">
        <p className="mb-4 text-sm" style={muted}>
          Panels rendered in place. The arrow points at the trigger center and
          stays clear of the corners (radius + <code>tooltip.arrow.inset</code>
          ); with start / end alignment it sits near that edge. The panel flips
          to the opposite side when there is no room and shifts to stay{" "}
          <code>tooltip.collision-padding</code> inside the viewport.
        </p>
        <div className="flex flex-wrap items-start gap-8 pl-3">
          <div>
            <Label>Plain · top / bottom / left / right</Label>
            <div className="flex flex-col items-start gap-5">
              <StaticTooltip side="top">Copy link</StaticTooltip>
              <StaticTooltip side="bottom">Copy link</StaticTooltip>
              <StaticTooltip side="left">Copy link</StaticTooltip>
              <StaticTooltip side="right">Copy link</StaticTooltip>
              <StaticTooltip side="top" arrow="16px">
                Top start
              </StaticTooltip>
              <StaticTooltip hasArrow={false}>No arrow</StaticTooltip>
              <StaticTooltip side="bottom" arrow="16px">
                Exports the table with the current filters as a CSV file. Large
                tables can take a minute.
              </StaticTooltip>
            </div>
          </div>
          <div>
            <Label>Rich · image, 2 actions (top)</Label>
            <StaticTooltip variant="rich" side="top">
              <RichContent />
            </StaticTooltip>
          </div>
          <div className="flex flex-col gap-6">
            <div>
              <Label>Rich · video, 1 action (bottom start)</Label>
              <StaticTooltip variant="rich" side="bottom" arrow="26px">
                <RichContent media="video" actions={1} />
              </StaticTooltip>
            </div>
            <div>
              <Label>Rich · text only (right)</Label>
              <StaticTooltip variant="rich" side="right" arrow="28px">
                <RichContent media={null} actions={0} />
              </StaticTooltip>
            </div>
          </div>
        </div>
        <StatesTable id="tooltip" />
      </ShowcaseSection>

      <ModesPreview>
        <div className="flex flex-wrap items-start gap-4">
          <StaticTooltip side="bottom">Copy link</StaticTooltip>
          <StaticTooltip variant="rich" side="left" arrow="28px" width={256}>
            <RichContent media={null} actions={1} />
          </StaticTooltip>
        </div>
      </ModesPreview>

      <StylesTable id="tooltip" />
      <MotionNote>
        Appearance uses <code>tooltip.transition.*</code>: fade and a{" "}
        <code>popover.transition.distance</code> slide from the trigger side,
        enter and exit fast (120 ms), emphasized easing. Reduced motion
        collapses both durations to 0.
      </MotionNote>

      <ShowcaseSection title="Behavior">
        <table className="w-full text-left text-sm">
          <thead>
            <tr style={muted}>
              <th className="py-2 pr-4 font-medium">Event</th>
              <th className="py-2 pr-4 font-medium">Plain</th>
              <th className="py-2 font-medium">Rich</th>
            </tr>
          </thead>
          <tbody className="text-xs">
            {[
              ["Hover", "Opens after 500 ms", "Opens after 300 ms"],
              [
                "Keyboard focus",
                "Opens at once (not after a click)",
                "Opens at once; Tab moves into the panel",
              ],
              [
                "Pointer leaves",
                "Closes after 100 ms; the panel itself is hoverable",
                "Closes 300 ms after leaving trigger and panel (hover bridge over the gap)",
              ],
              [
                "Escape",
                "Closes",
                "Closes; focus returns to the trigger if it was inside",
              ],
              [
                "Blur / press",
                "Closes on blur and when the trigger is pressed",
                "Closes when focus leaves trigger and panel, or on a press outside",
              ],
              [
                "Touch",
                "Not shown",
                "A tap toggles it; a tap outside closes it",
              ],
              [
                "Others",
                "One open at a time; within 500 ms of a close the next opens at once",
                "Same",
              ],
            ].map(([e, p, r]) => (
              <tr key={e} className="border-t align-top" style={line}>
                <td className="py-2 pr-4 font-medium">{e}</td>
                <td className="py-2 pr-4">{p}</td>
                <td className="py-2">{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs" style={muted}>
          Delays are proposals (components.json <code>props.delay</code> /{" "}
          <code>props.closeDelay</code>).
        </p>
      </ShowcaseSection>

      <RulesSections
        id="tooltip"
        doc={doc}
        examples={{
          "tooltip-rich-actions-max": {
            do: (
              <StaticTooltip variant="rich" side="top" width={256}>
                <RichContent media={null} actions={2} />
              </StaticTooltip>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Button, Tooltip, TooltipActions, TooltipBody, TooltipMedia, TooltipTitle } from "@goodlam/react";
// or: import { Tooltip, … } from "@goodlam/react/tooltip";

<Tooltip content="Copy link">
  <Button variant="secondary" aria-label="Copy link"><IconCopy /></Button>
</Tooltip>

<Tooltip
  variant="rich"
  placement="bottom start"
  content={
    <>
      <TooltipMedia><img src="/scoreboard.png" alt="" /></TooltipMedia>
      <TooltipTitle>Live scoreboard</TooltipTitle>
      <TooltipBody>Pin the board to follow every match of the round.</TooltipBody>
      <TooltipActions>
        <Button variant="secondary" size="32">Not now</Button>
        <Button variant="accent" size="32">Pin board</Button>
      </TooltipActions>
    </>
  }
>
  <Button>Scoreboard</Button>
</Tooltip>`}
      />
      <PropsTable
        rows={[
          [
            "variant",
            '"plain" | "rich"',
            '"plain"',
            "Text hint or rich panel.",
          ],
          [
            "content",
            "ReactNode",
            "—",
            "Plain: the text. Rich: TooltipMedia / TooltipTitle / TooltipBody / TooltipActions.",
          ],
          ["children", "ReactElement", "—", "One focusable trigger."],
          [
            "placement",
            '"top" | "bottom" | "left" | "right" (+ " start" / " end")',
            '"top"',
            "Flips and shifts to stay in the viewport.",
          ],
          ["hasArrow", "boolean", "true", "Arrow pointing at the trigger."],
          [
            "delay / closeDelay",
            "number (ms)",
            "plain 500 / 100, rich 300 / 300",
            "Hover delays (proposal).",
          ],
          [
            "maxWidth",
            "number (px)",
            "tokens (256 / 320)",
            "Escape hatch for the max width.",
          ],
          [
            "isOpen / defaultOpen / onOpenChange",
            "boolean / (isOpen) => void",
            "— / false",
            "Controlled or uncontrolled.",
          ],
          ["isDisabled", "boolean", "false", "Never opens."],
          [
            "aria-label",
            "string",
            "—",
            "Rich without a TooltipTitle: names the dialog.",
          ],
        ]}
      />
    </>
  );
}
