import { describe, expect, it } from "vitest";
import { createServer, TOOL_NAMES } from "../src/server";

describe("createServer", () => {
  it("registers the documented tools", () => {
    const server = createServer();
    for (const name of TOOL_NAMES) {
      expect(server.toolInputSchemaJson(name), name).toBeTruthy();
    }
  });
});
