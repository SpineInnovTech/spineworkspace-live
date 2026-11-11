import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { verifyApiKey, verifyApiKeyBySecret } from "./api-keys";
import { saveApiKey } from "./store";

describe("retired in-memory key authority", () => {
  it("does not authenticate an old local key even when its hash exists", () => {
    const key = `iw_test_${"1".repeat(40)}`;
    saveApiKey({
      id: "key-legacy-fixture",
      tenantId: "tenant-legacy-fixture",
      name: "Fixture",
      prefix: key.slice(0, 12),
      hash: createHash("sha256").update(key).digest("hex"),
      scopes: ["gateway:read"],
      createdBy: "fixture-user",
      createdAt: "2026-11-10T00:00:00Z",
      lastUsedAt: null,
      revokedAt: null,
    });
    expect(verifyApiKey("tenant-legacy-fixture", key)).toBeNull();
    expect(verifyApiKeyBySecret(key)).toBeNull();
    expect(verifyApiKey("other-tenant", key)).toBeNull();
  });
});
