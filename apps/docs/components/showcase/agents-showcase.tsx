import { Badge, ShowcaseSection } from "./ui";

const BEHAVIOUR = [
  {
    title: "Stop on missing data",
    body: "If a token, component contract, rule, or other fact is not in the source of truth, stop and ask. Do not invent a color, font, spacing, copy, state, or API.",
  },
  {
    title: "Read the JSON first",
    body: "Use tokens.json and the collection files, components.json, rules.json, anti-slop.json, and reasoning.json. CSS and TypeScript in @goodlam/tokens/generated are outputs — regenerate them, do not edit them by hand.",
  },
  {
    title: "Pick tokens by layer",
    body: "Prefer a component token if one exists. Otherwise use a role token. Do not reach into base from a component unless you are authoring a role token.",
  },
  {
    title: "Honour marks",
    body: "draft, questionable, generated, and placeholder-mapped are not invitations to finish the value.",
  },
  {
    title: "proposal is not binding",
    body: "anti-slop and rules with status accepted are binding. Status proposal needs confirmation.",
  },
];

export function AgentsShowcase() {
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Authoritative text lives in the repo-root AGENTS.md. Feedback will use
        GitHub Issue templates in .github/ISSUE_TEMPLATE (bug, component
        request, AI-slop report). The public repo and docs deploy still wait for
        an explicit yes.
      </p>
      <div className="space-y-3">
        {BEHAVIOUR.map((item) => (
          <article
            key={item.title}
            className="rounded-[var(--gd-radius-8)] p-4"
            style={{ background: "var(--gd-background-color-index-2)" }}
          >
            <div className="mb-2">
              <Badge tone="ok">{item.title}</Badge>
            </div>
            <p className="text-sm">{item.body}</p>
          </article>
        ))}
      </div>
    </ShowcaseSection>
  );
}
