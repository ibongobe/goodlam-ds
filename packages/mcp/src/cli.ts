#!/usr/bin/env node
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createServer } from "./server";

void serveStdio(() => createServer());
console.error("goodlam-ds MCP server running on stdio");
