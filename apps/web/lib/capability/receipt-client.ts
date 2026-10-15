/**
 * Browser-Safe Receipt Client & Transport Boundary
 *
 * Implements client-side receipt validation and delegates cryptographic verification
 * to the trusted server boundary (POST /api/capability/verify-receipt).
 *
 * ZERO node:crypto IMPORTS — completely safe for React client components ("use client")
 * and enforces Rule R10 (secrets never reach client bundles).
 */

import type { ActionReceipt } from "@spineworkspace/contracts";

export interface ReceiptVerificationResult {
  readonly valid: boolean;
  readonly receiptId: string | null;
  readonly algorithm?: string;
  readonly cryptographicallyVerified?: boolean;
  readonly reconciled?: boolean;
  readonly verifiedAt: string;
  readonly error?: string;
  readonly manifestDigest?: string;
}

export interface VerifyReceiptRequestPayload {
  receiptId: string;
  receipt?: ActionReceipt;
  executionPayload?: Record<string, unknown>;
  signature?: string;
  token?: string;
  workId?: string;
}

export const CANONICAL_RECEIPT_PREFIXES = ["rcp_", "rcpt_", "audit_", "exe_"] as const;

/** Check if string has a canonical receipt ID shape (client-safe) */
export function isValidReceiptFormat(receiptId: string): boolean {
  if (typeof receiptId !== "string" || receiptId.length < 12) {
    return false;
  }
  return CANONICAL_RECEIPT_PREFIXES.some((prefix) => receiptId.startsWith(prefix));
}

/**
 * Browser-Safe Server Verification Boundary:
 * Forwards receipt data to /api/capability/verify-receipt so the server can
 * verify cryptographic signatures against authoritative secrets without exposing
 * secrets to client bundles (Rule R10).
 */
export async function verifyReceiptViaServerBoundary(
  payload: VerifyReceiptRequestPayload
): Promise<ReceiptVerificationResult> {
  const verifiedAt = new Date().toISOString();
  try {
    const res = await fetch("/api/capability/verify-receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({ error: `HTTP_${res.status}` }))) as Record<string, unknown>;
      return {
        valid: false,
        receiptId: payload.receiptId,
        cryptographicallyVerified: false,
        reconciled: false,
        error: String(err.error || err.detail || err.message || `server_verification_failed_${res.status}`),
        verifiedAt,
      };
    }

    const data = (await res.json()) as ReceiptVerificationResult;
    return {
      valid: data.valid === true,
      receiptId: data.receiptId || payload.receiptId,
      cryptographicallyVerified: data.cryptographicallyVerified === true,
      reconciled: data.reconciled === true,
      algorithm: data.algorithm,
      manifestDigest: data.manifestDigest,
      verifiedAt: data.verifiedAt || verifiedAt,
      error: data.error,
    };
  } catch (error) {
    return {
      valid: false,
      receiptId: payload.receiptId,
      cryptographicallyVerified: false,
      reconciled: false,
      error: error instanceof Error ? error.message : "network_verification_failed",
      verifiedAt,
    };
  }
}
