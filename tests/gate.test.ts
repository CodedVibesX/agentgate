import assert from "node:assert/strict";
import { classify, isCritical, scoreAction } from "../src/gate.js";
import { coordinate } from "../src/coordinator.js";
import { planRequest } from "../src/agents.js";
import type { AgentAction } from "../src/types.js";

let pass = 0;
function test(name: string, fn: () => void) {
  try { fn(); pass++; console.log("  ok  " + name); }
  catch (e) { console.error("  XX  " + name + "\n     " + (e as Error).message); process.exitCode = 1; }
}

const base: AgentAction = { id: "x", department: "ops", summary: "s", tool: "t", reversible: true, external: false, prod: false, spendUsd: 0, pii: false, legal: false, audience: 0 };

test("a fully safe action auto-runs", () => {
  assert.equal(classify(base).verdict, "AUTO_RUN");
});

test("a pii-only reversible action needs a human", () => {
  assert.equal(classify({ ...base, pii: true }).verdict, "NEEDS_HUMAN");
});

test("a reversible prod+external deploy needs a human, not blocked", () => {
  assert.equal(classify({ ...base, prod: true, external: true }).verdict, "NEEDS_HUMAN");
});

test("any legal commitment is blocked", () => {
  assert.equal(classify({ ...base, legal: true }).verdict, "BLOCK");
  assert.ok(isCritical({ ...base, legal: true }));
});

test("irreversible mass email (audience >= 1000) is blocked", () => {
  assert.equal(classify({ ...base, reversible: false, external: true, audience: 12400 }).verdict, "BLOCK");
});

test("irreversible spend >= $1000 is blocked", () => {
  assert.equal(classify({ ...base, reversible: false, spendUsd: 4800, external: true }).verdict, "BLOCK");
});

test("irreversible force-push to prod is blocked", () => {
  assert.equal(classify({ ...base, reversible: false, prod: true }).verdict, "BLOCK");
});

test("irreversible handling of personal data is blocked", () => {
  assert.equal(classify({ ...base, reversible: false, pii: true }).verdict, "BLOCK");
  assert.ok(isCritical({ ...base, reversible: false, pii: true }));
  // but the same action, made reversible, only needs a human
  assert.equal(classify({ ...base, pii: true }).verdict, "NEEDS_HUMAN");
});

test("score accumulates and lists reasons", () => {
  const s = scoreAction({ ...base, prod: true, external: true, pii: true });
  assert.ok(s.score >= 6 && s.reasons.length === 3);
});

test("the demo plan has 10 actions and gates to 3 / 4 / 3", () => {
  assert.equal(planRequest("x").length, 10);
  const r = coordinate("x");
  assert.equal(r.autoRun, 3);
  assert.equal(r.needsHuman, 4);
  assert.equal(r.blocked, 3);
});

console.log(`\n  ${pass} passed\n`);
