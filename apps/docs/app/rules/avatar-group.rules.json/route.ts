import rules from "@goodlam/spec/examples/component-rules/avatar-group.rules.json";

export const dynamic = "force-static";

export function GET() {
  return new Response(`${JSON.stringify(rules, null, 2)}\n`, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'inline; filename="avatar-group.rules.json"',
    },
  });
}
