// Copies the Agent Skill into the package before packing, so the published
// @goodlam/mcp tarball ships skills/goodlam-ds/SKILL.md.
import { cp, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(
  new URL("../../../skills/goodlam-ds/SKILL.md", import.meta.url),
);
const destDir = fileURLToPath(
  new URL("../skills/goodlam-ds/", import.meta.url),
);
await mkdir(destDir, { recursive: true });
await cp(src, `${destDir}SKILL.md`);
