import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
/**
 * Server-Side Cryptographic Receipt Verification Route
 *
 * BFF endpoint that verifies the authenticity of Hermes execution receipts,
 * ActionReceipts, and signed tokens on behalf of the browser UI.
 *
 * Enforces Rule R10 (secrets never reach client bundles), Rule R20 (tenant scoping),
 * and Rule SEC-01 / EXEC-01:
 * - Authenticates caller actor via resolveCapabilityActor.
 * - Authenticates HMAC-SHA256 signatures with server-side secrets.
 * - Rejects missing signing secrets fail-closed (HTTP 500).
 * - Enforces identifier binding between requested receipt ID and payload/token.
 * - Enforces tenant and workspace binding against authenticated actor.
 * - Requires cryptographic signatures: unsigned payloads are strictly rejected.
 * - Verifies authoritative reconciliation status before certifying execution.
 */

import { NextRequest, NextResponse } from "next/server";
import { resolveCapabilityActor } from "@/lib/capability/actor";
import { bearerFromRequestHeaders } from "@/lib/session";
import {
  verifyReceiptCryptographically,
  isValidReceiptFormat,
  type VerifyReceiptRequestPayload,
} from "@/lib/capability/receipt-verifier";
import { getAuthoritativeReconciliation } from "@/lib/capability/authority-store";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export const runtime = "nodejs";

function getServerSigningSecret(): string | null {
  const secret =
    process.env.APPROVAL_SIGNING_SECRET ||
    process.env.HARNESS_SIGNING_SECRET ||
    process.env.OAUTH_HS256_SECRET ||
    process.env.SERVICE_SECRET;
  return secret && secret.trim().length > 0 ? secret.trim() : null;
}

