import { IconDownload } from "@tabler/icons-react";

const link =
  "inline-flex items-center gap-2 rounded-[var(--gd-radius-10)] px-3 py-2 text-sm font-semibold";

/** Prominent download bar for the agent rules (served from /rules/*). */
export function RulesDownload({
  rulesPage = true,
  component = "button",
  rulesHref = "/docs/button-rules",
}: {
  rulesPage?: boolean;
  /** Component id: serves /rules/<id>.rules.md and .json. */
  component?: string;
  /** Page with all rules and their Do / Don't examples. */
  rulesHref?: string;
}) {
  return (
    <div
      className="gd-showcase mt-4 flex flex-wrap items-center gap-3 rounded-[var(--gd-radius-12)] border p-4"
      style={{ borderColor: "var(--gd-bg-color-index-4)" }}
    >
      <div className="mr-auto text-sm">
        <div className="font-semibold">Rules for agents</div>
        <div style={{ color: "var(--gd-fg-color-secondary)" }}>
          Placement rules: allowed, forbidden (STRICT) and anti-patterns. Give
          the .md to your coding agent; the JSON is its machine mirror for MCP.
        </div>
      </div>
      <a
        href={`/rules/${component}.rules.md`}
        download={`${component}.rules.md`}
        className={link}
        style={{
          background: "var(--gd-button-accent-background-color-default)",
          color: "var(--gd-button-accent-foreground-color-default)",
        }}
      >
        <IconDownload stroke={1.5} size={16} aria-hidden /> Download rules for
        agents (.md)
      </a>
      <a
        href={`/rules/${component}.rules.json`}
        download={`${component}.rules.json`}
        className={link}
        style={{
          background: "var(--gd-button-tinted-background-color-default)",
          color: "var(--gd-button-tinted-foreground-color-default)",
        }}
      >
        <IconDownload stroke={1.5} size={16} aria-hidden /> Rules JSON
      </a>
      <a
        href={`/rules/${component}.styles.json`}
        download={`${component}.styles.json`}
        className={link}
        style={{
          background: "var(--gd-button-secondary-background-color-default)",
          color: "var(--gd-button-secondary-foreground-color-default)",
        }}
      >
        <IconDownload stroke={1.5} size={16} aria-hidden /> Styles JSON
      </a>
      {rulesPage ? (
        <a href={rulesHref} className="text-sm font-medium underline">
          All rules with Do / Don&apos;t →
        </a>
      ) : null}
    </div>
  );
}
