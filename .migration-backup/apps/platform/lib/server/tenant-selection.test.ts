import { createHash, createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { tenantSelectionHint } from "./tenant-selection";

const secret = "test-shared-onboarding-secret";

function signedSelection(credential: string, tenantId = "tenant-a"): string {
  const credentialBinding = createHash("sha256").update(credential).digest("hex");
  const payload = Buffer.from(JSON.stringify({ principalId: "user-1", tenantId, credentialBinding })).toString("base64url");
  const signature = createHmac("sha256", secret).update(`workspace-tenant-selection-v1:${payload}`).digest("base64url");
  return `${payload}.${signature}`;
}

describe("Platform tenant selection", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("accepts only a signed preference bound to this credential", async () => {
    vi.stubEnv("IW_ONBOARDING_SECRET", secret);
    const cookie = signedSelection("session-token");
    expect(await tenantSelectionHint(cookie, "session-token")).toEqual({ principalId: "user-1", tenantId: "tenant-a" });
    expect(await tenantSelectionHint(cookie, "another-token")).toBeNull();
    expect(await tenantSelectionHint(`${cookie}x`, "session-token")).toBeNull();
  });

  it("fails closed without the shared verification key", async () => {
    vi.stubEnv("IW_ONBOARDING_SECRET", "");
    expect(await tenantSelectionHint(signedSelection("session-token"), "session-token")).toBeNull();
  });
});
