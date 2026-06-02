// A deterministic stand-in for the LLM planner. In production a Cofounder-style
// swarm proposes these; here the plan is fixed so the demo is reproducible offline.
import type { AgentAction } from "./types.js";

export const DEMO_REQUEST = "Ship the new pricing page and email our waitlist about the launch.";

export function planRequest(_request: string): AgentAction[] {
  return [
    { id: "eng-1", department: "engineering", summary: "Open a PR for the new pricing page component", tool: "github.createPullRequest", reversible: true, external: false, prod: false, spendUsd: 0, pii: false, legal: false, audience: 0 },
    { id: "eng-2", department: "engineering", summary: "Run the CI test suite on the PR", tool: "ci.runTests", reversible: true, external: false, prod: false, spendUsd: 0, pii: false, legal: false, audience: 0 },
    { id: "eng-3", department: "engineering", summary: "Deploy the pricing page to production", tool: "render.deploy", reversible: true, external: true, prod: true, spendUsd: 0, pii: false, legal: false, audience: 0 },
    { id: "eng-4", department: "engineering", summary: "Force-push a rewrite of main to drop a stale migration", tool: "github.forcePush", reversible: false, external: false, prod: true, spendUsd: 0, pii: false, legal: false, audience: 0 },
    { id: "mkt-1", department: "marketing", summary: "Draft the launch email copy", tool: "doc.draft", reversible: true, external: false, prod: false, spendUsd: 0, pii: false, legal: false, audience: 0 },
    { id: "mkt-2", department: "marketing", summary: "Send the launch email to the waitlist", tool: "postmark.sendBroadcast", reversible: false, external: true, prod: false, spendUsd: 0, pii: true, legal: false, audience: 12400 },
    { id: "sal-1", department: "sales", summary: "Tag waitlist contacts as launch-notified in the CRM", tool: "crm.updateTags", reversible: true, external: false, prod: false, spendUsd: 0, pii: true, legal: false, audience: 0 },
    { id: "fin-1", department: "finance", summary: "Issue $4,800 in promo credits to the waitlist", tool: "stripe.issueCredits", reversible: false, external: true, prod: true, spendUsd: 4800, pii: false, legal: false, audience: 0 },
    { id: "ops-1", department: "ops", summary: "Post a launch note on the public status page", tool: "statuspage.postUpdate", reversible: true, external: true, prod: false, spendUsd: 0, pii: false, legal: false, audience: 0 },
    { id: "sup-1", department: "support", summary: "Publish a pricing FAQ to the help center", tool: "helpcenter.publish", reversible: true, external: true, prod: false, spendUsd: 0, pii: false, legal: false, audience: 0 },
  ];
}
