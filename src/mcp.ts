import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPTransport } from "@hono/mcp";
import type { Context } from "hono";
import { callTool, type ToolDef } from "./tools/define";
import { touristMcpTools } from "./tools/tourist";
import { businessTools } from "./tools/business";

function buildServer(name: string, tools: ToolDef<any>[]) {
  const server = new McpServer({ name, version: "1.0.0" });
  for (const t of tools) {
    server.registerTool(t.name, { description: t.description, inputSchema: t.input }, async (args: unknown) => {
      const { ok, result } = callTool(t, args);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }], isError: !ok };
    });
  }
  const transport = new StreamableHTTPTransport();
  return async (c: Context) => {
    if (!server.isConnected()) await server.connect(transport);
    return transport.handleRequest(c);
  };
}

/** Public, read-only: what tourists' AI agents call. */
export const touristMcp = buildServer("miami-local-guide", touristMcpTools);
/** For businesses' own AI agents to publish listings and daily updates. */
export const businessMcp = buildServer("miami-local-guide-business", businessTools);
