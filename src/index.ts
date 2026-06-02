import { buildServer } from "./server.js";

// stdio by default; MCP_HTTP=1 for SSE/HTTP. Any MCP-speaking orchestrator (a
// Cofounder-style swarm or anything else) plugs the gate in front of risky actions.
const server = buildServer();
if (process.env.MCP_HTTP) {
  server.start({ transportType: "httpStream", httpStream: { port: Number(process.env.PORT ?? 8080) } });
} else {
  server.start({ transportType: "stdio" });
}
