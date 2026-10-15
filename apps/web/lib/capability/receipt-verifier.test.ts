import { describe, expect, it } from "vitest";
import {
  verifyReceiptAuthenticity,
  verifyReceiptCryptographically,
  isValidReceiptFormat,
  canonicalJsonString,
  sha256Hex,
  sha256Base64Url,
  hmacSign,
  verifyHmacSignature,
  signActionReceipt,
  signReceiptToken,
  signExecutionPayload,
} from "./receipt-verifier";
import type { ActionReceipt } from "@spineworkspace/contracts";

const TEST_SECRET = "test_signing_secret_key_abcdef1234567890";

describe("Receipt Verifier (EXEC-01 & SEC-01)", () => {
  it("rejects null, undefined, or empty receipt inputs", () => {
    expect(verifyReceiptAuthenticity(null).valid).toBe(false);
    expect(verifyReceiptAuthenticity(undefined).valid).toBe(false);
    expect(verifyReceiptAuthenticity("").valid).toBe(false);
    expect(verifyReceiptAuthenticity("   ").valid).toBe(false);
  });

  it("validates receipt format against canonical prefixes", () => {
    expect(isValidReceiptFormat("rcp_hermes_twin_verified_01")).toBe(true);
    expect(isValidReceiptFormat("rcpt_1234567890ab")).toBe(true);
    expect(isValidReceiptFormat("audit_exe_99999999")).toBe(true);
    expect(isValidReceiptFormat("exe_1234567890ab")).toBe(true);

    expect(isValidReceiptFormat("fake_receipt_123")).toBe(false);
    expect(isValidReceiptFormat("rcp_short")).toBe(false);
    expect(isValidReceiptFormat("unknown")).toBe(false);
  });

  it("authenticates valid string receipt IDs as structurally valid", () => {
    const res = verifyReceiptAuthenticity("rcp_hermes_twin_verified_exec_01");
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("rcp_hermes_twin_verified_exec_01");
    expect(res.cryptographicallyVerified).toBe(false);
    expect(res.error).toBeUndefined();
  });

  it("authenticates token-signed receipts <receiptId>.<signature> with HMAC verification", () => {
    const receiptId = "rcp_hermes_twin_verified_01";
    const signedToken = signReceiptToken(receiptId, TEST_SECRET);
    const res = verifyReceiptCryptographically(signedToken, TEST_SECRET);
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe(receiptId);
    expect(res.cryptographicallyVerified).toBe(true);
    expect(res.algorithm).toBe("HMAC-SHA256");
  });

  it("rejects tampered token-signed receipts", () => {
    const res = verifyReceiptAuthenticity("fake_receipt.short");
    expect(res.valid).toBe(false);
    expect(res.error).toBe("invalid_signed_receipt_token");
  });

  it("rejects token-signed receipts with invalid cryptographic signature", () => {
    const forgedToken = "rcp_hermes_twin_verified_01.forged_signature_not_matching_key_1234";
    const res = verifyReceiptCryptographically(forgedToken, TEST_SECRET);
    expect(res.valid).toBe(false);
    expect(res.error).toBe("invalid_cryptographic_signature");
  });

  it("authenticates structured ActionReceipt with cryptographic hash and signature", () => {
    const unsigned = {
      receiptId: "rcpt_7f8e9d0a1b2c",
      agent: "spine_twin",
      action: "crm.account.update",
      args: { accountId: "acc_123", status: "active" },
      decision: "allow" as const,
      policyId: "pol_exec",
      policyVersion: "1.0",
      destination: "crm.account",
      responseHash: sha256Hex("response_data_ok"),
      timestamp: new Date().toISOString(),
    };

    const signedReceipt = signActionReceipt(unsigned, TEST_SECRET);
    const res = verifyReceiptCryptographically(signedReceipt, TEST_SECRET);

    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("rcpt_7f8e9d0a1b2c");
    expect(res.cryptographicallyVerified).toBe(true);
    expect(res.manifestDigest).toBe(signedReceipt.hash);
  });

  it("rejects structured ActionReceipt when payload args are tampered", () => {
    const unsigned = {
      receiptId: "rcpt_7f8e9d0a1b2c",
      agent: "spine_twin",
      action: "crm.account.update",
      args: { accountId: "acc_123", status: "active" },
      decision: "allow" as const,
      policyId: "pol_exec",
      policyVersion: "1.0",
      destination: "crm.account",
      responseHash: sha256Hex("response_data_ok"),
      timestamp: new Date().toISOString(),
    };

    const signedReceipt = signActionReceipt(unsigned, TEST_SECRET);
    // Tamper with arguments
    (signedReceipt.args as Record<string, unknown>).status = "hacked";

    const res = verifyReceiptCryptographically(signedReceipt, TEST_SECRET);
    expect(res.valid).toBe(false);
    expect(res.error).toBe("receipt_hash_mismatch");
  });

  it("rejects structured ActionReceipt with forged signature", () => {
    const unsigned = {
      receiptId: "rcpt_7f8e9d0a1b2c",
      agent: "spine_twin",
      action: "crm.account.update",
      args: { accountId: "acc_123" },
      decision: "allow" as const,
      policyId: "pol_exec",
      policyVersion: "1.0",
      timestamp: new Date().toISOString(),
    };

    const signedWithDifferentKey = signActionReceipt(unsigned, "wrong_signing_key_12345");
    const res = verifyReceiptCryptographically(signedWithDifferentKey, TEST_SECRET);
    expect(res.valid).toBe(false);
    expect(res.error).toBe("invalid_cryptographic_signature");
  });

  it("computes RFC 7636 compliant PKCE S256 Base64URL digests", () => {
    const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    const challenge = sha256Base64Url(verifier);

    // RFC 7636 §4.2: BASE64URL-ENCODE(SHA256(ASCII(code_verifier)))
    // No URL unsafe characters (+, /, =), exactly 43 characters
    expect(challenge).not.toMatch(/[+/=]/);
    expect(challenge.length).toBe(43);
    expect(challenge).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
  });

  it("authenticates Hermes execution payload structure and requires signature for cryptographic verification", () => {
    const unsignedExecution = {
      execution_id: "exe_customer_zero_gate_f",
      state: "completed",
      complete: true,
      reconciliation: {
        id: "rec_123",
        state: "reconciled",
        matches: true,
      },
      manifestDigest: "c".repeat(64),
    };

    // Unsigned execution payload is structurally valid, but strictly cryptographicallyVerified: false (P0-1)
    const res = verifyReceiptAuthenticity(unsignedExecution);
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("exe_customer_zero_gate_f");
    expect(res.manifestDigest).toBe("c".repeat(64));
    expect(res.cryptographicallyVerified).toBe(false);
  });

  it("authenticates signed execution payload with cryptographic HMAC signature (P0-1)", () => {
    const execution = {
      execution_id: "exe_customer_zero_gate_f",
      state: "completed",
      complete: true,
      tenant_id: "iw-customer-zero",
      workspace_id: "ws_customer_zero",
      reconciliation: {
        id: "rec_123",
        state: "reconciled",
        matches: true,
      },
      manifestDigest: "c".repeat(64),
    };

    const signed = signExecutionPayload(execution, TEST_SECRET);
    expect(signed.signature).toBeDefined();

    const res = verifyReceiptCryptographically(signed, TEST_SECRET);
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("exe_customer_zero_gate_f");
    expect(res.cryptographicallyVerified).toBe(true);
    expect(res.algorithm).toBe("HMAC-SHA256");
    expect(res.manifestDigest).toBe("c".repeat(64));
  });

  it("rejects signed execution payload when signature is forged or tampered (P0-1)", () => {
    const execution = {
      execution_id: "exe_customer_zero_gate_f",
      state: "completed",
      complete: true,
      manifestDigest: "c".repeat(64),
      signature: "forged_hmac_signature_invalid_12345",
    };

    const res = verifyReceiptCryptographically(execution, TEST_SECRET);
    expect(res.valid).toBe(false);
    expect(res.cryptographicallyVerified).toBe(false);
    expect(res.error).toBe("invalid_cryptographic_signature");
  });

  it("rejects execution payload when reconciliation state failed or mismatched", () => {
    const execution = {
      execution_id: "exe_customer_zero_gate_f",
      complete: false,
      reconciliation: {
        id: "rec_123",
        state: "reconciliation_failed",
      },
    };

    const res = verifyReceiptAuthenticity(execution);
    expect(res.valid).toBe(false);
    expect(res.error).toMatch(/unreconciled_execution_state/);
  });

  it("P0-2: strictly rejects execution payload when signature only authenticates candidateReceiptId", () => {
    const receiptId = "exe_customer_zero_gate_f";
    // Signature generated ONLY over receiptId (as in token issuance)
    const tokenSignature = hmacSign(receiptId, TEST_SECRET);

    // Attacker constructs execution claims using bare identifier signature
    const forgedExecutionClaims = {
      execution_id: receiptId,
      action: "crm.account.unauthorized_mutation",
      tenant_id: "iw-customer-zero",
      complete: true,
      signature: tokenSignature,
      reconciliation: {
        id: "rec_forged",
        state: "reconciled",
        matches: true,
      },
    };

    const res = verifyReceiptCryptographically(forgedExecutionClaims, TEST_SECRET);
    expect(res.valid).toBe(false);
    expect(res.cryptographicallyVerified).toBe(false);
    expect(res.error).toBe("invalid_cryptographic_signature");
  });

  it("P0-2: altering any business field in signed execution payload invalidates cryptographic verification", () => {
    const legitimateExecution = {
      execution_id: "exe_customer_zero_gate_f",
      action: "crm.account.update",
      tenant_id: "iw-customer-zero",
      workspace_id: "ws_customer_zero",
      complete: true,
      reconciliation: {
        id: "rec_legit",
        state: "reconciled",
        matches: true,
      },
    };

    const signed = signExecutionPayload(legitimateExecution, TEST_SECRET);
    expect(verifyReceiptCryptographically(signed, TEST_SECRET).valid).toBe(true);

    // Tamper with action claim
    const tamperedAction = { ...signed, action: "crm.account.delete" };
    expect(verifyReceiptCryptographically(tamperedAction, TEST_SECRET).valid).toBe(false);

    // Tamper with tenant boundary
    const tamperedTenant = { ...signed, tenant_id: "iw-attacker-tenant" };
    expect(verifyReceiptCryptographically(tamperedTenant, TEST_SECRET).valid).toBe(false);

    // Tamper with reconciliation state
    const tamperedReconciliation = {
      ...signed,
      reconciliation: { id: "rec_legit", state: "divergent", matches: false },
    };
    expect(verifyReceiptCryptographically(tamperedReconciliation, TEST_SECRET).valid).toBe(false);
  });
});
