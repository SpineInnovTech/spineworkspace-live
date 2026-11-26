#!/usr/bin/env node
/**
 * Spine Network — Agent Harness Verification & Cryptographic Receipt Audit
 *
 * Runs the 10 acceptance scenarios defined in the Agent Harness specification:
 * 1. Host OAuth Binding (ChatGPT)
 * 2. Host OAuth Binding (Claude)
 * 3. Capability Discovery (ChatGPT)
 * 4. Context Read (ChatGPT, Path A live read)
 * 5. ApprovePlan (Host-mediated Path A)
 * 6. ApprovePlan (Spine-managed Path B)
 * 7. Cross-Host Resume (ChatGPT -> Claude)
 * 8. RAG Ingestion & Hybrid Search (ACIE Path C)
 * 9. Negative: Invalid Token (HTTP 401)
 * 10. Negative: Forbidden Action (Policy Deny)
 *
 * Captures unforgeable cryptographic receipts, audits hash chaining,
 * and records structured evidence in docs/evidence/2026-10-14/agent-harness/.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createAgentHarness } from "../../packages/spine-network/dist/index.js";

const ROOT_DIR = process.cwd();
const EVIDENCE_DATE = "2026-10-14";
const EVIDENCE_DIR = join(ROOT_DIR, "docs/evidence", EVIDENCE_DATE, "agent-harness");
mkdirSync(EVIDENCE_DIR, { recursive: true });

console.log("======================================================================");
console.log("   Spine Network: Agent Harness Acceptance & Receipt Chain Audit     ");
console.log("======================================================================");
console.log(`Target Tenant:       iw-customer-zero`);
console.log(`Target Workspace:    ws-customer-zero`);
console.log(`Evidence Directory:  ${EVIDENCE_DIR}`);
console.log("----------------------------------------------------------------------\n");

async function main() {
  const harness = createAgentHarness({
    tenantId: "iw-customer-zero",
    workspaceId: "ws-customer-zero",
    enableAcieRagTools: true,
  });

  console.log("Executing 10/10 Agent Harness Scenarios...\n");
  const report = await harness.runAllScenarios();

  for (const res of report.testResults) {
    const symbol = res.status === "PASS" ? "✅" : "❌";
    console.log(`${symbol} [${res.hostInvolved.padEnd(16)}] ${res.testName.padEnd(42)} (${res.durationMs}ms)`);
    if (res.error) {
      console.error(`   Error: ${res.error}`);
    }
  }

  console.log("\n----------------------------------------------------------------------");
  console.log("Cryptographic Receipt Chain Audit:");
  const integrity = harness.verifyReceiptChainIntegrity();

  if (integrity.valid) {
    console.log(`✅ Receipt Chain Integrity: VALID`);
    console.log(`   Chained Receipts Count: ${integrity.verifiedReceiptsCount}`);
    console.log(`   Receipt Chain Digest:   ${report.chainDigest}`);
  } else {
    console.error(`❌ Receipt Chain Integrity: INVALID`);
    for (const err of integrity.errors) {
      console.error(`   - ${err}`);
    }
  }

  // Write proof artifacts
  const reportPath = join(EVIDENCE_DIR, "harness-report.json");
  const chainPath = join(EVIDENCE_DIR, "receipt-chain.json");

  writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");
  writeFileSync(chainPath, JSON.stringify(report.receiptChain, null, 2), "utf8");

  console.log("\nAudit Proof Artifacts Written:");
  console.log(`- ${reportPath}`);
  console.log(`- ${chainPath}`);
  console.log("======================================================================\n");

  if (report.testsFailed > 0 || !integrity.valid) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal error during Agent Harness execution:", err);
  process.exit(1);
});
