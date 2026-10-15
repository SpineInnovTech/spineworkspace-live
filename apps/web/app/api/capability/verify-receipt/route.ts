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
import {
  verifyReceiptCryptographically,
  isValidReceiptFormat,
  type VerifyReceiptRequestPayload,
} from "@/lib/capability/receipt-verifier";

export const runtime = "nodejs";

function getServerSigningSecret(): string | null {
  const secret = process.env.APPROVAL_SIGNING_SECRET || process.env.HARNESS_SIGNING_SECRET;
  return secret && secret.trim().length > 0 ? secret.trim() : null;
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
    (executionPayload?.receipt as string) ||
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
      const payloadCandidateId =
        (typeof executionPayload.receipt === "string" ? executionPayload.receipt : null) ||
        (typeof executionPayload.receipt_id === "string" ? executionPayload.receipt_id : null) ||
        (typeof executionPayload.execution_id === "string" ? executionPayload.execution_id : null) ||
        (typeof executionPayload.actionId === "string" ? executionPayload.actionId : null) ||
        (typeof executionPayload.receiptId === "string" ? executionPayload.receiptId : null);

      if (payloadCandidateId && payloadCandidateId !== receiptId) {
        return NextResponse.json(
          {
            valid: false,
            receiptId,
            error: "receipt_id_mismatch",
            message: `Requested receiptId '${receiptId}' does not match execution payload identifier '${payloadCandidateId}'.`,
          },
          { status: 400 }
        );
      }
    }
  }

  // 4. Tenant and Workspace Binding Enforcement (Rule R20)
  if (executionPayload) {
    const payloadTenant =
      (executionPayload.tenant_id as string) ||
      (executionPayload.tenantId as string) ||
      ((executionPayload.chain as Record<string, unknown> | undefined)?.tenantId as string);

    if (payloadTenant && payloadTenant !== actor.tenantId) {
      return NextResponse.json(
        {
          valid: false,
          receiptId: targetId,
          error: "tenant_access_denied",
          message: `Execution payload tenant '${payloadTenant}' does not match authenticated actor tenant '${actor.tenantId}'. Rule R20: Tenant scoping is mandatory.`,
        },
        { status: 403 }
      );
    }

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

  // 6. Authoritative Reconciliation Check
  const reconciliation = executionPayload?.reconciliation as Record<string, unknown> | undefined;
  const isReconciled = executionPayload
    ? (reconciliation?.state === "reconciled" || reconciliation?.state === "completed") &&
      reconciliation?.matches !== false &&
      (reconciliation?.matches === true || executionPayload.reconciled === true)
    : true;

  if (executionPayload && !isReconciled) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        cryptographicallyVerified: true,
        reconciled: false,
        error: "execution_not_reconciled",
        message: "Execution has not been reconciled to Spine operational state.",
        verifiedAt: result.verifiedAt,
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    {
      valid: true,
      receiptId: targetId,
      cryptographicallyVerified: true,
      reconciled: isReconciled,
      algorithm: result.algorithm || "HMAC-SHA256",
      manifestDigest: result.manifestDigest,
      verifiedAt: result.verifiedAt,
    },
    { status: 200 }
  );
}
