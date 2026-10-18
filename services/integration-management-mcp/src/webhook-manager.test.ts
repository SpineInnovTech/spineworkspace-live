import { describe, expect, it } from "vitest";
import { WebhookManager } from "./webhook-manager";
import worker from "./index";

describe("Integration Management MCP — WebCrypto HMAC verification & D1 durable write-through", () => {
  it("verifies HMAC-SHA256 webhook signatures using WebCrypto and rejects tampered payloads", async () => {
    const manager = new WebhookManager();
    const secret = "whsec_test_signing_secret_98765";
    const webhook = manager.register(
      "conn_stripe_1",
      "stripe",
      "invoice.payment_failed",
      "https://api.spineworkspace.com/webhooks/stripe",
      "tenant_acme",
      secret
    );

    const payload = JSON.stringify({ id: "evt_1", type: "invoice.payment_failed" });
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
    const validHex = Array.from(new Uint8Array(mac))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    expect(await manager.verifySignatureHmac(webhook.id, payload, `sha256=${validHex}`)).toBe(true);
    expect(
      await manager.verifySignatureHmac(webhook.id, `${payload}_tampered`, `sha256=${validHex}`)
    ).toBe(false);
    expect(manager.verifySignature(webhook.id, payload, "")).toBe(false);
  });

  it("writes mutating /invoke records through to D1 when DB binding is present without storing webhook secrets", async () => {
    const persistedRows: Array<{ key: string; type: string; tenant: string; payload: string }> = [];
    const mockDb = {
      prepare(_sql: string) {
        return {
          bind(key: string, type: string, tenant: string, payload: string, _updatedAt: string) {
            return {
              async run() {
                persistedRows.push({ key, type, tenant, payload });
                return { success: true };
              },
            };
          },
        };
      },
    } as unknown as D1Database;

    const res = await worker.fetch(
      new Request("https://integration-mcp.internal/invoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          capability: "webhooks.register",
          args: {
            connectorId: "conn_1",
            provider: "github",
            eventType: "pull_request.opened",
            url: "https://api.spineworkspace.com/webhooks/github",
            tenantId: "tenant_globex",
            secret: "super_secret_hmac_key_do_not_persist",
          },
        }),
      }),
      { DB: mockDb }
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as { persistence: string; result: { id: string } };
    expect(body.persistence).toBe("d1_durable");
    expect(persistedRows).toHaveLength(1);
    expect(persistedRows[0].type).toBe("webhooks");
    expect(persistedRows[0].tenant).toBe("tenant_globex");
    expect(persistedRows[0].payload).not.toContain("super_secret_hmac_key_do_not_persist");
  });
});
