/**
 * Server-Side Cryptographic Receipt Verification Route
 *
 * BFF endpoint that verifies the authenticity of Hermes execution receipts,
 * ActionReceipts, and signed tokens on behalf of the browser UI.
 *
 * Enforces Rule R10 (secrets never reach client bundles) and Rule SEC-01:
 * - Authenticates caller actor via resolveCapabilityActor.
 * - Authenticates HMAC-SHA256 signatures with server-side secrets.
 * - Recomputes canonical SHA-256 payload digests.
 * - Rejects forged IDs, fabricated signatures, altered hashes, and mismatched payloads.
 */

import { NextRequest, NextResponse } from "next/server";
import { resolveCapabilityActor } from "@/lib/capability/actor";
import {
  verifyReceiptCryptographically,
  isValidReceiptFormat,
  type VerifyReceiptRequestPayload,
} from "@/lib/capability/receipt-verifier";

export const runtime = "nodejs";

function getServerSigningSecret(): string {
  return (
    process.env.APPROVAL_SIGNING_SECRET ||
    process.env.HARNESS_SIGNING_SECRET ||
    "spine_harness_egress_proxy_secret_key_2026"
  );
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

  let body: VerifyReceiptRequestPayload;
  try {
    body = (await request.json()) as VerifyReceiptRequestPayload;
  } catch {
    return NextResponse.json(
      { valid: false, error: "invalid_json_payload" },
      { status: 400 }
    );
  }

  const { receiptId, receipt, executionPayload, token, signature } = body;
  const targetId = receiptId || receipt?.receiptId || (executionPayload?.receipt as string) || (executionPayload?.execution_id as string);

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

  const secretKey = getServerSigningSecret();

  // 2. Cryptographic verification of payload or structured receipt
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
        },
        { status: 400 }
      );
    }
  }

  if (!result.valid) {
    return NextResponse.json(
      {
        valid: false,
        receiptId: targetId,
        error: result.error || "cryptographic_verification_failed",
        verifiedAt: new Date().toISOString(),
      },
      { status: 403 }
    );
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
