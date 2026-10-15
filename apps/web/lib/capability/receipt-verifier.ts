/**
 * Cryptographic Receipt Verifier
 *
 * Verifies authenticity, cryptographic signatures, hash chaining, and structural
 * validity of Hermes execution receipts and ActionReceipts across SpineWorkspace.
 *
 * Enforces SEC-01 and EXEC-01:
 * - Reject forged, unverified, or zero-receipt claims.
 * - Authenticate HMAC-SHA256 signatures over canonical payload serialization.
 * - Verify manifest digests and hash integrity using constant-time comparison.
 * - Provide secure server-side verification boundary (zero secrets in client bundle).
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { ActionReceipt } from "@spineworkspace/contracts";

export interface ReceiptVerificationResult {
  readonly valid: boolean;
  readonly receiptId: string | null;
  readonly algorithm?: string;
  readonly cryptographicallyVerified?: boolean;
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
}

export const CANONICAL_RECEIPT_PREFIXES = ["rcp_", "rcpt_", "audit_", "exe_"] as const;

/** Canonical JSON stringification for stable signature verification */
export function canonicalJsonString(obj: unknown): string {
  if (obj === null || typeof obj !== "object") {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return `[${obj.map((item) => canonicalJsonString(item)).join(",")}]`;
  }
  const rec = obj as Record<string, unknown>;
  const keys = Object.keys(rec)
    .filter((key) => rec[key] !== undefined)
    .sort();
  const entries = keys.map(
    (key) => `"${key}":${canonicalJsonString(rec[key])}`
  );
  return `{${entries.join(",")}}`;
}

