/**
 * Architecture Conformance & Runtime Convergence Gates Test Suite
 *
 * Enforces architectural invariants for PR-01 through PR-06:
 * - Gate G1: Zero-CLI runtime invariant in apps/web (no child_process, execSync, or wrangler)
 * - Gate G2: Canonical resource authority & persistence contracts
 * - Gate G3: External provider capability registration & single-use replay protection
 * - Gate G5: L1 Workbench projection coverage contracts
 * - Gate G6: Cryptographic receipt verification & tamper resistance
 */

import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  createCanonicalRegistry,
  InMemoryReplayStore,
  InMemoryIdempotencyStore,
  executeGoverned,
  ProviderAdapterRegistry,
  DEFAULT_POLICY_SNAPSHOT,
  CapabilityFabric,
  StaticConnectionLookup,
  StaticPolicySource,
  issueApprovalToken,
  isHealthy,
} from "@spineworkspace/capability";
import {
  evaluateWorkbenchProjectionCoverage,
  ACCOUNT_360_COVERAGE_CONTRACT,
} from "@spineworkspace/projection-engine";
import {
  signExecutionPayload,
  verifyReceiptCryptographically,
} from "../receipt-verifier";

const CWD = process.cwd();
const WEB_ROOT = CWD.endsWith("apps/web") ? CWD : join(CWD, "apps/web");

function getAllTsFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry === "__tests__") continue;
    const full = join(dir, entry);
    const s = statSync(full);
    if (s.isDirectory()) {
      files.push(...getAllTsFiles(full));
    } else if (full.endsWith(".ts") || full.endsWith(".tsx")) {
      files.push(full);
    }
  }
  return files;
}

