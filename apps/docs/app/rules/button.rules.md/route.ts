import rules from "@goodlam/spec/examples/component-rules/button.rules.json";
import components from "@goodlam/spec/examples/tokens/components.tokens.json";
import { renderComponentRulesMd } from "@goodlam/spec/component-rules-md";

// Rendered at build time from the JSON source of truth (same renderer as
// docs/components/button-rules.md), so the download never drifts.
export const dynamic = "force-static";

export function GET() {
  return new Response(renderComponentRulesMd(rules, components), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'inline; filename="button.rules.md"',
    },
  });
}
