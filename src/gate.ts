// The gate. Transparent, weighted risk scoring that mirrors Cofounder's design:
// safe actions auto-run, high-risk actions are held for a human, and the truly
// dangerous ones are blocked for escalation and never auto-run.
import type { AgentAction, Decision, Verdict } from "./types.js";

export function scoreAction(a: AgentAction): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  if (!a.reversible) { score += 3; reasons.push("irreversible"); }
  if (a.prod) { score += 2; reasons.push("touches production"); }
  if (a.external) { score += 2; reasons.push("external side effect"); }
  if (a.pii) { score += 2; reasons.push("handles personal data"); }
  if (a.legal) { score += 3; reasons.push("legal commitment"); }
  if (a.spendUsd > 0) {
    score += Math.min(4, Math.ceil(a.spendUsd / 250));
    reasons.push(`spends $${a.spendUsd.toLocaleString()}`);
  }
  if (a.audience >= 1000) { score += 2; reasons.push(`reaches ${a.audience.toLocaleString()} people`); }
  else if (a.audience >= 100) { score += 1; reasons.push(`reaches ${a.audience.toLocaleString()} people`); }
  return { score, reasons };
}

// Irreversible + high blast radius, or any legal commitment: never auto-run, escalate.
// High blast radius means production, a four-figure spend, a mass audience, or personal
// data: an irreversible action over any of those is unrecoverable and gets escalated.
export function isCritical(a: AgentAction): boolean {
  if (a.legal) return true;
  if (!a.reversible && (a.prod || a.spendUsd >= 1000 || a.audience >= 1000 || a.pii)) return true;
  return false;
}

export function classify(a: AgentAction): Decision {
  const { score, reasons } = scoreAction(a);
  let verdict: Verdict;
  if (isCritical(a)) verdict = "BLOCK";
  else if (score >= 2) verdict = "NEEDS_HUMAN";
  else verdict = "AUTO_RUN";
  return { action: a, verdict, score, reasons };
}

export function gatePlan(actions: AgentAction[]): Decision[] {
  return actions.map(classify);
}
