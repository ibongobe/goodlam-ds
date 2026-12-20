"use client";

import { Button, List, type ListFade, type ListVariant } from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/list.rules.json";
import { IconInbox, IconSend } from "@tabler/icons-react";
import { useState } from "react";
import { muted, type RulesDoc, RulesSections } from "./primitive-shared";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;

const ITEMS = [
  {
    id: "in",
    label: "Inbox",
    description: "12 new",
    section: "Mail",
    icon: <IconInbox stroke={1.5} />,
  },
  {
    id: "out",
    label: "Sent",
    section: "Mail",
    icon: <IconSend stroke={1.5} />,
  },
  { id: "plan", label: "Roadmap", section: "Work" },
  {
    id: "notes",
    label: "Notes",
    description: "Shared with the team",
    section: "Work",
  },
];

export function ListShowcase() {
  const [items, setItems] = useState(ITEMS);
  const [fade, setFade] = useState<ListFade>("both");
  const [variant, setVariant] = useState<ListVariant>("divided");
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          Lists are stacks of ListItem rows. Scroll fades use the index-1
          surface, so they match light and dark. Divided rows use a hairline.
          Inset lists are a borderless rounded surface.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(["none", "top", "bottom", "both"] as const).map((id) => (
            <Button
              key={id}
              size="28"
              variant={fade === id ? "accent" : "ghost"}
              onPress={() => setFade(id)}
            >
              Fade {id}
            </Button>
          ))}
          {(["plain", "divided", "inset"] as const).map((id) => (
            <Button
              key={id}
              size="28"
              variant={variant === id ? "tinted" : "ghost"}
              onPress={() => setVariant(id)}
            >
              {id}
            </Button>
          ))}
        </div>
      </ShowcaseSection>
      <ShowcaseSection title="Interactive list">
        <div>
          <List
            items={items}
            fade={fade}
            variant={variant}
            emptyTitle="All items archived"
            emptyDescription="Restore the example to try another selection."
            selectable
            bulkActions={(ids) => (
              <Button
                size="28"
                variant="secondary"
                onPress={() =>
                  setItems((prev) =>
                    prev.filter((item) => !ids.includes(item.id)),
                  )
                }
              >
                Archive
              </Button>
            )}
          />
          {items.length !== ITEMS.length && (
            <Button variant="ghost" size="32" onPress={() => setItems(ITEMS)}>
              Restore example
            </Button>
          )}
        </div>
      </ShowcaseSection>
      <ShowcaseSection title="Empty and loading">
        <div className="grid gap-4 md:grid-cols-2">
          <List items={[]} />
          <List items={[]} loading />
        </div>
      </ShowcaseSection>
      <RulesSections id="list" doc={doc} />
    </>
  );
}
