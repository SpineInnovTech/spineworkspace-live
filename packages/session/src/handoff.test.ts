import { describe, expect, it } from "vitest";

import { createHandoff, HandoffError, memoryHandoffStore, redeemHandoff } from "./handoff";

const AUD = "https://cs.spineworkspace.com";
const NOW = 1_800_000_000;
const base = { actorId: "u1", tenantId: "t1", workspaceId: "w1", audience: AUD, now: NOW, credentialExpiresAt: NOW + 600 };

function issued(over: Partial<typeof base> = {}) {
  const record = createHandoff({ ...base, ...over });
  const store = memoryHandoffStore();
  return { record, store };
}

describe("cross-application handoff", () => {
  it("mints an opaque reference that is worthless as a credential", () => {
    const { record } = issued();
    expect(record.id).toMatch(/^[0-9a-f]{64}$/);
    expect(record).toMatchObject({ audience: AUD, tenantId: "t1", subject: "human" });
    expect(record.expiresAt).toBe(NOW + 60);
  });

  it("caps lifetime at 60s and never beyond the credential", () => {
    expect(issued().record.expiresAt).toBe(NOW + 60);
    expect(issued({ credentialExpiresAt: NOW + 20 }).record.expiresAt).toBe(NOW + 20);
  });

  it("refuses a non-estate or non-https audience, and a non-human subject", () => {
    for (const audience of ["https://evil.test", "http://cs.spineworkspace.com", "https://cs.spineworkspace.com.evil.test", "https://cs.spineworkspace.com@evil.test"]) {
      expect(() => createHandoff({ ...base, audience })).toThrow(HandoffError);
    }
    expect(() => createHandoff({ ...base, subject: "host" })).toThrow(/non-human/);
  });

  it("refuses to issue on an already expired credential", () => {
    expect(() => createHandoff({ ...base, credentialExpiresAt: NOW - 1 })).toThrow(/credential-expired/);
  });

  it("redeems once, for the right audience", async () => {
    const { record, store } = issued();
    await store.issue(record);
    const redeemed = await redeemHandoff(store, { id: record.id, audience: AUD, now: NOW + 5 });
    expect(redeemed.actorId).toBe("u1");
    expect(store.size()).toBe(0);
  });

  it("rejects replay and concurrent redemption", async () => {
    const { record, store } = issued();
    await store.issue(record);
    const results = await Promise.allSettled([
      redeemHandoff(store, { id: record.id, audience: AUD, now: NOW + 1 }),
      redeemHandoff(store, { id: record.id, audience: AUD, now: NOW + 1 }),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((r) => r.status === "rejected")).toHaveLength(1);
    await expect(redeemHandoff(store, { id: record.id, audience: AUD, now: NOW + 2 })).rejects.toThrow(/not-found/);
  });

  it("refuses the wrong destination even with a valid reference", async () => {
    const { record, store } = issued();
    await store.issue(record);
    await expect(redeemHandoff(store, { id: record.id, audience: "https://ai.spineworkspace.com", now: NOW + 1 }))
      .rejects.toThrow(/wrong-audience/);
  });

  it("refuses an expired handoff", async () => {
    const { record, store } = issued();
    await store.issue(record);
    await expect(redeemHandoff(store, { id: record.id, audience: AUD, now: NOW + 61 })).rejects.toThrow(/not-found/);
  });

  it("refuses when the credential expired before the handoff was redeemed", async () => {
    const { record, store } = issued({ credentialExpiresAt: NOW + 30 });
    await store.issue(record);
    await expect(redeemHandoff(store, { id: record.id, audience: AUD, now: NOW + 31 })).rejects.toThrow(/not-found|expired|credential-expired/);
  });

  it("refuses an unknown reference", async () => {
    const store = memoryHandoffStore();
    await expect(redeemHandoff(store, { id: "a".repeat(64), audience: AUD, now: NOW })).rejects.toThrow(/not-found/);
  });

  it("binds tenant and workspace to the record, not to the caller", async () => {
    const { record, store } = issued({ tenantId: "t_acme" });
    await store.issue(record);
    const redeemed = await redeemHandoff(store, { id: record.id, audience: AUD, now: NOW + 1 });
    expect(redeemed.tenantId).toBe("t_acme");
    expect(redeemed.workspaceId).toBe("w1");
  });
});