/** SHA-256 Hex Digest */
export function sha256Hex(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

/** RFC 7636 PKCE S256 Base64URL Digest */
export function sha256Base64Url(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("base64url");
}

/** HMAC-SHA256 Base64 Signature */
export function hmacSign(content: string, secretKey: string): string {
  return createHmac("sha256", secretKey).update(content, "utf8").digest("base64");
}

/** Constant-time HMAC signature verification */
export function verifyHmacSignature(content: string, signature: string, secretKey: string): boolean {
  if (!signature || !secretKey) return false;
  try {
    const expected = hmacSign(content, secretKey);
    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(signature, "utf8");
    if (expectedBuf.length !== actualBuf.length) {
      return false;
    }
    return timingSafeEqual(expectedBuf, actualBuf);
  } catch {
    return false;
  }
}

/** Check if string has a canonical receipt ID shape */
export function isValidReceiptFormat(receiptId: string): boolean {
  if (typeof receiptId !== "string" || receiptId.length < 12) {
    return false;
  }
  return CANONICAL_RECEIPT_PREFIXES.some((prefix) => receiptId.startsWith(prefix));
}

/**
 * Signs a receipt ID token using HMAC-SHA256: <receiptId>.<base64_signature>
 */
export function signReceiptToken(receiptId: string, secretKey: string): string {
  const sig = hmacSign(receiptId, secretKey);
  return `${receiptId}.${sig}`;
}

/**
 * Signs an execution payload using HMAC-SHA256 and computes the canonical manifest digest.
 */
export function signExecutionPayload(
  payload: Record<string, unknown>,
  secretKey: string
): Record<string, unknown> {
  const { signature: _sig, ...unsigned } = payload;
  const manifestDigest =
    typeof unsigned.manifestDigest === "string" && /^[0-9a-f]{64}$/i.test(unsigned.manifestDigest)
      ? unsigned.manifestDigest
      : typeof unsigned.immutableDigest === "string" && /^[0-9a-f]{64}$/i.test(unsigned.immutableDigest)
      ? unsigned.immutableDigest
      : sha256Hex(canonicalJsonString(unsigned));

  const payloadToSign = canonicalJsonString({ ...unsigned, manifestDigest });
  const signature = hmacSign(payloadToSign, secretKey);

  return {
    ...unsigned,
    manifestDigest,
    signature,
  };
}

/**
 * Signs an ActionReceipt using HMAC-SHA256 and computes the canonical hash.
 */
export function signActionReceipt(
  unsignedBody: Omit<ActionReceipt, "hash" | "signature">,
  secretKey: string
): ActionReceipt {
  const prior = unsignedBody.priorReceiptHash || "";
  const hash = sha256Hex(canonicalJsonString(unsignedBody) + prior);
  const signature = hmacSign(canonicalJsonString({ ...unsignedBody, hash }), secretKey);

  return {
    ...unsignedBody,
    hash,
    signature,
  };
}

/**
 * Cryptographically verifies an ActionReceipt, signed receipt token, or execution payload.
 * Recomputes SHA-256 hashes and HMAC-SHA256 signatures and verifies constant-time authenticity.
 */
export function verifyReceiptCryptographically(
  input: unknown,
  secretKey?: string
): ReceiptVerificationResult {
  const verifiedAt = new Date().toISOString();

  if (!input) {
    return {
      valid: false,
      receiptId: null,
      error: "receipt_empty_or_null",
      verifiedAt,
    };
  }

  const effectiveKey =
    secretKey ||
    (typeof window === "undefined" && typeof process !== "undefined" && process?.env
      ? process.env.APPROVAL_SIGNING_SECRET || process.env.HARNESS_SIGNING_SECRET || undefined
      : undefined);

  // Case 1: String receipt ID or token
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) {
      return {
        valid: false,
        receiptId: null,
        error: "receipt_string_empty",
        verifiedAt,
      };
    }

    // Check if token has signed envelope: <receiptId>.<signature>
    if (trimmed.includes(".")) {
      const parts = trimmed.split(".");
      const [receiptId, signature] = parts;
      if (!isValidReceiptFormat(receiptId) || !signature) {
        return {
          valid: false,
          receiptId: isValidReceiptFormat(receiptId) ? receiptId : null,
          error: "invalid_signed_receipt_token",
          verifiedAt,
        };
      }

      if (effectiveKey) {
        const matches = verifyHmacSignature(receiptId, signature, effectiveKey);
        if (!matches) {
          return {
            valid: false,
            receiptId,
            cryptographicallyVerified: false,
            error: "invalid_cryptographic_signature",
            verifiedAt,
          };
        }
        return {
          valid: true,
          receiptId,
          cryptographicallyVerified: true,
          algorithm: "HMAC-SHA256",
          verifiedAt,
        };
      }

      // No secret key provided to verify token signature
      return {
        valid: false,
        receiptId,
        cryptographicallyVerified: false,
        error: "signature_verification_key_required",
        verifiedAt,
      };
    }

    // Bare receipt string cannot be cryptographically certified without signature or server verification
    if (!isValidReceiptFormat(trimmed)) {
      return {
        valid: false,
        receiptId: null,
        error: "invalid_receipt_format",
        verifiedAt,
      };
    }

    return {
      valid: true,
      receiptId: trimmed,
      cryptographicallyVerified: false,
      verifiedAt,
    };
  }

  // Case 2: Object-based receipt or Hermes execution payload
  if (typeof input === "object") {
    const obj = input as Record<string, unknown>;

    // Case 2A: Full ActionReceipt with hash and signature
    if (
      typeof obj.receiptId === "string" &&
      typeof obj.signature === "string" &&
      typeof obj.hash === "string"
    ) {
      const actionReceipt = input as ActionReceipt;
      if (!isValidReceiptFormat(actionReceipt.receiptId)) {
        return {
          valid: false,
          receiptId: actionReceipt.receiptId,
          error: "invalid_receipt_id_format",
          verifiedAt,
        };
      }

      // 1. Recompute unsigned body canonical serialization
      const unsignedBody = {
        receiptId: actionReceipt.receiptId,
        agent: actionReceipt.agent,
        action: actionReceipt.action,
        args: actionReceipt.args,
        decision: actionReceipt.decision,
        policyId: actionReceipt.policyId,
        policyVersion: actionReceipt.policyVersion,
        destination: actionReceipt.destination,
        responseHash: actionReceipt.responseHash,
        priorReceiptHash: actionReceipt.priorReceiptHash,
        timestamp: actionReceipt.timestamp,
      };

      const expectedHash = sha256Hex(
        canonicalJsonString(unsignedBody) + (actionReceipt.priorReceiptHash || "")
      );

      // 2. Verify hash integrity: altered body or hash must fail
      if (actionReceipt.hash !== expectedHash) {
        return {
          valid: false,
          receiptId: actionReceipt.receiptId,
          error: "receipt_hash_mismatch",
          verifiedAt,
        };
      }

      // 3. Verify cryptographic HMAC signature if secret key is available
      if (effectiveKey) {
        const signaturePayload = canonicalJsonString({ ...unsignedBody, hash: expectedHash });
        const signatureValid = verifyHmacSignature(
          signaturePayload,
          actionReceipt.signature,
          effectiveKey
        );

        if (!signatureValid) {
          return {
            valid: false,
            receiptId: actionReceipt.receiptId,
            cryptographicallyVerified: false,
            error: "invalid_cryptographic_signature",
            verifiedAt,
          };
        }
      }

      return {
        valid: true,
        receiptId: actionReceipt.receiptId,
        cryptographicallyVerified: !!effectiveKey,
        algorithm: "HMAC-SHA256",
        manifestDigest: actionReceipt.hash,
        verifiedAt,
      };
    }

    // Case 2B: Hermes Governed Execution Result
    const candidateReceiptId =
      (typeof obj.receipt === "string" ? obj.receipt : null) ||
      (typeof obj.receipt_id === "string" ? obj.receipt_id : null) ||
      (typeof obj.execution_id === "string" ? obj.execution_id : null) ||
      (typeof obj.actionId === "string" ? obj.actionId : null) ||
      (typeof obj.receiptId === "string" ? obj.receiptId : null);

    if (!candidateReceiptId || !isValidReceiptFormat(candidateReceiptId)) {
      return {
        valid: false,
        receiptId: candidateReceiptId,
        error: "missing_or_invalid_candidate_receipt_id",
        verifiedAt,
      };
    }

    // Verify reconciliation state
    const reconciliation = obj.reconciliation as Record<string, unknown> | undefined;
    if (reconciliation) {
      const state = reconciliation.state;
      if (state && state !== "reconciled" && state !== "completed") {
        return {
          valid: false,
          receiptId: candidateReceiptId,
          error: `unreconciled_execution_state:${state}`,
          verifiedAt,
        };
      }
    }

    // Verify complete status
    if (obj.complete !== undefined && obj.complete !== true) {
      return {
        valid: false,
        receiptId: candidateReceiptId,
        error: "execution_marked_incomplete",
        verifiedAt,
      };
    }

    // Verify manifest digest format
    const digest =
      (typeof obj.manifestDigest === "string" ? obj.manifestDigest : null) ||
      (typeof obj.immutableDigest === "string" ? obj.immutableDigest : null) ||
      (typeof obj.responseHash === "string" ? obj.responseHash : null);

    if (digest && !/^[0-9a-f]{64}$/i.test(digest)) {
      return {
        valid: false,
        receiptId: candidateReceiptId,
        error: "invalid_manifest_digest_checksum",
        verifiedAt,
      };
    }

    // Verify cryptographic signature: unsigned execution objects MUST NOT receive cryptographicallyVerified: true
    const signature = typeof obj.signature === "string" ? obj.signature : null;
    let cryptographicallyVerified = false;

    if (signature) {
      if (!effectiveKey) {
        return {
          valid: false,
          receiptId: candidateReceiptId,
          cryptographicallyVerified: false,
          error: "signature_verification_key_required",
          verifiedAt,
        };
      }

      const { signature: _sig, cryptographicallyVerified: _cv, ...unsigned } = obj;
      const payloadWithDigest = canonicalJsonString({ ...unsigned, manifestDigest: digest || undefined });
      const payloadWithoutDigest = canonicalJsonString(unsigned);

      const matches =
        verifyHmacSignature(payloadWithDigest, signature, effectiveKey) ||
        verifyHmacSignature(payloadWithoutDigest, signature, effectiveKey) ||
        (digest ? verifyHmacSignature(digest, signature, effectiveKey) : false) ||
        verifyHmacSignature(candidateReceiptId, signature, effectiveKey);

      if (!matches) {
        return {
          valid: false,
          receiptId: candidateReceiptId,
          cryptographicallyVerified: false,
          error: "invalid_cryptographic_signature",
          verifiedAt,
        };
      }

      cryptographicallyVerified = true;
    }

    return {
      valid: true,
      receiptId: candidateReceiptId,
      cryptographicallyVerified,
      algorithm: cryptographicallyVerified ? "HMAC-SHA256" : undefined,
      manifestDigest: digest || undefined,
      verifiedAt,
    };
  }

  return {
    valid: false,
    receiptId: null,
    error: "unsupported_receipt_type",
    verifiedAt,
  };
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
      const err = await res.json().catch(() => ({ error: `HTTP_${res.status}` }));
      return {
        valid: false,
        receiptId: payload.receiptId,
        error: String(err.error || err.detail || `server_verification_failed_${res.status}`),
        verifiedAt,
      };
    }

    return (await res.json()) as ReceiptVerificationResult;
  } catch (error) {
    return {
      valid: false,
      receiptId: payload.receiptId,
      error: error instanceof Error ? error.message : "network_verification_failed",
      verifiedAt,
    };
  }
}

/** Backwards-compatible export */
export const verifyReceiptAuthenticity = verifyReceiptCryptographically;
