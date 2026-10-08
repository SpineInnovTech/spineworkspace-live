import { NextResponse, type NextRequest } from "next/server";
import { gatewayFetch, GatewayError, getTenantId } from "@/lib/gateway/proxy";
import { createTraceId } from "@/lib/trace";
import type { ActionLedgerEntry, LedgerPolicyDecision } from "@/lib/platform/action-ledger";

/**
 * GET /api/platform/v1/actions/ledger
 *
 * The operator-readable Action Ledger: proposal -> approval -> execution ->
 * reconciliation, with terminal states. Composition follows the same rules
 * as workspace discovery: tenant scope from authenticated identity, one
 * typed response, correlation ID propagated to every upstream call.
 *
 * Degraded behavior: when upstream proposal history is unavailable the
 * ledger returns source:"unavailable" with a reason — never an empty list
 * that could be mistaken for "no governed actions have ever run".
 */

interface ActionLedgerResponse {
  version: "v1";
  generatedAt: string;
  correlationId: string;
  items: ActionLedgerEntry[];
  source: "canonical" | "unavailable";
  reason?: string;
}

export async function GET(request: NextRequest) {
  const correlationId =
    request.headers.get("x-correlation-id") || request.headers.get("x-trace-id") || createTraceId();

  let tenantId = "";
  try {
    tenantId = await getTenantId();
  } catch (e) {
    if (e instanceof GatewayError && (e.status === 401 || e.status === 403 || e.status === 503)) {
      return NextResponse.json(
        { error: e.message, code: e.status === 401 ? "UNAUTHENTICATED" : "TENANT_REQUIRED" },
        { status: e.status === 503 ? 503 : e.status }
      );
    }
    throw e;
  }

  let items: ActionLedgerEntry[] = [];
  let source: ActionLedgerResponse["source"] = "canonical";
  let reason: string | undefined;

  try {
    const upstream = await gatewayFetch<
      Array<{
        id: string;
        title?: string;
        status?: string;
        confidenceScore?: number;
        reasoning?: string;
        relatedSignals?: string[];
        evidenceRefs?: string[];
        createdAt?: string;
        expiresAt?: string;
        version?: string;
        tenantId?: string;
        policyDecision?: string;
        policyRefs?: string[];
        riskLevel?: string;
        decidedBy?: string;
        decidedAt?: string;
        decisionStatus?: string;
        comment?: string;
        executionStatus?: string;
        idempotencyKey?: string;
        executionEvidenceRefs?: string[];
        reconciliationStatus?: string;
        retryCount?: number;
        retryable?: boolean;
        spineRevision?: string;
        principalId?: string;
        role?: string;
      }>
    >("/api/v1/proposals/history", {
      query: { tenantId, limit: 50 },
      headers: { "x-correlation-id": correlationId },
    });

    items = (upstream ?? []).map((p) => ({
      operationId: `op_${p.id}`,
      correlationId,
      actor: {
        principalId: p.principalId ?? "unknown",
        tenantId: p.tenantId ?? tenantId,
        role: p.role,
      },
      proposal: {
        id: p.id,
        version: p.version ?? "v1",
        title: p.title ?? p.id,
        confidenceScore: p.confidenceScore,
        reasoning: p.reasoning,
        relatedSignals: p.relatedSignals ?? [],
        evidenceRefs: p.evidenceRefs ?? [],
        createdAt: p.createdAt ?? new Date().toISOString(),
        expiresAt: p.expiresAt,
      },
      policy: {
        decision: normalizePolicy(p.policyDecision),
        policyRefs: p.policyRefs ?? [],
        riskLevel: p.riskLevel === "low" || p.riskLevel === "high" ? p.riskLevel : "medium",
      },
      ...(p.decisionStatus
        ? {
            decision: {
              status:
                p.decisionStatus === "approved" ? ("approved" as const) : ("rejected" as const),
              decidedBy: p.decidedBy ?? "unknown",
              decidedAt: p.decidedAt ?? new Date().toISOString(),
              comment: p.comment,
            },
          }
        : {}),
      ...(p.executionStatus
        ? {
            execution: {
              status:
                p.executionStatus === "queued" ||
                p.executionStatus === "running" ||
                p.executionStatus === "succeeded"
                  ? p.executionStatus
                  : ("failed" as const),
              idempotencyKey: p.idempotencyKey,
              evidenceRefs: p.executionEvidenceRefs ?? [],
              reconciliationStatus:
                p.reconciliationStatus === "reconciled" || p.reconciliationStatus === "mismatch"
                  ? p.reconciliationStatus
                  : "pending",
              retryCount: p.retryCount ?? 0,
              retryable: p.retryable ?? false,
            },
          }
        : {}),
      ...(p.reconciliationStatus
        ? {
            reconciliation: {
              status:
                p.reconciliationStatus === "reconciled" || p.reconciliationStatus === "mismatch"
                  ? p.reconciliationStatus
                  : ("pending" as const),
              spineRevision: p.spineRevision,
            },
          }
        : {}),
    }));
  } catch {
    source = "unavailable";
    reason = "Proposal history is not reachable from the Gateway; ledger is degraded.";
  }

  const response: ActionLedgerResponse = {
    version: "v1",
    generatedAt: new Date().toISOString(),
    correlationId,
    items,
    source,
    ...(reason ? { reason } : {}),
  };

  return NextResponse.json(response, {
    headers: {
      "x-correlation-id": correlationId,
      "cache-control": "private, max-age=0, must-revalidate",
    },
  });
}

function normalizePolicy(raw: string | undefined): LedgerPolicyDecision {
  return raw === "allowed" || raw === "blocked" ? raw : "approval_required";
}
