import { describe, expect, it } from "vitest";
import {
  verifyReceiptAuthenticity,
  isValidReceiptFormat,
  canonicalJsonString,
} from "./receipt-verifier";
import type { ActionReceipt } from "@spineworkspace/contracts";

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

  it("authenticates valid string receipt IDs", () => {
    const res = verifyReceiptAuthenticity("rcp_hermes_twin_verified_exec_01");
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("rcp_hermes_twin_verified_exec_01");
    expect(res.error).toBeUndefined();
  });

  it("authenticates token-signed receipts <receiptId>.<signature>", () => {
    const res = verifyReceiptAuthenticity("rcp_hermes_twin_verified_01.abcdef1234567890");
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("rcp_hermes_twin_verified_01");
    expect(res.algorithm).toBe("HMAC-SHA256");
  });

  it("rejects tampered token-signed receipts", () => {
    const res = verifyReceiptAuthenticity("fake_receipt.short");
    expect(res.valid).toBe(false);
    expect(res.error).toBe("invalid_signed_receipt_token");
  });

  it("authenticates structured ActionReceipt with cryptographic hash and signature", () => {
    const receipt: ActionReceipt = {
      receiptId: "rcpt_7f8e9d0a1b2c",
      agent: "spine_twin",
      action: "crm.account.update",
      args: { accountId: "acc_123" },
      decision: "allow",
      policyId: "pol_exec",
      policyVersion: "1.0",
      responseHash: "a".repeat(64),
      hash: "b".repeat(64),
      signature: "sig_hmac_sha256_unforgeable_signature_bytes_12345",
      timestamp: new Date().toISOString(),
    };

    const res = verifyReceiptAuthenticity(receipt);
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("rcpt_7f8e9d0a1b2c");
    expect(res.manifestDigest).toBe("b".repeat(64));
  });

  it("rejects structured ActionReceipt with invalid or missing hash", () => {
    const receipt = {
      receiptId: "rcpt_7f8e9d0a1b2c",
      agent: "spine_twin",
      action: "crm.account.update",
      args: {},
      decision: "allow",
      policyId: "pol_exec",
      policyVersion: "1.0",
      hash: "not-a-sha256-hash",
      signature: "sig_hmac_sha256_unforgeable_signature_bytes_12345",
      timestamp: new Date().toISOString(),
    };

    const res = verifyReceiptAuthenticity(receipt);
    expect(res.valid).toBe(false);
    expect(res.error).toBe("invalid_receipt_hash_digest");
  });

  it("authenticates Hermes execution payload and validates reconciliation state", () => {
    const execution = {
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

    const res = verifyReceiptAuthenticity(execution);
    expect(res.valid).toBe(true);
    expect(res.receiptId).toBe("exe_customer_zero_gate_f");
    expect(res.manifestDigest).toBe("c".repeat(64));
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
});
