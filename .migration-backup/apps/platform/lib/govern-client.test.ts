import { describe, expect, it } from "vitest";
import { parseApprovalQueueResponse } from "./govern-client";

describe("parseApprovalQueueResponse", () => {
  it("returns denied for auth and scope errors without a queue state", () => {
    expect(parseApprovalQueueResponse(401, { error: "authentication_required" })).toEqual({ state: "denied" });
    expect(parseApprovalQueueResponse(403, { error: "workspace_approval_read_forbidden" })).toEqual({
      state: "denied",
    });
    expect(parseApprovalQueueResponse(409, { error: "workspace_scope_changed" })).toEqual({ state: "denied" });
  });

  it("returns ready only when approvals and truncated are present", () => {
    expect(
      parseApprovalQueueResponse(200, {
        state: "ready",
        approvals: [{ kind: "workspace", planId: "xpl_1", capabilityId: "c", risk: "low", issuedAt: "t", expiresAt: "u" }],
        truncated: false,
      })
    ).toMatchObject({ state: "ready" });
    expect(parseApprovalQueueResponse(200, { state: "ready", approvals: [], truncated: "no" })).toEqual({
      state: "unavailable",
    });
  });

  it("passes through explicit queue states from the BFF", () => {
    expect(parseApprovalQueueResponse(503, { state: "unbound" })).toEqual({ state: "unbound" });
    expect(parseApprovalQueueResponse(503, { state: "unavailable" })).toEqual({ state: "unavailable" });
  });
});