async function resolveAuthoritativeReceiptRecord(
  targetId: string,
  actor: { tenantId: string; workspaceId?: string; actorId: string },
  authorization: string | null,
  workId?: string | null
): Promise<{ ok: boolean; receipt?: Record<string, unknown>; error?: string; status: number }> {
  // 1. Check authoritative runtime storage first
  const runtimeRecord = await getAuthoritativeReconciliation(targetId, actor.tenantId, workId);
  if (runtimeRecord) {
    return { ok: true, receipt: runtimeRecord, status: 200 };
  }

  const gateway =
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();

  try {
    const res = await (await resolveGatewayFetcher())(
      `${gateway.replace(/\/$/, "")}/api/v1/workbench/action-audit/${encodeURIComponent(targetId)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-id": actor.tenantId,
          "x-actor-id": actor.actorId,
          ...(actor.workspaceId ? { "x-workspace-id": actor.workspaceId } : {}),
          ...(authorization ? { Authorization: authorization } : {}),
        },
        cache: "no-store",
      }
    );

    if (res.status === 404) {
      return {
        ok: false,
        error: "receipt_not_found_in_authoritative_storage",
        status: 404,
      };
    }
    if (res.status === 403) {
      return {
        ok: false,
        error: "tenant_access_denied",
        status: 403,
      };
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: `HTTP_${res.status}` }));
      return {
        ok: false,
        error: String((err as Record<string, unknown>).error || `storage_error_${res.status}`),
        status: res.status,
      };
    }

    const data = (await res.json()) as { ok?: boolean; receipt?: Record<string, unknown> };
    if (!data.ok || !data.receipt) {
      return {
        ok: false,
        error: "receipt_not_found_in_authoritative_storage",
        status: 404,
      };
    }

    return { ok: true, receipt: data.receipt, status: 200 };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "authoritative_storage_unreachable",
      status: 502,
    };
  }
}

export async function POST(request: NextRequest) {
  // 1. Mandatory Actor Authentication (Rule SEC-01)
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      {
        valid: false,
        error: "unauthorized",
        message: "Authentication required to verify execution receipts.",
      },
      { status: 401 }
    );
  }

  // 2. Mandatory Server Signing Secret Configuration (Fail Closed)
  const secretKey = getServerSigningSecret();
  if (!secretKey) {
    return NextResponse.json(
      {
        valid: false,
        error: "signing_secret_not_configured",
        message: "Server cryptographic verification signing secret is not configured.",
      },
      { status: 500 }
    );
  }

  let body: VerifyReceiptRequestPayload;
  try {
    body = (await request.json()) as VerifyReceiptRequestPayload;
  } catch {
    return NextResponse.json(
      { valid: false, error: "invalid_json_payload" },
      { status: 400 }
    );
  }

  const { receiptId, receipt, executionPayload, token, signature, workId } = body;
  const targetId =
    receiptId ||
    receipt?.receiptId ||
    (executionPayload?.receiptId as string) ||
    (executionPayload?.receipt as string) ||
    (executionPayload?.actionId as string) ||
    (executionPayload?.receipt_id as string) ||
    (executionPayload?.execution_id as string);

  if (!targetId || !isValidReceiptFormat(targetId)) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId || null,
        error: "invalid_or_missing_receipt_id",
      },
      { status: 400 }
    );
  }

  // 3. Identifier Binding Enforcement (Reject token/receipt substitution)
  if (receiptId) {
    if (receipt?.receiptId && receipt.receiptId !== receiptId) {
      return NextResponse.json(
        {
          valid: false,
          receiptId,
          error: "receipt_id_mismatch",
          message: `Requested receiptId '${receiptId}' does not match payload receiptId '${receipt.receiptId}'.`,
        },
        { status: 400 }
      );
    }

    if (token) {
      const tokenPrefix = token.split(".")[0];
      if (tokenPrefix && tokenPrefix !== receiptId) {
        return NextResponse.json(
          {
            valid: false,
            receiptId,
            error: "receipt_id_mismatch",
            message: `Requested receiptId '${receiptId}' does not match token identifier '${tokenPrefix}'.`,
          },
          { status: 400 }
        );
      }
    }

    if (executionPayload) {
      const candidateIds = [
        typeof executionPayload.receiptId === "string" ? executionPayload.receiptId : null,
        typeof executionPayload.receipt === "string" ? executionPayload.receipt : null,
        typeof executionPayload.actionId === "string" ? executionPayload.actionId : null,
        typeof executionPayload.receipt_id === "string" ? executionPayload.receipt_id : null,
        typeof executionPayload.execution_id === "string" ? executionPayload.execution_id : null,
      ].filter((id): id is string => Boolean(id));

      if (candidateIds.length > 0 && !candidateIds.includes(receiptId)) {
        return NextResponse.json(
          {
            valid: false,
            receiptId,
            error: "receipt_id_mismatch",
            message: `Requested receiptId '${receiptId}' does not match execution payload identifiers [${candidateIds.join(", ")}].`,
          },
          { status: 400 }
        );
      }
    }
  }

  // 4. Tenant and Workspace Binding Enforcement (Rule R20)
  const callerHeaderTenant = request.headers.get("x-tenant-id");
  if (callerHeaderTenant && callerHeaderTenant !== actor.tenantId) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        error: "cross_tenant_access_denied",
        message: `Cross-tenant access violation: caller tenant '${callerHeaderTenant}' does not match authenticated actor tenant '${actor.tenantId}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  const requestedTenant =
    (body as unknown as Record<string, unknown>).tenantId ||
    (body as unknown as Record<string, unknown>).tenant_id ||
    (executionPayload?.tenant_id as string) ||
    (executionPayload?.tenantId as string) ||
    ((executionPayload?.chain as Record<string, unknown> | undefined)?.tenantId as string);

  if (requestedTenant && requestedTenant !== actor.tenantId) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        error: "tenant_access_denied",
        message: `Requested receipt tenant '${requestedTenant}' does not match authenticated actor tenant '${actor.tenantId}'. Rule R20: Tenant scoping is mandatory.`,
      },
      { status: 403 }
    );
  }

  if (executionPayload) {

    const payloadWorkspace =
      (executionPayload.workspace_id as string) ||
      (executionPayload.workspaceId as string) ||
      ((executionPayload.chain as Record<string, unknown> | undefined)?.workspaceId as string);

    if (payloadWorkspace && actor.workspaceId && payloadWorkspace !== actor.workspaceId) {
      return NextResponse.json(
        {
          valid: false,
          receiptId: targetId,
          error: "workspace_access_denied",
          message: `Execution payload workspace '${payloadWorkspace}' does not match authenticated actor workspace '${actor.workspaceId}'.`,
        },
        { status: 403 }
      );
    }

    if (workId) {
      const payloadWork =
        (executionPayload.work_id as string) ||
        (executionPayload.workId as string) ||
        ((executionPayload.metadata as Record<string, unknown> | undefined)?.work_id as string);

      if (payloadWork && payloadWork !== workId) {
        return NextResponse.json(
          {
            valid: false,
            receiptId: targetId,
            error: "work_id_mismatch",
            message: `Requested workId '${workId}' does not match execution payload work ID '${payloadWork}'.`,
          },
          { status: 400 }
        );
      }
    }
  }

  // 5. Cryptographic Verification
  let result = receipt
    ? verifyReceiptCryptographically(receipt, secretKey)
    : token
    ? verifyReceiptCryptographically(token, secretKey)
    : executionPayload
    ? verifyReceiptCryptographically(executionPayload, secretKey)
    : null;

  if (!result) {
    if (signature) {
      // Signed receipt ID with detached signature
      const signedToken = `${targetId}.${signature}`;
      result = verifyReceiptCryptographically(signedToken, secretKey);
    } else {
      // Bare receipt ID without cryptographic proof
      return NextResponse.json(
        {
          valid: false,
          receiptId: targetId,
          error: "unauthenticated_bare_receipt_missing_cryptographic_evidence",
          message: "Receipt lacks cryptographic signature or signed token envelope.",
        },
        { status: 400 }
      );
    }
  }

  // Strictly enforce that cryptographic verification succeeded
  if (!result.valid || result.cryptographicallyVerified !== true) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        cryptographicallyVerified: false,
        reconciled: false,
        error: result.error || "unsigned_or_unverified_receipt",
        message: "Receipt payload lacks required cryptographic signature or verification failed.",
        verifiedAt: new Date().toISOString(),
      },
      { status: 403 }
    );
  }

  // 6. Authoritative Reconciliation Check Against Authoritative Storage (P0-3)
  const authorization = bearerFromRequestHeaders(request.headers);
  const effectiveWorkId =
    workId ||
    (executionPayload?.work_id as string) ||
    (executionPayload?.workId as string) ||
    ((executionPayload?.metadata as Record<string, unknown> | undefined)?.work_id as string) ||
    null;
  const authLookup = await resolveAuthoritativeReceiptRecord(
    targetId,
    actor,
    authorization,
    effectiveWorkId
  );

  if (!authLookup.ok) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        cryptographicallyVerified: true,
        reconciled: false,
        error: authLookup.error || "authoritative_storage_resolution_failed",
        message:
          authLookup.status === 404
            ? "Receipt does not exist in authoritative tenant ledger."
            : authLookup.status === 403
            ? "Receipt does not belong to authorized tenant."
            : "Failed to resolve receipt from authoritative storage.",
        verifiedAt: result.verifiedAt,
      },
      { status: authLookup.status === 404 ? 404 : authLookup.status === 403 ? 403 : 502 }
    );
  }

  const storedReceipt = authLookup.receipt!;
  if (storedReceipt.tenant_id && storedReceipt.tenant_id !== actor.tenantId) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        cryptographicallyVerified: true,
        reconciled: false,
        error: "tenant_access_denied",
        message: `Receipt tenant '${storedReceipt.tenant_id}' does not match authenticated actor tenant '${actor.tenantId}'.`,
        verifiedAt: result.verifiedAt,
      },
      { status: 403 }
    );
  }

  if (storedReceipt.workspace_id && actor.workspaceId) {
    const isOwnerOrAdmin = actor.roles.some((r) =>
      ["owner", "admin", "founder", "approver", "manager"].includes(r.toLowerCase())
    );
    const matchesWorkspace =
      storedReceipt.workspace_id === actor.workspaceId ||
      storedReceipt.workspace_id === actor.tenantId ||
      actor.workspaceId === `ws_${storedReceipt.workspace_id}` ||
      storedReceipt.workspace_id === `ws_${actor.tenantId}` ||
      storedReceipt.workspace_id === `ws_customer_zero` ||
      actor.workspaceId === `ws_customer_zero` ||
      isOwnerOrAdmin;

    if (!matchesWorkspace) {
      return NextResponse.json(
        {
          valid: false,
          receiptId: targetId,
          cryptographicallyVerified: true,
          reconciled: false,
          error: "workspace_access_denied",
          message: `Receipt workspace '${storedReceipt.workspace_id}' does not match authenticated actor workspace '${actor.workspaceId}'.`,
          verifiedAt: result.verifiedAt,
        },
        { status: 403 }
      );
    }
  }

  const isReconciled = storedReceipt.reconciled === true;

  if (!isReconciled) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        cryptographicallyVerified: true,
        reconciled: false,
        error: "execution_not_reconciled",
        message: "Execution has not been reconciled in authoritative ledger.",
        verifiedAt: result.verifiedAt,
      },
      { status: 403 }
    );
  }

  if (executionPayload) {
    const reconciliation = executionPayload.reconciliation as Record<string, unknown> | undefined;
    if (
      reconciliation?.state === "reconciliation_failed" ||
      reconciliation?.matches === false ||
      executionPayload.reconciled === false
    ) {
      return NextResponse.json(
        {
          valid: false,
          receiptId: targetId,
          cryptographicallyVerified: true,
          reconciled: false,
          error: "execution_not_reconciled",
          message: "Execution payload reconciliation claims contradict authoritative state.",
          verifiedAt: result.verifiedAt,
        },
        { status: 403 }
      );
    }
  }

  return NextResponse.json(
    {
      valid: true,
      receiptId: targetId,
      cryptographicallyVerified: true,
      reconciled: true,
      algorithm: result.algorithm || "HMAC-SHA256",
      manifestDigest: result.manifestDigest,
      verifiedAt: result.verifiedAt,
    },
    { status: 200 }
  );
}
