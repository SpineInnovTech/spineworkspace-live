import { describe, expect, it } from "vitest";

import { parseEffectiveConfigJson, verifyPinnedSha } from "./load-effective-config.ts";

const FIXTURE = JSON.stringify({
  effective: { environment: { identity: "test" } },
  deploymentVars: { ENVIRONMENT: "test" },
  layers: ["config/base.yaml"],
  provenance: {
    envConfigSha: "abc123",
    hostDiscoverySha: "def456",
    effectiveConfigSha: "ghi789",
    compilerVersion: "fabric-0.2.0",
    environment: "test",
  },
});

describe("parseEffectiveConfigJson", () => {
  it("parses bundle with provenance", () => {
    const parsed = parseEffectiveConfigJson(FIXTURE);
    expect(parsed.provenance.envConfigSha).toBe("abc123");
    expect(parsed.config.deploymentVars.ENVIRONMENT).toBe("test");
  });

  it("rejects missing provenance", () => {
    expect(() =>
      parseEffectiveConfigJson(JSON.stringify({ effective: {} }))
    ).toThrow(/provenance/);
  });
});

describe("verifyPinnedSha", () => {
  it("passes when pin matches", () => {
    const parsed = parseEffectiveConfigJson(FIXTURE);
    expect(verifyPinnedSha(parsed.provenance, { envConfigSha: "abc123" }).ok).toBe(true);
  });

  it("fails on mismatch", () => {
    const parsed = parseEffectiveConfigJson(FIXTURE);
    const r = verifyPinnedSha(parsed.provenance, { envConfigSha: "wrong" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.field).toBe("envConfigSha");
  });
});
