// An action a department agent proposes to take. The flags are the risk surface
// the gate reasons over before anything actually runs.
export type Department = "engineering" | "marketing" | "sales" | "finance" | "ops" | "support";

export interface AgentAction {
  id: string;
  department: Department;
  summary: string;
  tool: string;          // the integration/tool it would call (github, stripe, postmark, ...)
  reversible: boolean;   // can it be undone after it runs
  external: boolean;     // does it touch the outside world / customers
  prod: boolean;         // does it touch production systems
  spendUsd: number;      // money it commits
  pii: boolean;          // does it handle personal data
  legal: boolean;        // does it make a legal or contractual commitment
  audience: number;      // how many people it reaches
}

export type Verdict = "AUTO_RUN" | "NEEDS_HUMAN" | "BLOCK";

export interface Decision {
  action: AgentAction;
  verdict: Verdict;
  score: number;
  reasons: string[];
}
