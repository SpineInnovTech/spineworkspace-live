import { describe, expect, it } from "vitest";
import {
  forbiddenCredentialField,
  hostIngestionSignatureMatches,
  parseHostPush,
  signHostIngestion,
} from "./host-ingestion";

describe("host-to-loader ingestion", () => {
  it("rejects a provider credential and accepts a source record", () => {
    expect(forbiddenCredentialField({ access_token: "x" })).toBe("access_token");
    const parsed = parseHostPush({
      provider: "gmail",
      provider_object_id: "1a1296adbf253ae0",
      title: "Spine proof 2026-10-11",
      observed_at: "2026-10-11T05:23:00Z",
      host: "grok",
    });
    expect(typeof parsed).not.toBe("string");
  });

  it("accepts only the matching signature", async () => {
    const canonical = "1.tenant.gmail.1a1296adbf253ae0";
    const signature = await signHostIngestion("test-secret", canonical);
    expect(await hostIngestionSignatureMatches("test-secret", canonical, signature)).toBe(true);
    expect(await hostIngestionSignatureMatches("other-secret", canonical, signature)).toBe(false);
  });
});
