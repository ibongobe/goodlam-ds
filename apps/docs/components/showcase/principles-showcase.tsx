import { Badge, ShowcaseSection } from "./ui";

const MUST = [
  "Use tokens and generated CSS variables (--gd-…), not raw hex or pixels, in component styles.",
  "Use long, specific token names, and alias through role when writing component tokens.",
  "Keep typography adaptive across desktop, tablet, and mobile.",
  "Follow the accepted pairings and gaps in rules.json.",
  "Meet the accepted contrast pairs (contrast-pairs-wcag2).",
  "Build interactive components on the React Aria Components primitive declared in components.json.",
  "Use logical CSS properties for directional spacing.",
  "Stop and ask when a needed token, rule, or component contract is missing.",
];

const MUST_NOT = [
  "Do not invent tokens, colors, type sizes, copy, or component states that are not in the source of truth.",
  "Do not alias a component token to a base token.",
  "Do not treat high contrast, questionable palette steps, or placeholder control paddings as final.",
  "Do not “fix” muddy colors or rewrite Figma tables to fit a formula.",
  "Do not add brand.color.hover (explicitly not needed at this foundation stage).",
  "Do not silently copy rules from the separate Antislop product.",
  "Do not ship or deploy the docs site, or create the GitHub remote, without an explicit yes.",
];

export function PrinciplesShowcase() {
  return (
    <ShowcaseSection>
      <p
        className="mb-4 text-sm"
        style={{ color: "var(--gd-text-color-secondary)" }}
      >
        Authoritative text lives in the repo-root DESIGN.md. The lists below
        match that file. Still open: questionable palette steps, the
        high-contrast draft, and placeholder control metrics.
      </p>
      <h3 className="mb-2 text-base font-semibold">Must</h3>
      <ul className="mb-6 space-y-2">
        {MUST.map((item) => (
          <li
            key={item}
            className="flex gap-2 rounded-[var(--gd-radius-8)] p-3 text-sm"
            style={{ background: "var(--gd-background-color-index-2)" }}
          >
            <Badge tone="ok">must</Badge>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <h3 className="mb-2 text-base font-semibold">Must not</h3>
      <ul className="space-y-2">
        {MUST_NOT.map((item) => (
          <li
            key={item}
            className="flex gap-2 rounded-[var(--gd-radius-8)] p-3 text-sm"
            style={{ background: "var(--gd-background-color-index-2)" }}
          >
            <Badge tone="warn">must not</Badge>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </ShowcaseSection>
  );
}
