"use client";

import {
  Card,
  CardBento,
  CardFeatured,
  CardGrid,
  CardRow,
  CardSlider,
  CardStrip,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/card.rules.json";
import {
  IconChartBar,
  IconPhoto,
  IconSparkles,
  IconUsers,
} from "@tabler/icons-react";
import { muted, type RulesDoc, RulesSections } from "./primitive-shared";
import { RulesDownload } from "./rules-download";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;

function Story({
  title,
  radius = "standard",
}: {
  title: string;
  radius?: "standard" | "compact";
}) {
  return (
    <Card radius={radius} title={title}>
      <p className="text-sm" style={muted}>
        Surface fill and a soft shadow. No outline stroke.
      </p>
    </Card>
  );
}

export function CardShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          Cards sit on the canvas with an index-1 fill and a shadow. Standard
          corners are 24. Compact rows and side cards are 20. None of the six
          layouts draw a 1 px border.
        </p>
        <RulesDownload component="card" rulesPage={false} />
      </ShowcaseSection>
      <ShowcaseSection title="Uniform grid">
        <CardGrid columns={3}>
          <Story title="Revenue" />
          <Story title="Members" />
          <Story title="Uptime" />
        </CardGrid>
      </ShowcaseSection>
      <ShowcaseSection title="Bento">
        <CardBento>
          <Card title="This week">
            <IconChartBar stroke={1.5} aria-hidden />
            <p className="text-sm" style={muted}>
              The wide cell leads. The others stay equal.
            </p>
          </Card>
          <Story title="Inbox" />
          <Story title="Tasks" />
        </CardBento>
      </ShowcaseSection>
      <ShowcaseSection title="Horizontal strip">
        <p className="mb-3 text-sm" style={muted}>
          Scroll sideways. The next card peeks, and the right edge fades into
          the canvas color.
        </p>
        <CardStrip>
          <Story title="Spring" />
          <Story title="Summer" />
          <Story title="Autumn" />
          <Story title="Winter" />
        </CardStrip>
      </ShowcaseSection>
      <ShowcaseSection title="Slider">
        <CardSlider>
          <Card title="Overview">
            <IconSparkles stroke={1.5} aria-hidden />
            <p className="text-sm" style={muted}>
              Previous and next move one page. Dots show the position.
            </p>
          </Card>
          <Card title="Team">
            <IconUsers stroke={1.5} aria-hidden />
            <p className="text-sm" style={muted}>
              The slide uses the card motion tokens.
            </p>
          </Card>
          <Card title="Gallery">
            <IconPhoto stroke={1.5} aria-hidden />
            <p className="text-sm" style={muted}>
              Reduced motion jumps to the next page.
            </p>
          </Card>
        </CardSlider>
      </ShowcaseSection>
      <ShowcaseSection title="Featured and side list">
        <CardFeatured featured={<Story title="Featured story" />}>
          <Story title="Related" radius="compact" />
          <Story title="Archive" radius="compact" />
        </CardFeatured>
      </ShowcaseSection>
      <ShowcaseSection title="Compact rows">
        <CardRow>
          <Story title="Billing" radius="compact" />
          <Story title="Security" radius="compact" />
        </CardRow>
      </ShowcaseSection>
      <RulesSections id="card" doc={doc} />
    </>
  );
}
