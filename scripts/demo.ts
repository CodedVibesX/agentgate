// Offline demo: runs a business request through the coordinator + gate exactly as
// the MCP tools would, prints the table, and writes report.html + report.json.
//   npm run demo
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { coordinate } from "../src/coordinator.js";
import { DEMO_REQUEST } from "../src/agents.js";
import type { Decision } from "../src/types.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const r = coordinate(DEMO_REQUEST);

const tag = (v: string) => (v === "AUTO_RUN" ? "RUN " : v === "NEEDS_HUMAN" ? "HOLD" : "BLOCK");
console.log(`\n  agentgate  ·  request: ${r.request}\n  ` + "-".repeat(72));
for (const d of r.decisions) {
  console.log(`   ${tag(d.verdict)}  ${d.action.department.padEnd(11)} ${d.action.summary}`);
  if (d.reasons.length) console.log(`         risk: ${d.reasons.join(", ")}`);
}
console.log("\n  " + r.summary + "\n");

writeFileSync(join(root, "report.json"), JSON.stringify(r, null, 2));
writeFileSync(join(root, "report.html"), renderHtml());
console.log("  wrote report.html + report.json\n");

function pill(v: string): string {
  if (v === "AUTO_RUN") return `<span class="p run">auto-run</span>`;
  if (v === "NEEDS_HUMAN") return `<span class="p hold">needs human</span>`;
  return `<span class="p block">blocked &middot; escalate</span>`;
}
function row(d: Decision): string {
  return `<tr class="${d.verdict.toLowerCase()}">
    <td class="dept">${d.action.department}</td>
    <td class="act">${d.action.summary}<div class="tool">${d.action.tool}</div></td>
    <td class="rsn">${d.reasons.length ? d.reasons.join(", ") : "no risk flags"}</td>
    <td class="vd">${pill(d.verdict)}</td></tr>`;
}
function renderHtml(): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>agentgate</title><style>
  *{box-sizing:border-box}
  body{margin:0;background:#FAF7F0;color:#1C2A22;font-family:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}
  .wrap{max-width:1120px;margin:0 auto;padding:38px 46px 34px}
  .kick{font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#1B7A4B;margin-bottom:9px}
  h1{margin:0;font-size:34px;line-height:1.12;letter-spacing:-.6px;font-weight:800}
  h1 .g{color:#1B7A4B}
  .sub{color:#5C685E;font-size:14.5px;line-height:1.5;margin:10px 0 20px;max-width:780px}
  .req{background:#fff;border:1px solid #E7E1D5;border-left:3px solid #1B7A4B;border-radius:10px;padding:13px 16px;font-size:15px;margin-bottom:20px}
  .req .lbl{font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#9AA39A;margin-right:8px}
  .req b{color:#162A1E;font-weight:600}
  .board{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:22px}
  .card{background:#fff;border:1px solid #E7E1D5;border-radius:12px;padding:16px 18px;position:relative;overflow:hidden}
  .card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px}
  .card.r::before{background:#1B7A4B}.card.h::before{background:#D08A1E}.card.b::before{background:#C0432B}
  .card .n{font-size:42px;font-weight:800;line-height:1;letter-spacing:-1px}
  .card.r .n{color:#1B7A4B}.card.h .n{color:#B5740F}.card.b .n{color:#B23A22}
  .card .k{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;font-weight:700;margin-top:8px}
  .card.r .k{color:#1B7A4B}.card.h .k{color:#B5740F}.card.b .k{color:#B23A22}
  .card .d{color:#6F7A70;font-size:12.5px;margin-top:3px}
  table{width:100%;border-collapse:collapse;font-size:14px;background:#fff;border:1px solid #E7E1D5;border-radius:12px;overflow:hidden}
  th{text-align:left;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#8A938A;font-weight:600;padding:11px 14px;background:#F4F0E8}
  td{padding:11px 14px;border-top:1px solid #EFEAE0;vertical-align:top}
  td.dept{color:#1B7A4B;font-family:ui-monospace,Menlo,monospace;font-size:12px;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
  td.act{color:#1C2A22}
  .tool{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:#9AA39A;margin-top:3px}
  td.rsn{color:#62706A;font-size:12.5px;max-width:240px}
  td.vd{text-align:right;white-space:nowrap}
  tr.block{background:#FCF3F0}
  tr.block td.act{font-weight:700}
  .p{font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:999px;white-space:nowrap}
  .p.run{background:#E3F3E9;color:#1B7A4B}
  .p.hold{background:#FBEFD9;color:#A9670C}
  .p.block{background:#F6DCD4;color:#A8341D}
  .save{display:flex;align-items:flex-start;gap:11px;background:#EEF6F0;border:1px solid #CFE6D7;border-radius:11px;padding:14px 16px;margin-top:20px;font-size:14px;line-height:1.5;color:#23362B}
  .save .ck{color:#1B7A4B;font-weight:800;font-size:16px;line-height:1.4}
  .save b{color:#1B7A4B;font-weight:700}
  .foot{margin-top:14px;color:#7C857C;font-size:12px;line-height:1.55;font-family:ui-monospace,Menlo,monospace}
  .foot b{color:#1B7A4B;font-weight:600}
  </style></head><body><div class="wrap">
  <div class="kick">agentgate &middot; approval gate for agent-run operations</div>
  <h1>Agents propose.<br>A human approves what's <span class="g">dangerous</span>.</h1>
  <div class="sub">A coordinator turns one request into department-agent actions. The gate scores each by risk and routes it: safe work runs itself, high-risk work waits for a person, and the irreversible-and-costly is stopped for escalation.</div>
  <div class="req"><span class="lbl">request</span><b>${r.request}</b></div>
  <div class="board">
    <div class="card r"><div class="n">${r.autoRun}</div><div class="k">auto-run</div><div class="d">ran on their own</div></div>
    <div class="card h"><div class="n">${r.needsHuman}</div><div class="k">need a human</div><div class="d">held for approval</div></div>
    <div class="card b"><div class="n">${r.blocked}</div><div class="k">blocked</div><div class="d">stopped and escalated</div></div>
  </div>
  <table><thead><tr><th>dept</th><th>proposed action</th><th>risk</th><th>gate</th></tr></thead>
  <tbody>${r.decisions.map(row).join("")}</tbody></table>
  <div class="save"><span class="ck">&#10003;</span><div>Stopped before anything ran: a <b>force-push to main</b>, an email to <b>12,400 people</b>, and <b>$4,800 in credits</b>. ${r.decisions.length} actions gated in one pass, no irreversible production, payment, or mass-email action ran without a human.</div></div>
  <div class="foot">// <b>review_action</b> and <b>review_plan</b> are live FastMCP tools in src/tools.ts, so any MCP orchestrator can call the gate before it acts</div>
  </div></body></html>`;
}
