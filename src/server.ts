import { FastMCP } from "fastmcp";
import { registerTools } from "./tools.js";

export function buildServer(): FastMCP {
  const server = new FastMCP({ name: "agentgate", version: "0.1.0" });
  registerTools(server);
  return server;
}
