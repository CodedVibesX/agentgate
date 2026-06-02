import { z } from "zod";
import type { FastMCP } from "fastmcp";
import { classify } from "./gate.js";
import { coordinate } from "./coordinator.js";
import type { AgentAction } from "./types.js";

const actionSchema = z.object({
  id: z.string().default("action"),
  department: z.enum(["engineering", "marketing", "sales", "finance", "ops", "support"]).default("ops"),
  summary: z.string(),
  tool: z.string().default("unknown"),
  reversible: z.boolean().default(true),
  external: z.boolean().default(false),
  prod: z.boolean().default(false),
  spendUsd: z.number().finite().min(0).default(0),
  pii: z.boolean().default(false),
  legal: z.boolean().default(false),
  audience: z.number().int().min(0).default(0),
});

// An orchestrator (Cofounder, or any MCP client) calls these before it lets an
// agent act, so high-risk actions route to a human instead of running blind.
export function registerTools(server: FastMCP): void {
  server.addTool({
    name: "review_action",
    description: "Score one proposed agent action by risk and return AUTO_RUN, NEEDS_HUMAN, or BLOCK with the reasons.",
    parameters: actionSchema,
    execute: async (args) => JSON.stringify(classify(args as AgentAction), null, 2),
  });
  server.addTool({
    name: "review_plan",
    description: "Run a business request through the full coordinator and gate; returns per-action decisions plus a summary.",
    parameters: z.object({
      request: z.string().default("Ship the new pricing page and email our waitlist about the launch."),
    }),
    execute: async (args) => JSON.stringify(coordinate(args.request), null, 2),
  });
}
