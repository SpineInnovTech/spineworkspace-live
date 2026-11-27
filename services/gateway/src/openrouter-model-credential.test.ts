import { describe, expect, it, vi } from "vitest";
import {
  OPENROUTER_KEY_EXCHANGE_URL,
  OPENROUTER_OAUTH_PATH,
  handleOpenRouterCredentialGateway,
} from "./openrouter-model-credential";
import {
  importModelCredentialKek,
  modelCredentialHint,
  openModelCredential,
  sealModelCredential,
  type ModelCredentialVault,
} from "./model-credential-vault";

const KEY = "sk-or-v1-0123456789abcdef0123456789abcdef";
const VERIFIER = "a".repeat(43);
const scope = {
  tenantId: "tenant-a",
  workspaceId: "ws-1",
  actorId: "user-1",
  membershipRole: "admin",
  productSessionVerified: true,
};

function request(body: unknown = { code: "code-123", code_verifier: VERIFIER }, init: RequestInit = {}) {
  return new Request(`https://gateway.test${OPENROUTER_OAUTH_PATH}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-expected-workspace-id": "ws-1" },
    body: JSON.stringify(body),
    ...init,
  });
}

function vault(): ModelCredentialVault & { put: ReturnType<typeof vi.fn> } {
  return {
    put: vi.fn(async (_scope, input) => ({
      credentialRef: "model-credential:openrouter:abc",
      providerId: input.providerId,
      keyHint: modelCredentialHint(input.apiKey),
      source: input.source,
      connectedAt: "2026-11-26T00:00:00.000Z",
    })),
  };
}

const okExchange = () => vi.fn(async () => Response.json({ key: KEY }));

describe("handleOpenRouterCredentialGateway", () => {
  it("exchanges the code server-side and returns only a credential reference", async () => {
    const fetchImpl = okExchange();
    const v = vault();
    const res = await handleOpenRouterCredentialGateway(request(), scope, { vault: v, fetchImpl });
    expect(res.status).toBe(201);
    const text = await res.text();
    expect(text).not.toContain(KEY);
    expect(JSON.parse(text).data).toMatchObject({
      credentialRef: "model-credential:openrouter:abc",
      providerId: "openrouter",
      keyHint: "sk-or-…cdef",
      source: "oauth_pkce",
    });
    expect(fetchImpl).toHaveBeenCalledWith(
      OPENROUTER_KEY_EXCHANGE_URL,
      expect.objectContaining({ method: "POST" })
    );
    const sent = JSON.parse((fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(sent).toEqual({ code: "code-123", code_verifier: VERIFIER, code_challenge_method: "S256" });
    expect(v.put).toHaveBeenCalledWith(
      { tenantId: "tenant-a", workspaceId: "ws-1", actorId: "user-1" },
      { providerId: "openrouter", apiKey: KEY, source: "oauth_pkce" }
    );
  });

  it("refuses before spending the code when no vault is wired", async () => {
    const fetchImpl = okExchange();
    const res = await handleOpenRouterCredentialGateway(request(), scope, { fetchImpl });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "byok_vault_unavailable" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    ["member role", { ...scope, membershipRole: "member" }, 403],
    ["unverified session", { ...scope, productSessionVerified: false }, 401],
  ])("rejects %s", async (_label, s, status) => {
    const fetchImpl = okExchange();
    const res = await handleOpenRouterCredentialGateway(request(), s, { vault: vault(), fetchImpl });
    expect(res.status).toBe(status);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("rejects a workspace switch mid-flow", async () => {
    const req = request(undefined, {
      headers: { "content-type": "application/json", "x-expected-workspace-id": "other" },
    });
    const res = await handleOpenRouterCredentialGateway(req, scope, { vault: vault(), fetchImpl: okExchange() });
    expect(res.status).toBe(409);
  });

  it.each([
    [{ code: "x" }],
    [{ code: "x", code_verifier: "short" }],
    [{ code: "x", code_verifier: VERIFIER, extra: 1 }],
    [{ code: "bad code", code_verifier: VERIFIER }],
  ])("rejects malformed command %j", async (body) => {
    const res = await handleOpenRouterCredentialGateway(request(body), scope, {
      vault: vault(),
      fetchImpl: okExchange(),
    });
    expect(res.status).toBe(400);
  });

  it("maps a rejected code to 400 and an upstream failure to 502", async () => {
    const rejected = await handleOpenRouterCredentialGateway(request(), scope, {
      vault: vault(),
      fetchImpl: vi.fn(async () => new Response("bad", { status: 403 })),
    });
    expect(rejected.status).toBe(400);
    const down = await handleOpenRouterCredentialGateway(request(), scope, {
      vault: vault(),
      fetchImpl: vi.fn(async () => {
        throw new Error("network");
      }),
    });
    expect(down.status).toBe(502);
  });

  it("does not store a malformed key", async () => {
    const v = vault();
    const res = await handleOpenRouterCredentialGateway(request(), scope, {
      vault: v,
      fetchImpl: vi.fn(async () => Response.json({ key: "not-a-key" })),
    });
    expect(res.status).toBe(502);
    expect(v.put).not.toHaveBeenCalled();
  });
});

describe("model credential sealing", () => {
  it("round-trips and binds the ciphertext to its tenant", async () => {
    const kek = await importModelCredentialKek(btoa(String.fromCharCode(...new Uint8Array(32).fill(7))));
    const sealed = await sealModelCredential(kek, "ref-1", "tenant-a", "openrouter", KEY);
    expect(sealed.ciphertext).not.toContain("sk-or");
    expect(await openModelCredential(kek, "ref-1", "tenant-a", "openrouter", sealed)).toBe(KEY);
    await expect(openModelCredential(kek, "ref-1", "tenant-b", "openrouter", sealed)).rejects.toThrow();
  });

  it("rejects a KEK that is not 32 bytes", async () => {
    await expect(importModelCredentialKek(btoa("short"))).rejects.toThrow("model_credential_kek_invalid");
  });
});
