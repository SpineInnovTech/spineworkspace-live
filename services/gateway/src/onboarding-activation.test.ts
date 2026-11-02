import { describe, expect, it } from "vitest";
import {
  handleOnboardingActivation,
  hashActivationConfig,
  planActivationWrite,
  validateActivationConfig,
} from "./onboarding-activation";

const valid = {
  governancePosture: "standard",
  projectionDepth: "deep",
  agents: ["spine-twin", "governed-executor", "spine-twin"],
  memory: {
    personalMemory: true,
    workingMemoryRetentionDays: 7,
    organizationalPromotion: { mode: "review_required", approver: "reviewer" },
  },
};

describe("validateActivationConfig", () => {
  it("normalizes agents into a sorted unique list", () => {
    const result = validateActivationConfig(valid);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.config.agents).toEqual(["governed-executor", "spine-twin"]);
  });

  it("refuses automatic promotion into organizational memory", () => {
    const result = validateActivationConfig({
      ...valid,
      memory: { ...valid.memory, organizationalPromotion: { mode: "automatic", approver: "reviewer" } },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues).toContain("memory.organizationalPromotion.mode must be review_required");
    }
  });

  it("rejects empty agents, unknown posture and invalid ids", () => {
    expect(validateActivationConfig({ ...valid, agents: [] }).ok).toBe(false);
    expect(validateActivationConfig({ ...valid, governancePosture: "none" }).ok).toBe(false);
    expect(validateActivationConfig({ ...valid, agents: ["Bad Id"] }).ok).toBe(false);
    expect(validateActivationConfig(null).ok).toBe(false);
  });
});

describe("planActivationWrite", () => {
  it("starts at version 1, reuses identical intent, increments on change", async () => {
    const first = validateActivationConfig(valid);
    const changed = validateActivationConfig({ ...valid, projectionDepth: "summary" });
    if (!first.ok || !changed.ok) throw new Error("fixture invalid");
    const hash = await hashActivationConfig(first.config);
    const reordered = validateActivationConfig({ ...valid, agents: [...valid.agents].reverse() });
    if (!reordered.ok) throw new Error("fixture invalid");

    expect(planActivationWrite(null, hash)).toEqual({ kind: "insert", version: 1 });
    expect(await hashActivationConfig(reordered.config)).toBe(hash);
    expect(planActivationWrite({ version: 1, contentHash: hash }, hash)).toEqual({ kind: "reuse", version: 1 });
    expect(
      planActivationWrite({ version: 1, contentHash: hash }, await hashActivationConfig(changed.config))
    ).toEqual({ kind: "insert", version: 2 });
  });
});

describe("handleOnboardingActivation", () => {
  const resolveWorkspaceId = async () => "ws_1";

  it("requires a tenant and a store, and never reads scope from the body", async () => {
    const post = () =>
      new Request("https://gw/api/v1/onboarding/activation", {
        method: "POST",
        body: JSON.stringify({ config: valid, tenantId: "other" }),
      });
    const noTenant = await handleOnboardingActivation(post(), { tenantId: null, actorId: "u" }, { resolveWorkspaceId, db: {} as D1Database }, "*");
    expect(noTenant.status).toBe(409);
    const noStore = await handleOnboardingActivation(post(), { tenantId: "t", actorId: "u" }, { resolveWorkspaceId }, "*");
    expect(noStore.status).toBe(503);
  });

  it("returns 422 with issues for an invalid configuration", async () => {
    const response = await handleOnboardingActivation(
      new Request("https://gw/api/v1/onboarding/activation", {
        method: "POST",
        body: JSON.stringify({ config: { ...valid, agents: [] } }),
      }),
      { tenantId: "t", actorId: "u" },
      { resolveWorkspaceId, db: {} as D1Database },
      "*"
    );
    expect(response.status).toBe(422);
  });
});
