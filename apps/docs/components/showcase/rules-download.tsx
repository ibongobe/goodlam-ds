import { IconDownload } from "@tabler/icons-react";

const link =
  "inline-flex items-center gap-2 rounded-[var(--gd-radius-10)] px-3 py-2 text-sm font-semibold";

/** Prominent download bar for the agent rules (served from /rules/*). */
export function RulesDownload({ rulesPage = true }: { rulesPage?: boolean }) {
  return (
    <div
      className="gd-showcase mt-4 flex flex-wrap items-center gap-3 rounded-[var(--gd-radius-12)] border p-4"
      style={{ borderColor: "var(--gd-background-color-index-4)" }}
    >
      <div className="mr-auto text-sm">
        <div className="font-semibold">Rules for agents</div>
        <div style={{ color: "var(--gd-text-color-secondary)" }}>
          Placement rules: allowed, forbidden (STRICT) and anti-patterns. Give
          the .md to your coding agent; the JSON is its machine mirror for MCP.
        </div>
      </div>
      <a
        href="/rules/button.rules.md"
        download="button.rules.md"
        className={link}
        style={{
          background: "var(--gd-button-accent-background-color-default)",
          color: "var(--gd-button-accent-foreground-color-default)",
        }}
      >
        <IconDownload size={16} aria-hidden /> Download rules for agents (.md)
      </a>
      <a
        href="/rules/button.rules.json"
        download="button.rules.json"
        className={link}
        style={{
          background: "var(--gd-button-secondary-background-color-default)",
          color: "var(--gd-button-secondary-foreground-color-default)",
        }}
      >
        <IconDownload size={16} aria-hidden /> JSON
      </a>
      {rulesPage ? (
        <a href="/docs/button-rules" className="text-sm font-medium underline">
          All rules with Do / Don&apos;t →
        </a>
      ) : null}
    </div>
  );
}
