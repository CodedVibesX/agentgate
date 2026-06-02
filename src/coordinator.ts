import { gatePlan } from "./gate.js";
import { planRequest } from "./agents.js";
import type { Decision } from "./types.js";

export interface CoordinationResult {
  request: string;
  decisions: Decision[];
  autoRun: number;
  needsHuman: number;
  blocked: number;
  summary: string;
}

export function coordinate(request: string): CoordinationResult {
  const decisions = gatePlan(planRequest(request));
  const autoRun = decisions.filter((d) => d.verdict === "AUTO_RUN").length;
  const needsHuman = decisions.filter((d) => d.verdict === "NEEDS_HUMAN").length;
  const blocked = decisions.filter((d) => d.verdict === "BLOCK").length;
  const summary =
    `${decisions.length} proposed actions: ${autoRun} auto-run, ${needsHuman} held for approval, ` +
    `${blocked} blocked for escalation. No irreversible production, payment, or mass-email action ran without a human.`;
  return { request, decisions, autoRun, needsHuman, blocked, summary };
}
