// EDGEnpc for AI assistants over MCP: design a Cyberpunk 2077 NPC from the game's own character creator and wardrobe,
// and add it to a WolvenKit project as a character of its own. The core is the extension's (no VS Code in it); the
// tools are in character.ts. REDbridge starts the first time a tool needs the game's files, and stops with the server.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { deskDir, startBridge } from "../../../extensions/edgenpc/src/core";
import { registerCharacterTools } from "./character";

declare const __VERSION__: string;

const log = (line: string) => process.stderr.write(`[edgenpc-mcp] ${line}\n`);
// stdout is the MCP channel: anything a library prints (glTF-Transform logs) goes to stderr instead.
console.log = (...args: unknown[]) => log(args.map(String).join(" "));
console.info = console.log;

const text = (value: unknown): CallToolResult => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] });
const failure = (e: unknown): CallToolResult => ({ isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }] });

const server = new McpServer({ name: "edgenpc", version: __VERSION__ });

// MCP tool annotations, which Codex reads to decide whether to ask before a call: reads never ask; work on this PC
// (the Desk, a project, the EDGE Library) is not destructive and stays off the network. EDGEnpc calls no outside service.
const Reads = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const OnThisPc = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };

let bridge: Promise<Awaited<ReturnType<typeof startBridge>>> | undefined;
const getBridge = () => {
  bridge ??= startBridge(log).catch((e) => {
    bridge = undefined;
    throw e;
  });
  return bridge;
};

registerCharacterTools(server, { version: __VERSION__, text, failure, annotations: { reads: Reads, onThisPc: OnThisPc }, call: async () => (await getBridge()).call });

const stopBridge = () => {
  void bridge?.then((b) => b.client.stop(), () => undefined);
};
process.stdin.on("close", () => {
  stopBridge();
  setTimeout(() => process.exit(0), 500);
});
process.on("exit", stopBridge);

server.connect(new StdioServerTransport()).then(
  () => log(`ready; Desk ${deskDir()}`),
  (e) => {
    log(`could not start: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  },
);
