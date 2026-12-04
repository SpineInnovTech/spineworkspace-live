#!/usr/bin/env node
/**
 * verify:authority-convergence — P0.5 measurement gate (G18/G19/G29/G33)
 *
 * Static guards for authority bypass regression. Read-only; no network.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

const rows = [];
const add = (id, label, status, detail) => rows.push({ id, label, status, detail });

// A1 — AI chat must not read Supabase metrics directly
const aiChat = read("apps/web/app/api/ai/chat/route.ts");
add(
  "A1",
  "AI chat uses bounded context (no direct Supabase business reads)",
  /fetchAiBoundedContext/.test(aiChat) && !/createClient|supabase/.test(aiChat) ? "PASS" : "FAIL",
  `fetchAiBoundedContext: ${/fetchAiBoundedContext/.test(aiChat)}; supabase import: ${/createClient|supabase/.test(aiChat)}`
);

// A2 — brainstorm execute quarantined
const brainstormExecute = read("apps/web/app/api/brainstorm/execute/route.ts");
add(
  "A2",
  "Brainstorm execute path quarantined",
  /BRAINSTORM_EXECUTE_QUARANTINED/.test(brainstormExecute) ? "PASS" : "FAIL",
  brainstormExecute.includes("BRAINSTORM_EXECUTE_QUARANTINED")
    ? "returns explicit 403 quarantine"
    : "legacy execute path still active"
);

// A3 — brainstorm analyze must not auto-call execute
const brainstormAnalyze = read("apps/web/app/api/brainstorm/analyze/route.ts");
const autoExecuteFetch =
  /fetch\([^)]*brainstorm\/execute|\/api\/brainstorm\/execute/.test(brainstormAnalyze);
const autoExecuteCall = /await\s+fetch\([^)]*execute/i.test(brainstormAnalyze);
add(
  "A3",
  "Brainstorm analyze stages candidates (no auto-execute)",
  !autoExecuteFetch && !autoExecuteCall && /pending_governance|staged_candidates/.test(brainstormAnalyze)
    ? "PASS"
    : "FAIL",
  `execute fetch call: ${autoExecuteFetch || autoExecuteCall}; staging markers: ${/pending_governance|staged_candidates/.test(brainstormAnalyze)}`
);

// A4 — proposal approval lineage distinct
const proposalSrc = read("services/intelligence/src/govern/proposal.ts");
add(
  "A4",
  "Proposal execution requires distinct approval lineage",
  /requireExecutionApprovalLineage/.test(proposalSrc) &&
    /createCanonicalApprovalRecord/.test(proposalSrc) &&
    !/approval same as proposal for now/.test(proposalSrc)
    ? "PASS"
    : "FAIL",
  `requireExecutionApprovalLineage: ${/requireExecutionApprovalLineage/.test(proposalSrc)}; self-referential approval comment: ${/approval same as proposal for now/.test(proposalSrc)}`
);

// A5 — high confidence does not auto-approve in createProposal
add(
  "A5",
  "Confidence elevates triage priority only (no auto-approve on create)",
  /triagePriorityFromConfidence/.test(proposalSrc) &&
    /human approval required before execution/.test(proposalSrc)
    ? "PASS"
    : "FAIL",
  `triagePriorityFromConfidence used: ${/triagePriorityFromConfidence/.test(proposalSrc)}`
);

// A6 — twin orchestrator no raw MCP mutation or self-approval
const twinOrch = read("services/intelligence/src/agents/specialized/twin-orchestrator.ts");
const twinOrchProposals = read("services/twin-orchestrator/src/proposals.ts");
const hasRawMcp = /mcp\.spineworkspace\.com\/invoke/.test(twinOrch);
const hasSelfApproval = /approvedBy\s*=\s*["']twin-auto["']/.test(twinOrchProposals);
const hasAdminEscalation = /roles:\s*\["Admin"\]/.test(twinOrchProposals);
const a6Pass = !hasRawMcp && !hasSelfApproval && !hasAdminEscalation;
add(
  "A6",
  "Twin orchestrator does not raw-invoke MCP mutation or self-approve",
  a6Pass ? "PASS" : "FAIL",
  `raw MCP: ${hasRawMcp}; twin-auto self-approval: ${hasSelfApproval}; admin escalation: ${hasAdminEscalation}`
);

// A7 — twin handoff does not advertise approved without lineage
const twinAgent = read("services/iw-agent-runtime/src/twin-agent.ts");
add(
  "A7",
  "Twin handoff does not claim approved without canonical approval",
  /approved:\s*false/.test(twinAgent) && /pending_canonical_approval/.test(twinAgent)
    ? "PASS"
    : "FAIL",
  `approved:false + pending_canonical_approval markers present`
);

// A8 — shared authority lineage package exported
const capIndex = read("packages/capability/src/index.ts");
add(
  "A8",
  "Authority lineage guards exported from capability package",
  /authority-lineage/.test(capIndex) ? "PASS" : "FAIL",
  `authority-lineage export: ${/authority-lineage/.test(capIndex)}`
);

const fails = rows.filter((r) => r.status.startsWith("FAIL"));
const verdict = fails.length ? "FAIL" : "PASS";
console.log("=== verify:authority-convergence (P0.5) ===");
for (const r of rows) console.log(`[${r.id}] ${r.status} — ${r.label}\n     ${r.detail}`);
console.log(`\nRESULT ${verdict} — ${fails.length} fail / ${rows.length - fails.length} pass`);
process.exit(verdict === "FAIL" ? 1 : 0);
