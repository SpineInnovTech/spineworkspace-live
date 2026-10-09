import { describe, expect, it } from "vitest";

import {
  ACTIVE_CONTEXT_CONTRACT_VERSION,
  buildContextAssemblyReceipt,
  parseConfigSha,
  resolveConfigPin,
} from "./active-context.js";

describe("ActiveContextBundle", () => {
  it("publishes the bounded contract version from its canonical package", () => {
    expect(ACTIVE_CONTEXT_CONTRACT_VERSION).toBe("active-context.v1");
  });
});

describe("EffectiveConfig pin on the context receipt", () => {
  it("accepts a 64-character hex SHA and rejects anything else", () => {
    expect(parseConfigSha("A".repeat(64))).toBe("a".repeat(64));
    expect(parseConfigSha("not-a-sha")).toBeNull();
    expect(parseConfigSha("")).toBeNull();
    expect(parseConfigSha(undefined)).toBeNull();
  });

  it("never invents a SHA when the pin is missing or malformed", () => {
    expect(resolveConfigPin(undefined, "compiled")).toEqual({
      configSha: null,
      configAuthority: "unknown",
    });
    expect(resolveConfigPin("zzz", "legacy")).toEqual({
      configSha: null,
      configAuthority: "unknown",
    });
    const sha = "b".repeat(64);
    expect(resolveConfigPin(sha, "compiled")).toEqual({
      configSha: sha,
      configAuthority: "compiled",
    });
  });

  it("forces receipt authority unknown when SHA is absent", () => {
    const receipt = buildContextAssemblyReceipt({
      pin: { configSha: null, configAuthority: "compiled" },
      policyId: "policy-1",
      policyVersion: "1",
      assembledAt: "2026-08-09T10:00:00.000Z",
      sourceRefs: ["crm:account-1", "crm:account-1"],
    });
    expect(receipt.configSha).toBeNull();
    expect(receipt.configAuthority).toBe("unknown");
    expect(receipt.sourceRefs).toEqual(["crm:account-1"]);
  });
});
