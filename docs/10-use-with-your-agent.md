# 10 — Use Goodlam DS with your agent

Status: distribution is via npm (Evgeny, t46u / t50u). Packages `@goodlam/spec`, `@goodlam/tokens`, `@goodlam/react`, and `@goodlam/mcp` are prepared at 0.1.0. Versioning and publishing go through the Version Packages workflow (see below).

Goodlam DS is an AI-first React design system. Agents get tokens, components, and rules from the source of truth (JSON, the agent rules MD, and the MCP server) and stop and ask when something is missing.

## 1. Install

```bash
npm install @goodlam/react @goodlam/tokens
npm install react@^19 react-dom@^19 react-aria-components@^1 tailwind-variants@^4
npm install -D tailwindcss@^4 @tailwindcss/postcss@^4
```

Optional, only if you use icons in icon slots (the icon set is Tabler, t46u):

```bash
npm install @tabler/icons-react
```

## 2. CSS and Tailwind setup

In your global CSS (for example `app/globals.css` or `src/index.css`):

```css
@import "tailwindcss";
@import "@goodlam/tokens/theme";

/* Tailwind must scan the compiled component classes inside the package. */
@source "../node_modules/@goodlam/react/dist";
```

Adjust the `@source` path so it points from the CSS file to `node_modules/@goodlam/react/dist`. Without it, the Button renders unstyled.

`@goodlam/tokens/theme` loads the `--gd-*` CSS variables (light/dark via `data-theme`, base/high-contrast via `data-mode`) and maps them to Tailwind utilities.

## 3. Inter font

Typography uses Inter. Load it in your app, for example with Next.js:

```tsx
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
```

and set on `<html>`: `className={inter.variable}` plus in CSS:

```css
:root {
  --gd-font-family-sans: var(--font-inter), Inter, system-ui, sans-serif;
}
```

## 4. Use a component

```tsx
import { Button } from "@goodlam/react/button";

export function Actions() {
  return (
    <div className="flex" style={{ gap: "var(--gd-button-group-gap-48)" }}>
      <Button variant="secondary">Cancel</Button>
      <Button variant="primary">Save changes</Button>
    </div>
  );
}
```

Button defaults: variant `accent`, size `40` (t47u).

## 5. MCP server

Cursor / Claude Code config (`.cursor/mcp.json` or the Claude MCP config):

```json
{
  "mcpServers": {
    "goodlam-ds": {
      "command": "npx",
      "args": ["-y", "-p", "@goodlam/mcp", "goodlam-ds-mcp"]
    }
  }
}
```

Tools: `get_tokens` (paged; `detail: "summary"` by default), `get_roles`, `get_rules`, `get_anti_slop`, `get_reasoning`, `get_component_rules` (rules MD + JSON mirror + API contract), `list_components`, `check_violations` (layering, raw values, STRICT button group rules), `stop_on_missing_data`.

## 6. Agent Skill

The Agent Skill is `skills/goodlam-ds/SKILL.md` in the repository and is shipped inside the `@goodlam/mcp` package at `skills/goodlam-ds/SKILL.md`. Copy it into your agent's skills folder (for example `.cursor/skills/goodlam-ds/SKILL.md` or `.claude/skills/goodlam-ds/SKILL.md`).

## 7. Rules for agents

- Placement rules (when to use, allowed, forbidden STRICT, recommendations, anti-patterns): `packages/spec/rules/<id>.rules.md`, live at [https://goodlam-ds.vercel.app/rules/button.rules.md](https://goodlam-ds.vercel.app/rules/button.rules.md).
- STRICT rules are binding errors even when their status is `proposal` (t46u).
- Layering: component tokens may alias base, role, or typography; scenarios and screens use only components or role tokens, never base.
- Stop and ask when a token, component, or rule is missing. Do not invent it.

## Release process (maintainers)

Automated on `master` via `.github/workflows/release.yml` (t50u):

1. After a user-facing change, run `pnpm changeset`, describe the change, and commit the file in `.changeset/`. This is also step 14 of the [per-component pipeline checklist](09-component-rules-standard.md#per-component-pipeline-checklist).
2. Push to `master`. The release workflow opens or updates a **Version Packages** pull request (versions and changelogs).
3. When that pull request is merged, the same workflow builds and publishes `@goodlam/spec`, `@goodlam/tokens`, `@goodlam/react`, and `@goodlam/mcp` to npm.

Do not run `pnpm release` by hand unless Evgeny asks. The workflow is the release path.
