import { antiSlop, antiSlopRules } from "@/lib/showcase-data";
import { Badge, ShowcaseSection } from "./ui";

export function AntiSlopShowcase() {
  const rules = antiSlopRules();
  const meta = antiSlop.meta;
  return (
    <ShowcaseSection>
      <p
        className="mb-2 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Catalog status: {meta.status}. Accepted rules are derived from standing
        product decisions. Unconfirmed rules are marked <code>proposal</code>{" "}
        and are not binding until Evgeny confirms them. Rules from the separate
        Antislop product were not copied over.
      </p>
      {meta.notes ? (
        <p
          className="mb-4 text-sm"
          style={{ color: "var(--gd-text-color-secondary)" }}
        >
          {meta.notes}
        </p>
      ) : null}
      <div className="space-y-3">
        {rules.map((rule) => (
          <article
            key={rule.id}
            className="rounded-[var(--gd-radius-8)] p-4"
            style={{ background: "var(--gd-background-color-index-2)" }}
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <code className="text-xs">{rule.id}</code>
              <Badge tone={rule.status === "accepted" ? "ok" : "warn"}>
                {rule.status}
              </Badge>
              <Badge>{rule.severity}</Badge>
              {rule.appliesTo?.map((area) => (
                <Badge key={area}>{area}</Badge>
              ))}
            </div>
            <p className="text-sm">{rule.summary}</p>
            {rule.notes ? (
              <p
                className="mt-2 text-xs"
                style={{ color: "var(--gd-text-color-secondary)" }}
              >
                {rule.notes}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </ShowcaseSection>
  );
}