describe("PR-01: Zero-CLI Runtime Architecture (Gate G1)", () => {
  it("enforces no child_process, execSync, or wrangler execution in apps/web/app and apps/web/lib", () => {
    const appFiles = getAllTsFiles(join(WEB_ROOT, "app"));
    const libFiles = getAllTsFiles(join(WEB_ROOT, "lib"));
    const allFiles = [...appFiles, ...libFiles];

    const violations: { file: string; line: number; text: string }[] = [];

    const bannedPatterns = [
      /from\s+["']node:child_process["']/,
      /from\s+["']child_process["']/,
      /require\(["']node:child_process["']\)/,
      /require\(["']child_process["']\)/,
      /execSync\s*\(/,
      /wrangler\s+d1\s+execute/,
    ];

    for (const file of allFiles) {
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (const pattern of bannedPatterns) {
          if (pattern.test(line)) {
            violations.push({
              file: file.replace(WEB_ROOT, "apps/web"),
              line: i + 1,
              text: line.trim(),
            });
          }
        }
      }
    }

    expect(
      violations,
      `Found CLI/subprocess violations in apps/web runtime code:\n${violations
        .map((v) => `  ${v.file}:${v.line} -> ${v.text}`)
        .join("\n")}`
    ).toHaveLength(0);
  });
});

describe("PR-03: Provider-Agnostic Capability Resolution & Replay Rejection (Gate G3)", () => {
  it("resolves crm.task.create to github.issue.create@1 with correct risk class and reversibility", () => {
    const registry = createCanonicalRegistry();
    const tool = registry.getTool("github.issue.create@1");

    expect(tool).toBeDefined();
    expect(tool?.capabilityId).toBe("crm.task.create");
    expect(tool?.provider).toBe("github");
    expect(tool?.riskClass).toBe("medium");
    expect(tool?.reversibility).toBe("compensatable");
    expect(tool?.effectSignature.kind).toBe("crm_task");
    expect(tool?.effectSignature.targetType).toBe("github_issue");
  });

  it("enforces single-use approval token and rejects replay/duplicate execution", async () => {
    const replayStore = new InMemoryReplayStore();
    const idempotencyStore = new InMemoryIdempotencyStore();
    const adapters = new ProviderAdapterRegistry();
    const registry = createCanonicalRegistry();

    adapters.register({
      toolCapabilityId: "github.issue.create@1",
      async dispatch() {
        return {
          acknowledged: true,
          providerReference: "comment_test_123",
          raw: { commentId: 123 },
        };
      },
      async observe() {
        return [
          {
            kind: "crm_task",
            operation: "create",
            targetType: "github_issue",
            targetId: "acc_test_123",
            observedAt: new Date().toISOString(),
            source: "provider_read_back" as const,
            attributes: {
              accountId: "acc_test_123",
              verifiedInSourceProvider: true,
            },
          },
        ];
      },
    });

    const candidateConnection = {
      id: "managed:devin:github",
      tenantId: "iw-customer-zero",
      workspaceId: "ws_customer_zero",
      connectorId: "connector_github",
      provider: "github",
      connectionType: "github",
      status: "healthy" as const,
      grantedScopes: ["repo"],
    };

    const policySnapshot = {
      id: "pol_cz_test",
      tenantId: "iw-customer-zero",
      ...DEFAULT_POLICY_SNAPSHOT,
      approverRoles: ["owner"],
    };

    const fabric = new CapabilityFabric(
      registry,
      new StaticConnectionLookup([candidateConnection]),
      new StaticPolicySource(policySnapshot)
    );

    const prepared = await fabric.prepareAction({
      intent: {
        capabilityId: "crm.task.create",
        input: { accountId: "acc_test_123" },
        connectionId: "managed:devin:github",
        preferredProvider: "github",
      },
      actor: {
        actorId: "usr_test",
        actorType: "human",
        tenantId: "iw-customer-zero",
        workspaceId: "ws_customer_zero",
        roles: ["owner"],
        permissions: ["capability.execute"],
      },
      context: {
        workId: "work_test",
        entityId: "acc_test_123",
        correlationId: "corr_test",
        origin: "workbench",
      },
      expectedEffects: [
        {
          description: "create task",
          targetId: "acc_test_123",
          assertions: {
            accountId: "acc_test_123",
            verifiedInSourceProvider: true,
          },
        },
      ],
    });

    expect(isHealthy(prepared)).toBe(true);
    if (!isHealthy(prepared)) return;

    const { plan, decision } = prepared.data;

    const approval = await issueApprovalToken({
      decision,
      approver: {
        actorId: "usr_test",
        actorType: "human",
        tenantId: "iw-customer-zero",
        workspaceId: "ws_customer_zero",
        roles: ["owner"],
        permissions: ["capability.execute"],
      },
      policy: policySnapshot,
      connectionId: plan.connectionId,
      secret: "test_secret_32_characters_minimum_len",
    });

    const token = approval.token;

    const mockStore = {
      async getExecutionPlan() {
        return plan as any;
      },
      async getGovernanceDecision() {
        return decision as any;
      },
    };

    // First execution must succeed
    const res1 = await executeGoverned({
      command: {
        executionPlanId: plan.id,
        tenantId: plan.tenantId,
        workspaceId: plan.workspaceId,
        actorId: plan.actorId,
        governanceDecisionId: decision.id,
        approvalToken: token,
        capabilityId: plan.capabilityId,
        toolCapabilityId: plan.toolCapabilityId,
        connectionId: plan.connectionId,
        idempotencyKey: plan.idempotencyKey,
        normalizedInput: plan.normalizedInput,
      },
      store: mockStore,
      replayStore,
      idempotencyStore,
      adapters,
      approvalSecret: "test_secret_32_characters_minimum_len",
    });

    expect(res1.complete).toBe(true);
    expect(res1.reconciliation.state).toBe("reconciled");

    // Second execution with identical approval token must throw AuthorityError via replay protection
    await expect(
      executeGoverned({
        command: {
          executionPlanId: plan.id,
          tenantId: plan.tenantId,
          workspaceId: plan.workspaceId,
          actorId: plan.actorId,
          governanceDecisionId: decision.id,
          approvalToken: token,
          capabilityId: plan.capabilityId,
          toolCapabilityId: plan.toolCapabilityId,
          connectionId: plan.connectionId,
          idempotencyKey: plan.idempotencyKey,
          normalizedInput: plan.normalizedInput,
        },
        store: mockStore,
        replayStore,
        idempotencyStore,
        adapters,
        approvalSecret: "test_secret_32_characters_minimum_len",
      })
    ).rejects.toThrow("Approval token has already been used");
  });
});

describe("PR-04 & PR-06: Cryptographic Receipt Integrity & Tamper Resistance (Gate G4 & G6)", () => {
  const secret = "test_signing_secret_hmac_sha256";

  it("signs and verifies an execution receipt payload cryptographically", () => {
    const payload = {
      execution_id: "exe_cz_gate_test",
      workId: "work_cz_gate_test",
      tenantId: "iw-customer-zero",
      status: "completed",
      reconciliation: {
        state: "reconciled",
        reconciledAt: new Date().toISOString(),
      },
      externalProviderEvidence: {
        provider: "github",
        repository: "SpineInnovTech/spineworkspace-live",
        issueNumber: 65,
        commentId: 999888,
      },
    };

    const signed = signExecutionPayload(payload, secret);
    expect(signed.signature).toBeDefined();
    expect(signed.manifestDigest).toBeDefined();

    const verification = verifyReceiptCryptographically(signed, secret);
    expect(verification.valid).toBe(true);
    expect(verification.cryptographicallyVerified).toBe(true);
  });

  it("detects tampering when payload fields are modified after signing", () => {
    const payload = {
      execution_id: "exe_cz_gate_test",
      workId: "work_cz_gate_test",
      tenantId: "iw-customer-zero",
      status: "completed",
    };

    const signed = signExecutionPayload(payload, secret);

    // Tamper with the tenantId
    const tampered = { ...signed, tenantId: "adversary_tenant" };
    const verification = verifyReceiptCryptographically(tampered, secret);

    expect(verification.valid).toBe(false);
    expect(verification.cryptographicallyVerified).toBe(false);
  });
});

describe("PR-05: L1 Workbench Projection Coverage Contract (Gate G5)", () => {
  it("evaluates Account 360 projection coverage and leaves missing domains visibly unavailable", () => {
    const discovered = [
      {
        id: "crm.account.read",
        name: "CRM Account Read",
        description: "Read account details",
        provider: "pipedrive-openapi",
        status: "active" as const,
        category: "crm",
        scopes: ["crm:read"],
        riskLevel: "low" as const,
        approvalRequired: false,
      },
      {
        id: "work.item.list",
        name: "Work Coordination",
        description: "Manage work units",
        provider: "github",
        status: "active" as const,
        category: "work",
        scopes: ["work:read"],
        riskLevel: "low" as const,
        approvalRequired: false,
      },
    ];

    const coverage = evaluateWorkbenchProjectionCoverage({
      projectionId: "view:account-360",
      capabilities: discovered,
    });

    expect(coverage.eligibility).not.toBe("UNAVAILABLE");
    expect(coverage.satisfiedDomains).toContain("customer");
    expect(coverage.satisfiedDomains).toContain("work");
    // Commercial is not in discovered capabilities, so it must be explicitly reported as missing
    expect(coverage.missingRequiredDomains).toContain("commercial");
  });
});
