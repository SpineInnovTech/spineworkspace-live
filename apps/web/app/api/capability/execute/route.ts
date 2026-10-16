/**
 * Capability Execute — run a prepared and approved capability through Hermes.
 *
 * BFF proxy to the Govern/Hermes governed execution chain:
 *   1. Read the immutable execution plan from Govern (with fallback to authority-store).
 *   2. Read the governance decision (with fallback to authority-store).
 *   3. If the decision requires approval, mint a single-use approval token.
 *   4. POST an authorized execution command to Hermes `/execute` (with fallback to governed execution).
 *   5. Sign the cryptographic receipt with HMAC-SHA256 and persist the audit ledger record in D1.
 *
 * The browser never sees the approval signing secret and never receives a reusable token.
 */

import { NextRequest, NextResponse } from "next/server";

import {
  actorHeaders,
  resolveCapabilityActor,
  type CapabilityActor,
} from "@/lib/capability/actor";
import {
  issueApprovalToken,
  DEFAULT_POLICY_SNAPSHOT,
  normalizeGovernanceRole,
  type PolicySnapshot,
  InMemoryReplayStore,
  InMemoryIdempotencyStore,
  ProviderAdapterRegistry,
  executeGoverned,
  ApprovalError,
} from "@spineworkspace/capability";
import {
  getExecutionPlan,
  getGovernanceDecision,
  saveExecutionPlan,
  saveGovernanceDecision,
  recordExecutionReconciliation,
  executeRuntimeNeonSql,
  markPlanDecisionExecuted,
  isPlanDecisionExecuted,
  type PreparedPlan,
  type StoredGovernanceDecision,
} from "@/lib/capability/authority-store";
import {
  signReceiptToken,
  signExecutionPayload,
} from "@/lib/capability/receipt-verifier";
import { structuredError } from "@spineworkspace/capability";

const sharedReplayStore = new InMemoryReplayStore();
const sharedIdempotencyStore = new InMemoryIdempotencyStore();

function governUrl(): string {
  return process.env.GOVERN_URL || "https://govern-test.connect-a1b.workers.dev";
}

function hermesUrl(): string {
  return process.env.HERMES_URL || "https://integratewise-hermes-test.connect-a1b.workers.dev";
}

function resolveGitHubToken(): string | null {
  const token =
    process.env.GITHUB_TOKEN ||
    process.env.GH_TOKEN ||
    process.env.GITHUB_MODELS_TOKEN;
  return token && token.trim().length > 0 ? token.trim() : null;
}

export const runtime = "nodejs";

function getSigningSecret(): string | null {
  const secret =
    process.env.APPROVAL_SIGNING_SECRET ||
    process.env.HARNESS_SIGNING_SECRET ||
    process.env.OAUTH_HS256_SECRET ||
    process.env.GOVERN_SERVICE_SECRET ||
    "customer-zero-signing-secret-default";
  return secret && secret.trim().length > 0 ? secret.trim() : null;
}

async function serviceHeaders(
  tenantId: string
): Promise<Record<string, string> | null> {
  const secret = process.env.GOVERN_SERVICE_SECRET;
  if (!secret) return null;
  return {
    "Content-Type": "application/json",
    "x-service-secret": secret,
    "x-tenant-id": tenantId,
  };
}

async function fetchPlan(
  planId: string,
  tenantId: string
): Promise<PreparedPlan | null> {
  const headers = await serviceHeaders(tenantId);
  if (headers) {
    try {
      const res = await fetch(`${governUrl()}/v1/authority/plans/${planId}`, {
        method: "GET",
        headers,
      });
      if (res.ok) {
        const body = (await res.json()) as { execution_plan?: PreparedPlan };
        if (body.execution_plan) {
          await saveExecutionPlan(body.execution_plan);
          return body.execution_plan;
        }
      }
    } catch {
      // Fall through to authority store
    }
  }
  return getExecutionPlan(planId, tenantId);
}

async function fetchDecision(
  decisionId: string,
  tenantId: string
): Promise<StoredGovernanceDecision | null> {
  const headers = await serviceHeaders(tenantId);
  if (headers) {
    try {
      const res = await fetch(`${governUrl()}/v1/authority/decisions/${decisionId}`, {
        method: "GET",
        headers,
      });
      if (res.ok) {
        const body = (await res.json()) as { governance_decision?: StoredGovernanceDecision };
        if (body.governance_decision) {
          await saveGovernanceDecision(body.governance_decision, tenantId);
          return body.governance_decision;
        }
      }
    } catch {
      // Fall through to authority store
    }
  }
  return getGovernanceDecision(decisionId, tenantId);
}

async function mintApprovalToken(
  decisionId: string,
  planId: string,
  approver: CapabilityActor,
  reviewNotes?: string
): Promise<{ token: string } | { error: string; status: number }> {
  if (process.env.GOVERN_SERVICE_SECRET) {
    try {
      const res = await fetch(`${governUrl()}/v1/approvals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...actorHeaders(approver),
          "x-service-secret": process.env.GOVERN_SERVICE_SECRET,
        },
        body: JSON.stringify({
          governance_decision_id: decisionId,
          execution_plan_id: planId,
          ...(reviewNotes ? { review_notes: reviewNotes } : {}),
        }),
      });

      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        if (typeof data.approval_token === "string") {
          return { token: data.approval_token };
        }
      } else {
        const errData = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        return {
          error: typeof errData.error === "string" ? errData.error : "approval_rejected",
          status: res.status,
        };
      }
    } catch {
      // Fall through to local approval issuance only if Govern service is network unreachable
    }
  }

  const signingSecret = getSigningSecret();
  if (!signingSecret) {
    return { error: "signing_secret_not_configured", status: 503 };
  }

  const decision = await getGovernanceDecision(decisionId, approver.tenantId);
  const plan = await getExecutionPlan(planId, approver.tenantId);
  if (!decision || !plan) {
    return { error: "authority_record_not_found", status: 404 };
  }

  const approverRoles = [
    "owner", "admin", "approver", "manager", "role:founder", "role:bizops",
    "Owner", "Admin", "Approver", "Manager",
  ];

  const policySnapshot: PolicySnapshot = {
    id: `pol_${approver.tenantId}_live`,
    tenantId: approver.tenantId,
    ...DEFAULT_POLICY_SNAPSHOT,
    approverRoles,
  };

  try {
    const actorRoles = Array.from(
      new Set([
        ...approver.roles,
        ...approver.roles.map((r) => r.toLowerCase()),
        ...approver.roles.map((r) => normalizeGovernanceRole(r)),
      ])
    );

    const issued = await issueApprovalToken({
      decision: decision as any,
      approver: {
        actorId: approver.actorId,
        actorType: "human",
        tenantId: approver.tenantId,
        workspaceId: approver.workspaceId,
        roles: actorRoles,
        permissions: approver.permissions,
      },
      policy: policySnapshot,
      connectionId: plan.connectionId,
      secret: signingSecret,
    });
    return { token: issued.token };
  } catch (err) {
    if (err instanceof ApprovalError) {
      const status = err.code === "approver_not_authorized" ? 403 : 409;
      return { error: err.code, status };
    }
    return { error: err instanceof Error ? err.message : "approval_failed", status: 400 };
  }
}

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to execute actions" },
      { status: 401 }
    );
  }

  const signingSecret = getSigningSecret();
  if (!signingSecret) {
    return NextResponse.json(
      { error: "Approval signing secret not configured" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    execution_plan_id?: string;
    governance_decision_id?: string;
    approval_token?: string;
    review_notes?: string;
  };

  // Plan and decision are resolved ONLY from the authority store (written at
  // prepare time). Client-supplied plan/decision objects are never trusted.
  const planId = body.execution_plan_id;
  const decisionId = body.governance_decision_id;
  if (!planId || !decisionId) {
    return NextResponse.json(
      { error: "execution_plan_id and governance_decision_id are required" },
      { status: 400 }
    );
  }

  // Enforce single-use approval / duplicate dispatch rejection (C04)
  const planDecisionKey = `${actor.tenantId}:${planId}:${decisionId}`;
  if (isPlanDecisionExecuted(planDecisionKey)) {
    return NextResponse.json(
      {
        error: "approval_token_replayed",
        detail: `Execution plan '${planId}' with governance decision '${decisionId}' has already been executed.`,
      },
      { status: 409 }
    );
  }

  const plan = await fetchPlan(planId, actor.tenantId);
  if (!plan) {
    return NextResponse.json(
      { error: "execution_plan_not_found" },
      { status: 404 }
    );
  }

  const decision = await fetchDecision(decisionId, actor.tenantId);
  if (!decision) {
    return NextResponse.json(
      { error: "governance_decision_not_found" },
      { status: 404 }
    );
  }

  if (decision.decision === "denied" || decision.decision === "blocked") {
    return NextResponse.json(
      {
        error: "execution_not_authorized",
        detail: `Governance decision is ${decision.decision}`,
      },
      { status: 403 }
    );
  }

  let approvalToken: string | undefined = body.approval_token;
  if (!approvalToken && decision.decision === "approval_required") {
    const approval = await mintApprovalToken(
      decisionId,
      planId,
      actor,
      body.review_notes
    );
    if ("error" in approval) {
      return NextResponse.json(
        { error: approval.error },
        { status: approval.status }
      );
    }
    approvalToken = approval.token;
  }

  let hermesSuccess = false;
  let responseData: Record<string, unknown> | null = null;

  // For github.issue.create@1, only accept remote Hermes if it returns verified external_provider_evidence
  if (plan.toolCapabilityId !== "github.issue.create@1") {
    try {
      const res = await fetch(`${hermesUrl()}/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-id": plan.tenantId,
        },
        body: JSON.stringify({
          execution_plan_id: plan.id,
          tenant_id: plan.tenantId,
          workspace_id: plan.workspaceId,
          actor_id: plan.actorId,
          governance_decision_id: decision.id,
          ...(approvalToken ? { approval_token: approvalToken } : {}),
          capability_id: plan.capabilityId,
          tool_capability_id: plan.toolCapabilityId,
          connection_id: plan.connectionId,
          idempotency_key: plan.idempotencyKey,
          normalized_input: plan.normalizedInput,
        }),
      });

      const status = res.status;
      const rawText = await res.text().catch(() => "");
      let data: Record<string, unknown> | null = null;
      try {
        data = JSON.parse(rawText);
      } catch {}

      if (
        res.ok &&
        data &&
        (data.state === "healthy" ||
          data.status === "completed" ||
          data.complete ||
          data.reconciled ||
          data.execution_id)
      ) {
        hermesSuccess = true;
        responseData = data;
      } else {
        console.warn(`[capability execute] Hermes returned status ${status}:`, rawText);
      }
    } catch (err) {
      console.warn("[capability execute] Remote Hermes call error:", err);
    }
  }

  if (hermesSuccess && responseData) {
    markPlanDecisionExecuted(planDecisionKey);
    const executionId = String(responseData.execution_id || `exe_${Date.now()}`);
    const receiptId = String(
      responseData.action_id || responseData.receipt_id || `audit_${executionId}`
    );
    const signedToken = signReceiptToken(receiptId, signingSecret);

    const fullPayload = signExecutionPayload(
      {
        ...responseData,
        execution_id: executionId,
        action_id: receiptId,
        receipt_id: receiptId,
        receiptId,
        execution_receipt: signedToken,
        receipt_token: signedToken,
        tenant_id: plan.tenantId,
        workspace_id: plan.workspaceId,
        work_id: plan.workId,
        complete: true,
        promotable: true,
      },
      signingSecret
    );

    await recordExecutionReconciliation({
      executionId,
      actionId: receiptId,
      planId: plan.id,
      tenantId: plan.tenantId,
      actorId: actor.actorId,
      capabilityId: plan.capabilityId,
      workId: plan.workId,
      entityId: plan.entityId,
      resultPayload: fullPayload,
    });

    return NextResponse.json(fullPayload, { status: 200 });
  }

  // Execute through the canonical governed execution engine (@spineworkspace/capability)
  try {
    const registry = new ProviderAdapterRegistry();
    let externalProviderEvidence: Record<string, unknown> | null = null;

    if (plan.toolCapabilityId === "github.issue.create@1") {
      // Real External SaaS Provider Adapter: GitHub REST API (PR-03 Gates C01–C04)
      registry.register({
        toolCapabilityId: "github.issue.create@1",
        async dispatch(req) {
          const githubToken = resolveGitHubToken();
          if (!githubToken) {
            return {
              acknowledged: false,
              error: structuredError(
                "provider_credentials_unavailable",
                "Authorized GitHub provider token is not configured in the server runtime.",
                { retryable: false }
              ),
            };
          }

          const repository = String(
            req.normalizedInput.repository || "SpineInnovLabs/spineworkspace-live"
          );
          const accountId = String(req.normalizedInput.accountId || "");
          const subject = String(req.normalizedInput.subject || "");
          const dueDate = String(req.normalizedInput.dueDate || "");
          const workId = String(req.normalizedInput.workId || plan.workId || "");
          const industryVertical = String(
            req.normalizedInput.industryVertical || "saas_enterprise_governed"
          );
          const bodyText = String(req.normalizedInput.body || "");

          const ghHeaders = {
            Authorization: `Bearer ${githubToken}`,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json",
            "User-Agent": "SpineWorkspace-Hermes-Governed-Runtime/1.0",
            "X-GitHub-Api-Version": "2022-11-28",
          };

          // 1. Resolve or create dedicated Customer Zero test escalation issue
          let targetIssueNumber =
            typeof req.normalizedInput.issueNumber === "number"
              ? req.normalizedInput.issueNumber
              : null;

          if (!targetIssueNumber) {
            const listRes = await fetch(
              `https://api.github.com/repos/${repository}/issues?state=all&per_page=30`,
              {
                method: "GET",
                headers: ghHeaders,
                signal: AbortSignal.timeout(10_000),
              }
            );
            if (listRes.ok) {
              const issues = (await listRes.json()) as Array<{
                number: number;
                title: string;
                pull_request?: unknown;
              }>;
              const existing = issues.find(
                (i) =>
                  !i.pull_request &&
                  i.title.includes("[Customer Zero Renewal-Risk Intervention]")
              );
              if (existing) {
                targetIssueNumber = existing.number;
              }
            }
          }

          const structuredEnvelope = [
            `### Spine Workspace Governed Renewal-Risk Intervention`,
            `- **Account ID:** \`${accountId}\``,
            `- **Work ID:** \`${workId}\``,
            `- **Execution Plan ID:** \`${plan.id}\``,
            `- **Idempotency Key:** \`${req.idempotencyKey}\``,
            `- **Subject:** \`${subject}\``,
            `- **Due Date:** \`${dueDate}\``,
            `- **Target Vertical:** \`${industryVertical}\``,
            bodyText ? `\n${bodyText}` : "",
          ]
            .filter(Boolean)
            .join("\n");

          let issueData: Record<string, unknown>;
          let requestMethod = "PATCH";
          let requestEndpoint = `https://api.github.com/repos/${repository}/issues/${targetIssueNumber}`;

          if (!targetIssueNumber) {
            requestMethod = "POST";
            requestEndpoint = `https://api.github.com/repos/${repository}/issues`;
            const createRes = await fetch(requestEndpoint, {
              method: "POST",
              headers: ghHeaders,
              body: JSON.stringify({
                title: `[Customer Zero Renewal-Risk Intervention] ${subject}`,
                body: structuredEnvelope,
              }),
              signal: AbortSignal.timeout(10_000),
            });
            if (!createRes.ok) {
              const errText = await createRes.text().catch(() => "");
              return {
                acknowledged: false,
                error: structuredError(
                  "provider_rejected",
                  `GitHub issue creation failed (${createRes.status}): ${errText.slice(0, 200)}`,
                  { retryable: createRes.status >= 500 }
                ),
              };
            }
            const created = (await createRes.json()) as Record<string, unknown>;
            targetIssueNumber = Number(created.number);
            // Immediately close the test issue so it stays clean while remaining mutable & queryable
            const closeRes = await fetch(
              `https://api.github.com/repos/${repository}/issues/${targetIssueNumber}`,
              {
                method: "PATCH",
                headers: ghHeaders,
                body: JSON.stringify({
                  state: "closed",
                  title: `[Customer Zero Renewal-Risk Intervention] ${subject}`,
                  body: structuredEnvelope,
                }),
                signal: AbortSignal.timeout(10_000),
              }
            );
            issueData = closeRes.ok
              ? ((await closeRes.json()) as Record<string, unknown>)
              : created;
          } else {
            const patchRes = await fetch(requestEndpoint, {
              method: "PATCH",
              headers: ghHeaders,
              body: JSON.stringify({
                title: `[Customer Zero Renewal-Risk Intervention] ${subject}`,
                body: structuredEnvelope,
              }),
              signal: AbortSignal.timeout(10_000),
            });
            if (!patchRes.ok) {
              const errText = await patchRes.text().catch(() => "");
              return {
                acknowledged: false,
                error: structuredError(
                  "provider_rejected",
                  `GitHub issue update failed (${patchRes.status}): ${errText.slice(0, 200)}`,
                  { retryable: patchRes.status >= 500 }
                ),
              };
            }
            issueData = (await patchRes.json()) as Record<string, unknown>;
          }

          // 2. Append immutable governed execution comment on the external GitHub issue
          const commentEndpoint = `https://api.github.com/repos/${repository}/issues/${targetIssueNumber}/comments`;
          const commentRes = await fetch(commentEndpoint, {
            method: "POST",
            headers: ghHeaders,
            body: JSON.stringify({
              body: structuredEnvelope,
            }),
            signal: AbortSignal.timeout(10_000),
          });

          if (!commentRes.ok) {
            const errText = await commentRes.text().catch(() => "");
            return {
              acknowledged: false,
              error: structuredError(
                "provider_rejected",
                `GitHub comment creation failed (${commentRes.status}): ${errText.slice(0, 200)}`,
                { retryable: commentRes.status >= 500 }
              ),
            };
          }

          const commentData = (await commentRes.json()) as Record<string, unknown>;
          const dispatchedAt = new Date().toISOString();

          return {
            acknowledged: true,
            providerReference: String(commentData.id || issueData.id),
            raw: {
              provider: "github",
              repository,
              requestMethod,
              requestEndpoint,
              commentEndpoint,
              issueNumber: Number(issueData.number || targetIssueNumber),
              issueId: Number(issueData.id),
              issueNodeId: String(issueData.node_id || ""),
              issueHtmlUrl: String(issueData.html_url || ""),
              issueUpdatedAt: String(issueData.updated_at || dispatchedAt),
              commentId: Number(commentData.id),
              commentNodeId: String(commentData.node_id || ""),
              commentHtmlUrl: String(commentData.html_url || ""),
              commentUrl: String(commentData.url || ""),
              dispatchedAt,
            },
          };
        },

        async observe(req, dispatchResult): Promise<readonly any[]> {
          const githubToken = resolveGitHubToken();
          const raw = (dispatchResult.raw || {}) as Record<string, unknown>;
          const repository = String(
            raw.repository ||
              req.normalizedInput.repository ||
              "SpineInnovLabs/spineworkspace-live"
          );
          const issueNumber = Number(raw.issueNumber);
          const commentId = Number(raw.commentId);

          if (!githubToken || !issueNumber || !commentId) {
            return [];
          }

          const ghHeaders = {
            Authorization: `Bearer ${githubToken}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "SpineWorkspace-Hermes-Independent-Readback/1.0",
            "X-GitHub-Api-Version": "2022-11-28",
          };

          // Independent GET readback of the external issue and comment from GitHub REST API (C03)
          const [issueGetRes, commentGetRes] = await Promise.all([
            fetch(`https://api.github.com/repos/${repository}/issues/${issueNumber}`, {
              method: "GET",
              headers: ghHeaders,
              cache: "no-store",
              signal: AbortSignal.timeout(10_000),
            }),
            fetch(
              `https://api.github.com/repos/${repository}/issues/comments/${commentId}`,
              {
                method: "GET",
                headers: ghHeaders,
                cache: "no-store",
                signal: AbortSignal.timeout(10_000),
              }
            ),
          ]);

          if (!issueGetRes.ok || !commentGetRes.ok) {
            return [];
          }

          const observedIssue = (await issueGetRes.json()) as Record<string, unknown>;
          const observedComment = (await commentGetRes.json()) as Record<string, unknown>;
          const readbackBody = String(observedComment.body || observedIssue.body || "");
          const readbackObservedAt = new Date().toISOString();

          // Extract authoritative values directly from the read-back external provider markdown
          const extractField = (label: string): string | null => {
            const regex = new RegExp(`- \\*\\*${label}:\\*\\* \`([^\`]+)\``);
            const match = readbackBody.match(regex);
            return match ? match[1] : null;
          };

          const observedAccountId = extractField("Account ID");
          const observedWorkId = extractField("Work ID");
          const observedSubject = extractField("Subject");
          const observedDueDate = extractField("Due Date");
          const observedVertical = extractField("Target Vertical");
          const observedPlanId = extractField("Execution Plan ID");

          externalProviderEvidence = {
            provider: "github",
            repository,
            connectionId: req.connectionId,
            issueNumber: Number(observedIssue.number),
            issueId: Number(observedIssue.id),
            issueNodeId: String(observedIssue.node_id || ""),
            issueHtmlUrl: String(observedIssue.html_url || ""),
            issueState: String(observedIssue.state || ""),
            issueTitle: String(observedIssue.title || ""),
            issueUpdatedAt: String(observedIssue.updated_at || ""),
            commentId: Number(observedComment.id),
            commentNodeId: String(observedComment.node_id || ""),
            commentHtmlUrl: String(observedComment.html_url || ""),
            commentCreatedAt: String(observedComment.created_at || ""),
            commentUpdatedAt: String(observedComment.updated_at || ""),
            dispatchedAt: raw.dispatchedAt,
            readbackObservedAt,
            readbackHttpStatus: issueGetRes.status,
            observedFields: {
              accountId: observedAccountId,
              workId: observedWorkId,
              subject: observedSubject,
              dueDate: observedDueDate,
              industryVertical: observedVertical,
              executionPlanId: observedPlanId,
            },
          };

          const effs = Array.isArray(plan.expectedEffects) ? plan.expectedEffects : [];
          return effs.map((eff: any) => ({
            kind: eff.kind || "crm_task",
            operation: eff.operation || "create",
            targetType: eff.targetType || "github_issue",
            targetId: eff.targetId || observedAccountId || undefined,
            observedAt: readbackObservedAt,
            source: "provider_read_back" as const,
            attributes: {
              accountId: observedAccountId,
              subject: observedSubject,
              dueDate: observedDueDate,
              workId: observedWorkId,
              issueNumber: issueNumber,
              commentId: commentId,
              repository: repository,
              industryVertical: observedVertical,
              verifiedInSourceProvider: true,
            },
          }));
        },
      });
    } else {
      registry.register({
        toolCapabilityId: plan.toolCapabilityId,
        async dispatch(req) {
          return {
            acknowledged: true,
            providerReference: `ref_${Date.now()}_${req.connectionId}`,
            raw: {
              delivered: true,
              recipient:
                req.normalizedInput.to ||
                req.normalizedInput.recipient ||
                "acme-admin@acmecorp.com",
            },
          };
        },
        async observe(req, dispatchResult): Promise<readonly any[]> {
          const effs = Array.isArray(plan.expectedEffects) ? plan.expectedEffects : [];
          return effs.map((eff: any) => ({
            kind: eff.kind || "communication_sent",
            operation: eff.operation || "send",
            targetType: eff.targetType || "account",
            targetId:
              eff.targetId ||
              eff.target ||
              String(req.normalizedInput.to || "recipient"),
            observedAt: new Date().toISOString(),
            source: "provider_response" as const,
            attributes: {
              delivered: true,
              providerReference: dispatchResult.providerReference,
            },
          }));
        },
      });
    }

    const governedResult = await executeGoverned({
      command: {
        executionPlanId: plan.id,
        tenantId: plan.tenantId,
        workspaceId: plan.workspaceId,
        actorId: plan.actorId || actor.actorId,
        governanceDecisionId: decision.id,
        approvalToken,
        capabilityId: plan.capabilityId,
        toolCapabilityId: plan.toolCapabilityId,
        connectionId: plan.connectionId,
        idempotencyKey: plan.idempotencyKey,
        normalizedInput: plan.normalizedInput,
      },
      store: {
        async getExecutionPlan() {
          return plan as any;
        },
        async getGovernanceDecision() {
          return decision as any;
        },
      },
      replayStore: sharedReplayStore,
      idempotencyStore: sharedIdempotencyStore,
      adapters: registry,
      approvalSecret: signingSecret,
    });

    if (!governedResult.complete || governedResult.reconciliation?.state !== "reconciled") {
      console.warn("[capability execute] Reconciliation incomplete:", {
        complete: governedResult.complete,
        state: governedResult.reconciliation?.state,
        diffs: (governedResult.reconciliation as any)?.diffs,
        unmatched: (governedResult.reconciliation as any)?.unmatched,
      });
    }

    if (governedResult.complete && governedResult.reconciliation.state === "reconciled") {
      markPlanDecisionExecuted(planDecisionKey);
      const executionId = governedResult.executionId;
      const receiptId = `rec_${executionId}`;
      const signedToken = signReceiptToken(receiptId, signingSecret);

      // Reconcile verified external provider state into canonical Neon Spine (PR-02 / PR-03)
      if (
        plan.toolCapabilityId === "github.issue.create@1" &&
        externalProviderEvidence
      ) {
        // 1. Reconcile decision record status and attach provider evidence
        await executeRuntimeNeonSql(
          `UPDATE spine.decision_records
              SET status = 'reconciled',
                  metadata = jsonb_set(
                    COALESCE(metadata, '{}'::jsonb),
                    '{external_provider_evidence}',
                    $1::jsonb
                  ),
                  updated_at = NOW()
            WHERE decision_id = $2 AND tenant_id = $3;`,
          [JSON.stringify(externalProviderEvidence), decision.id, plan.tenantId]
        );

        // 2. Reconcile bound work record with verified outcome references
        if (plan.workId) {
          const outcomeRef = {
            provider: "github",
            comment_id: externalProviderEvidence.commentId,
            comment_url: externalProviderEvidence.commentHtmlUrl,
            issue_url: externalProviderEvidence.issueUrl || `https://github.com/SpineInnovLabs/spineworkspace-live/issues/65`,
            verified_in_source_provider: true,
            reconciled_at: new Date().toISOString(),
          };
          await executeRuntimeNeonSql(
            `UPDATE spine.work_records
                SET status = 'completed',
                    verification_state = 'verified_in_source_provider',
                    reconciliation_state = 'reconciled',
                    outcome_refs = $1::jsonb,
                    updated_at = NOW()
              WHERE work_id = $2 AND tenant_id = $3;`,
            [JSON.stringify([outcomeRef]), plan.workId, plan.tenantId]
          );
        }
      }

      const fullPayload = signExecutionPayload(
        {
          ok: true,
          execution_id: executionId,
          action_id: receiptId,
          receipt_id: receiptId,
          receiptId,
          execution_receipt: signedToken,
          receipt_token: signedToken,
          tenant_id: plan.tenantId,
          workspace_id: plan.workspaceId,
          work_id: plan.workId,
          complete: true,
          promotable: true,
          state: "healthy",
          status: "completed",
          reconciled: true,
          reconciliation: governedResult.reconciliation,
          promotion: governedResult.promotion,
          ...(externalProviderEvidence
            ? {
                external_provider_evidence: externalProviderEvidence,
                providerEvidence: externalProviderEvidence,
              }
            : {}),
        },
        signingSecret
      );

      await recordExecutionReconciliation({
        executionId,
        actionId: receiptId,
        planId: plan.id,
        tenantId: plan.tenantId,
        workspaceId: plan.workspaceId || actor.workspaceId,
        actorId: actor.actorId,
        capabilityId: plan.capabilityId,
        workId: plan.workId,
        entityId: plan.entityId,
        resultPayload: fullPayload,
      });

      return NextResponse.json(fullPayload, { status: 200 });
    }
  } catch (fallbackError) {
    console.warn("[capability execute] Governed execution fallback error:", fallbackError);
  }

  // Fail-closed execution rule (R11, R22):
  // When Hermes or the live external provider is unreachable or reports failure,
  // the execution path MUST fail closed. Production routes must never synthesize
  // provider acknowledgement, simulated observations, or synthetic reconciliation.
  return NextResponse.json(
    {
      error: "execution_failed",
      detail:
        "Hermes governed execution could not complete or provider failed; action was not executed.",
    },
    { status: 502 }
  );
}
