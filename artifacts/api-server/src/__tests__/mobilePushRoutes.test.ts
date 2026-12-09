import assert from "node:assert/strict";
import crypto from "node:crypto";
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { eq, inArray } from "drizzle-orm";
import {
  db,
  mobilePushTicketsTable,
  mobilePushTokensTable,
  pool,
  sessionsTable,
  usersTable,
} from "@workspace/db";
import app from "../app";
import { createSession } from "../lib/auth";
import {
  EXPO_PUSH_ENDPOINT,
  EXPO_PUSH_RECEIPTS_ENDPOINT,
  isTestApprovalPlanId,
  type ExpoPushMessage,
  type ExpoPushReceipt,
} from "../lib/expoPush";
import { processPendingPushReceipts } from "../lib/pushReceipts";

function startHttpServer(
  handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>,
): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      Promise.resolve(handler(req, res)).catch((err) => {
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify({ error: String(err) }));
        }
      });
    });
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address() as AddressInfo;
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

function closeHttpServer(server: http.Server): Promise<void> {
  server.closeAllConnections?.();
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

type ExpoTicket = {
  status: "ok" | "error";
  id?: string;
  details?: { error?: string };
};

describe("Mobile push token & approval webhook routes", () => {
  const runId = crypto.randomUUID().slice(0, 8);
  const userAId = `push-test-user-a-${runId}`;
  const userBId = `push-test-user-b-${runId}`;
  const createdSessionIds: string[] = [];

  let apiServer: http.Server;
  let apiBaseUrl: string;
  let sessionTokenA: string;
  let sessionTokenB: string;

  const originalFetch = globalThis.fetch;
  const savedWebhookSecret = process.env.GATEWAY_WEBHOOK_SECRET;
  const savedExpoAccessToken = process.env.EXPO_ACCESS_TOKEN;

  let expoRequests: ExpoPushMessage[][] = [];
  let expoResponder: (messages: ExpoPushMessage[]) => ExpoTicket[] = (
    messages,
  ) => messages.map((m) => ({ status: "ok", id: `ticket-${m.to}` }));
  let expoReceiptRequests: string[][] = [];
  let expoReceiptResponder: (
    ids: string[],
  ) => Response | Record<string, ExpoPushReceipt> = (ids) =>
    Object.fromEntries(ids.map((id) => [id, { status: "ok" as const }]));

  before(async () => {
    await db.insert(usersTable).values([
      {
        id: userAId,
        email: `${userAId}@spineworkspace.test`,
        firstName: "Approver",
        lastName: "Alpha",
      },
      {
        id: userBId,
        email: `${userBId}@spineworkspace.test`,
        firstName: "Approver",
        lastName: "Beta",
      },
    ]);

    sessionTokenA = await createSession({
      user: {
        id: userAId,
        email: `${userAId}@spineworkspace.test`,
        firstName: "Approver",
        lastName: "Alpha",
        profileImageUrl: null,
      },
      access_token: `access-a-${runId}`,
    });
    createdSessionIds.push(sessionTokenA);

    sessionTokenB = await createSession({
      user: {
        id: userBId,
        email: `${userBId}@spineworkspace.test`,
        firstName: "Approver",
        lastName: "Beta",
        profileImageUrl: null,
      },
      access_token: `access-b-${runId}`,
    });
    createdSessionIds.push(sessionTokenB);

    const started = await startHttpServer(app);
    apiServer = started.server;
    apiBaseUrl = started.baseUrl;
  });

  beforeEach(async () => {
    expoRequests = [];
    expoResponder = (messages) =>
      messages.map((m) => ({ status: "ok", id: `ticket-${m.to}` }));
    expoReceiptRequests = [];
    expoReceiptResponder = (ids) =>
      Object.fromEntries(ids.map((id) => [id, { status: "ok" as const }]));
    delete process.env.GATEWAY_WEBHOOK_SECRET;
    delete process.env.EXPO_ACCESS_TOKEN;

    await db
      .delete(mobilePushTokensTable)
      .where(inArray(mobilePushTokensTable.userId, [userAId, userBId]));

    globalThis.fetch = (async (
      input: Parameters<typeof fetch>[0],
      init?: RequestInit,
    ) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      if (url === EXPO_PUSH_ENDPOINT) {
        const body = JSON.parse(String(init?.body ?? "[]")) as ExpoPushMessage[];
        expoRequests.push(body);
        const tickets = expoResponder(body);
        return new Response(JSON.stringify({ data: tickets }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (url === EXPO_PUSH_RECEIPTS_ENDPOINT) {
        const body = JSON.parse(String(init?.body ?? "{}")) as { ids?: string[] };
        const ids = Array.isArray(body.ids) ? body.ids : [];
        expoReceiptRequests.push(ids);
        const responderResult = expoReceiptResponder(ids);
        if (responderResult instanceof Response) {
          return responderResult;
        }
        return new Response(JSON.stringify({ data: responderResult }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      return originalFetch(input, init);
    }) as typeof fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  after(async () => {
    globalThis.fetch = originalFetch;
    if (savedWebhookSecret === undefined) {
      delete process.env.GATEWAY_WEBHOOK_SECRET;
    } else {
      process.env.GATEWAY_WEBHOOK_SECRET = savedWebhookSecret;
    }
    if (savedExpoAccessToken === undefined) {
      delete process.env.EXPO_ACCESS_TOKEN;
    } else {
      process.env.EXPO_ACCESS_TOKEN = savedExpoAccessToken;
    }

    await db
      .delete(mobilePushTokensTable)
      .where(inArray(mobilePushTokensTable.userId, [userAId, userBId]));
    if (createdSessionIds.length > 0) {
      await db
        .delete(sessionsTable)
        .where(inArray(sessionsTable.sid, createdSessionIds));
    }
    await db
      .delete(usersTable)
      .where(inArray(usersTable.id, [userAId, userBId]));

    if (apiServer) await closeHttpServer(apiServer);
    await pool.end();
  });

  describe("Unauthenticated push token routes", () => {
    it("rejects GET, POST, DELETE /api/mobile/push-tokens and POST /api/mobile/push-tokens/test with 401 and no-store headers", async () => {
      const cases: Array<{ path: string; method: string; body?: unknown }> = [
        { path: "/api/mobile/push-tokens", method: "GET" },
        {
          path: "/api/mobile/push-tokens",
          method: "POST",
          body: {
            expoPushToken: `ExponentPushToken[unauth_${runId}]`,
            platform: "ios",
          },
        },
        { path: "/api/mobile/push-tokens", method: "DELETE" },
        { path: "/api/mobile/push-tokens/test", method: "POST", body: {} },
      ];

      for (const tc of cases) {
        const res = await fetch(`${apiBaseUrl}${tc.path}`, {
          method: tc.method,
          headers: tc.body ? { "content-type": "application/json" } : undefined,
          body: tc.body ? JSON.stringify(tc.body) : undefined,
        });
        assert.equal(
          res.status,
          401,
          `${tc.method} ${tc.path} should require auth`,
        );
        assert.equal(res.headers.get("cache-control"), "private, no-store");
        assert.equal(res.headers.get("vary"), "Authorization, Cookie");
        assert.ok(res.headers.get("x-correlation-id"));
        const body = (await res.json()) as { code: string };
        assert.equal(body.code, "authentication_required");
      }
    });
  });

  describe("Authenticated push token registration and unregistration", () => {
    it("rejects malformed payloads and invalid Expo push tokens with 400", async () => {
      const badPayloadRes = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionTokenA}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ platform: "ios" }),
      });
      assert.equal(badPayloadRes.status, 400);
      assert.equal(
        ((await badPayloadRes.json()) as { code: string }).code,
        "invalid_push_token_payload",
      );

      const badTokenRes = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionTokenA}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          expoPushToken: "FCMToken[not_an_expo_token_12345]",
          platform: "android",
          minRisk: "high",
        }),
      });
      assert.equal(badTokenRes.status, 400);
      assert.equal(
        ((await badTokenRes.json()) as { code: string }).code,
        "invalid_expo_push_token",
      );
    });

    it("registers, reads, upserts, and unregisters Expo push tokens per user", async () => {
      const token1 = `ExponentPushToken[device1_${runId}]`;
      const token2 = `ExpoPushToken[device2_${runId}]`;
      const userBToken = `ExponentPushToken[userb_${runId}]`;

      // Register first token for user A (with surrounding whitespace)
      const reg1 = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionTokenA}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          expoPushToken: `  ${token1}  `,
          platform: "ios",
          deviceName: "iPhone 16 Pro",
          minRisk: "high",
        }),
      });
      assert.equal(reg1.status, 200);
      const reg1Body = (await reg1.json()) as {
        ok: boolean;
        id: string;
        expoPushToken: string;
        enabled: boolean;
        minRisk: string;
      };
      assert.equal(reg1Body.ok, true);
      assert.equal(reg1Body.expoPushToken, token1);
      assert.equal(reg1Body.enabled, true);
      assert.equal(reg1Body.minRisk, "high");

      // Register second token for user A and one for user B
      const reg2 = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionTokenA}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          expoPushToken: token2,
          platform: "android",
          deviceName: "Pixel 9",
          minRisk: "medium",
        }),
      });
      assert.equal(reg2.status, 200);

      const regB = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionTokenB}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          expoPushToken: userBToken,
          platform: "ios",
          minRisk: "all",
        }),
      });
      assert.equal(regB.status, 200);

      // Upsert token1 with updated minRisk and deviceName
      const upsertRes = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionTokenA}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          expoPushToken: token1,
          platform: "ios",
          deviceName: "iPhone 16 Pro Max",
          minRisk: "all",
        }),
      });
      assert.equal(upsertRes.status, 200);
      const upsertBody = (await upsertRes.json()) as {
        id: string;
        minRisk: string;
      };
      assert.equal(upsertBody.id, reg1Body.id);
      assert.equal(upsertBody.minRisk, "all");

      // GET /api/mobile/push-tokens returns only user A's two tokens
      const listRes = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        headers: { Authorization: `Bearer ${sessionTokenA}` },
      });
      assert.equal(listRes.status, 200);
      const listBody = (await listRes.json()) as {
        enabled: boolean;
        registeredDevices: number;
        minRisk: string;
        tokens: Array<{ expoPushToken: string; deviceName: string | null; minRisk: string }>;
      };
      assert.equal(listBody.enabled, true);
      assert.equal(listBody.registeredDevices, 2);
      assert.equal(listBody.tokens.length, 2);
      assert.ok(listBody.tokens.some((t) => t.expoPushToken === token1 && t.deviceName === "iPhone 16 Pro Max"));
      assert.ok(listBody.tokens.some((t) => t.expoPushToken === token2));

      // DELETE specific token for user A (should not remove token2 or userBToken)
      const delOne = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens?expoPushToken=${encodeURIComponent(token1)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${sessionTokenA}` },
        },
      );
      assert.equal(delOne.status, 200);
      assert.equal(((await delOne.json()) as { removedCount: number }).removedCount, 1);

      // Attempting to delete user B's token as user A removes 0 rows
      const delOther = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens?expoPushToken=${encodeURIComponent(userBToken)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${sessionTokenA}` },
        },
      );
      assert.equal(delOther.status, 200);
      assert.equal(((await delOther.json()) as { removedCount: number }).removedCount, 0);

      // DELETE without query removes remaining tokens for user A only
      const delAllA = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${sessionTokenA}` },
      });
      assert.equal(delAllA.status, 200);
      assert.equal(((await delAllA.json()) as { removedCount: number }).removedCount, 1);

      // Verify user B's token is still intact
      const listB = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        headers: { Authorization: `Bearer ${sessionTokenB}` },
      });
      const listBBody = (await listB.json()) as { registeredDevices: number };
      assert.equal(listBBody.registeredDevices, 1);
    });

    it("removes individual disabled or last-enabled devices and updates subscription enabled state", async () => {
      const enabledToken = `ExponentPushToken[${runId}_last_enabled]`;
      const disabledToken = `ExponentPushToken[${runId}_disabled_old]`;

      const regEnabled = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionTokenA}`,
        },
        body: JSON.stringify({
          expoPushToken: enabledToken,
          platform: "ios",
          deviceName: "Active iPhone",
          minRisk: "high",
        }),
      });
      assert.equal(regEnabled.status, 200);

      const regDisabled = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionTokenA}`,
        },
        body: JSON.stringify({
          expoPushToken: disabledToken,
          platform: "android",
          deviceName: "Old Pixel",
          minRisk: "high",
        }),
      });
      assert.equal(regDisabled.status, 200);

      // Simulate a disabled token after prior delivery failure
      await db
        .update(mobilePushTokensTable)
        .set({ enabled: false })
        .where(eq(mobilePushTokensTable.expoPushToken, disabledToken));

      // Remove only the last enabled device; disabled device stays in tokens, but enabled becomes false
      const delEnabled = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens?expoPushToken=${encodeURIComponent(enabledToken)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${sessionTokenA}` },
        },
      );
      assert.equal(delEnabled.status, 200);
      const delEnabledBody = (await delEnabled.json()) as {
        ok: boolean;
        removedCount: number;
      };
      assert.equal(delEnabledBody.ok, true);
      assert.equal(delEnabledBody.removedCount, 1);

      const afterEnabledRemoved = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens`,
        {
          headers: { Authorization: `Bearer ${sessionTokenA}` },
        },
      );
      assert.equal(afterEnabledRemoved.status, 200);
      const afterEnabledBody = (await afterEnabledRemoved.json()) as {
        enabled: boolean;
        registeredDevices: number;
        tokens: Array<{ expoPushToken: string; enabled: boolean }>;
      };
      assert.equal(afterEnabledBody.enabled, false);
      assert.equal(afterEnabledBody.registeredDevices, 0);
      assert.equal(afterEnabledBody.tokens.length, 1);
      assert.equal(afterEnabledBody.tokens[0]?.expoPushToken, disabledToken);
      assert.equal(afterEnabledBody.tokens[0]?.enabled, false);

      // Now remove the individual disabled device
      const delDisabled = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens?expoPushToken=${encodeURIComponent(disabledToken)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${sessionTokenA}` },
        },
      );
      assert.equal(delDisabled.status, 200);
      assert.equal(
        ((await delDisabled.json()) as { removedCount: number }).removedCount,
        1,
      );

      const afterAllRemoved = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens`,
        {
          headers: { Authorization: `Bearer ${sessionTokenA}` },
        },
      );
      assert.equal(afterAllRemoved.status, 200);
      const afterAllBody = (await afterAllRemoved.json()) as {
        enabled: boolean;
        registeredDevices: number;
        tokens: unknown[];
      };
      assert.equal(afterAllBody.enabled, false);
      assert.equal(afterAllBody.registeredDevices, 0);
      assert.equal(afterAllBody.tokens.length, 0);
    });
  });

  describe("POST /api/mobile/webhooks/gateway-approval authorization", () => {
    const validWebhookPayload = {
      planId: "xpl_urgent_01",
      risk: "high",
      capabilityId: "prod.deploy",
      summary: "Production rollout requires approval.",
    };

    it("rejects unauthorized webhook requests when GATEWAY_WEBHOOK_SECRET is configured", async () => {
      process.env.GATEWAY_WEBHOOK_SECRET = `whsec_${runId}_topsecret`;

      const unauthorizedCases: Array<{
        label: string;
        headers: Record<string, string>;
      }> = [
        { label: "no auth headers", headers: {} },
        {
          label: "wrong x-gateway-webhook-secret",
          headers: { "x-gateway-webhook-secret": `whsec_${runId}_wrong____` },
        },
        {
          label: "wrong bearer secret",
          headers: { Authorization: `Bearer whsec_${runId}_wrong____` },
        },
        {
          label: "authenticated user session cannot bypass configured webhook secret",
          headers: { Authorization: `Bearer ${sessionTokenA}` },
        },
      ];

      for (const tc of unauthorizedCases) {
        const res = await fetch(
          `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
              ...tc.headers,
            },
            body: JSON.stringify(validWebhookPayload),
          },
        );
        assert.equal(res.status, 401, tc.label);
        const body = (await res.json()) as { code: string };
        assert.equal(body.code, "unauthorized_webhook", tc.label);
      }

      assert.equal(expoRequests.length, 0);
    });

    it("rejects unauthenticated requests when no webhook secret is set, and scopes session-authed calls to the caller", async () => {
      delete process.env.GATEWAY_WEBHOOK_SECRET;

      const unauthRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(validWebhookPayload),
        },
      );
      assert.equal(unauthRes.status, 401);
      assert.equal(
        ((await unauthRes.json()) as { code: string }).code,
        "unauthorized_webhook",
      );

      // Register tokens for both user A and user B
      const tokenA = `ExponentPushToken[session_a_${runId}]`;
      const tokenB = `ExponentPushToken[session_b_${runId}]`;
      await db.insert(mobilePushTokensTable).values([
        {
          userId: userAId,
          expoPushToken: tokenA,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userBId,
          expoPushToken: tokenB,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
      ]);

      // Even if user A tries to target user B, delivery stays scoped to user A
      const sessionRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            ...validWebhookPayload,
            targetUserIds: [userBId],
          }),
        },
      );
      assert.equal(sessionRes.status, 200);
      const body = (await sessionRes.json()) as {
        matchedTokens: number;
        sentCount: number;
      };
      assert.equal(body.matchedTokens, 1);
      assert.equal(body.sentCount, 1);
      assert.equal(expoRequests.length, 1);
      assert.deepEqual(
        expoRequests[0].map((m) => m.to),
        [tokenA],
      );
    });

    it("validates webhook payload and planId format when authorized", async () => {
      const secret = `whsec_${runId}_valid`;
      process.env.GATEWAY_WEBHOOK_SECRET = secret;

      const badBodyRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({ risk: "high" }),
        },
      );
      assert.equal(badBodyRes.status, 400);
      assert.equal(
        ((await badBodyRes.json()) as { code: string }).code,
        "invalid_webhook_payload",
      );

      const badPlanIdRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${secret}`,
          },
          body: JSON.stringify({
            planId: "not_a_valid_plan_id",
            risk: "high",
            capabilityId: "prod.deploy",
          }),
        },
      );
      assert.equal(badPlanIdRes.status, 400);
      assert.equal(
        ((await badPlanIdRes.json()) as { code: string }).code,
        "invalid_plan_id",
      );
    });
  });

  describe("Webhook risk filtering and DeviceNotRegistered token deactivation", () => {
    it("filters registered devices by risk threshold and targetUserIds", async () => {
      const secret = `whsec_${runId}_filter`;
      process.env.GATEWAY_WEBHOOK_SECRET = secret;

      const tokenHigh = `ExponentPushToken[risk_high_${runId}]`;
      const tokenMedium = `ExponentPushToken[risk_med_${runId}]`;
      const tokenAll = `ExponentPushToken[risk_all_${runId}]`;
      const tokenDisabled = `ExponentPushToken[disabled_${runId}]`;

      await db.insert(mobilePushTokensTable).values([
        {
          userId: userAId,
          expoPushToken: tokenHigh,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userAId,
          expoPushToken: tokenMedium,
          platform: "android",
          enabled: true,
          minRisk: "medium",
        },
        {
          userId: userBId,
          expoPushToken: tokenAll,
          platform: "ios",
          enabled: true,
          minRisk: "all",
        },
        {
          userId: userAId,
          expoPushToken: tokenDisabled,
          platform: "ios",
          enabled: false,
          minRisk: "all",
        },
      ]);

      // 1. Low risk scoped to [userAId, userBId] -> only tokenAll matches
      const lowRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({
            planId: "xpl_low_01",
            risk: "low",
            capabilityId: "crm.update",
            targetUserIds: [userAId, userBId],
          }),
        },
      );
      assert.equal(lowRes.status, 200);
      const lowBody = (await lowRes.json()) as {
        matchedTokens: number;
        sentCount: number;
      };
      assert.equal(lowBody.matchedTokens, 1);
      assert.equal(lowBody.sentCount, 1);
      assert.deepEqual(
        expoRequests[0].map((m) => m.to),
        [tokenAll],
      );

      // 2. Medium risk scoped to userAId -> only tokenMedium matches (tokenHigh skipped, tokenDisabled skipped)
      const medRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${secret}`,
          },
          body: JSON.stringify({
            planId: "xpl_med_01",
            risk: "medium",
            capabilityId: "billing.refund",
            targetUserIds: [userAId],
          }),
        },
      );
      assert.equal(medRes.status, 200);
      const medBody = (await medRes.json()) as {
        matchedTokens: number;
        sentCount: number;
      };
      assert.equal(medBody.matchedTokens, 1);
      assert.equal(medBody.sentCount, 1);
      assert.deepEqual(
        expoRequests[1].map((m) => m.to),
        [tokenMedium],
      );

      // 3. Low risk scoped to userAId only -> 0 matches, Expo Push API not called
      const zeroRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({
            planId: "xpl_zero_01",
            risk: "low",
            capabilityId: "notes.sync",
            targetUserIds: [userAId],
          }),
        },
      );
      assert.equal(zeroRes.status, 200);
      const zeroBody = (await zeroRes.json()) as {
        matchedTokens: number;
        sentCount: number;
        failedCount: number;
      };
      assert.equal(zeroBody.matchedTokens, 0);
      assert.equal(zeroBody.sentCount, 0);
      assert.equal(zeroBody.failedCount, 0);
      assert.equal(expoRequests.length, 2);
    });

    it("deactivates DeviceNotRegistered tokens in DB while preserving valid and transiently-failed tokens", async () => {
      const secret = `whsec_${runId}_deactivate`;
      process.env.GATEWAY_WEBHOOK_SECRET = secret;

      const validToken = `ExponentPushToken[active_ok_${runId}]`;
      const staleToken = `ExponentPushToken[stale_unreg_${runId}]`;
      const rateLimitedToken = `ExponentPushToken[rate_limit_${runId}]`;

      await db.insert(mobilePushTokensTable).values([
        {
          userId: userAId,
          expoPushToken: validToken,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userAId,
          expoPushToken: staleToken,
          platform: "android",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userBId,
          expoPushToken: rateLimitedToken,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
      ]);

      expoResponder = (messages) =>
        messages.map((m) => {
          if (m.to === staleToken) {
            return {
              status: "error",
              details: { error: "DeviceNotRegistered" },
            };
          }
          if (m.to === rateLimitedToken) {
            return {
              status: "error",
              details: { error: "MessageRateExceeded" },
            };
          }
          return { status: "ok", id: `ticket-${m.to}` };
        });

      const res = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({
            planId: "xpl_critical_42",
            risk: "critical",
            capabilityId: "iam.grant_admin",
            summary: "Grant production admin role.",
            targetUserIds: [userAId, userBId],
          }),
        },
      );
      assert.equal(res.status, 200);
      const body = (await res.json()) as {
        ok: boolean;
        planId: string;
        risk: string;
        matchedTokens: number;
        sentCount: number;
        failedCount: number;
        deepLink: string;
      };
      assert.equal(body.ok, true);
      assert.equal(body.planId, "xpl_critical_42");
      assert.equal(body.risk, "critical");
      assert.equal(body.matchedTokens, 3);
      assert.equal(body.sentCount, 1);
      assert.equal(body.failedCount, 2);
      assert.equal(body.deepLink, "/approval/xpl_critical_42");

      // Verify push payload matches mobile deep-link contract (notifications.ts)
      assert.equal(expoRequests.length, 1);
      for (const msg of expoRequests[0]) {
        assert.equal(msg.channelId, "urgent-approvals");
        assert.equal(msg.priority, "high");
        assert.equal(msg.title, "Urgent Approval (CRITICAL)");
        assert.equal(msg.body, "Grant production admin role.");
        assert.deepEqual(msg.data, {
          type: "approval_required",
          planId: "xpl_critical_42",
          risk: "critical",
          capabilityId: "iam.grant_admin",
          path: "/approval/xpl_critical_42",
          url: "spine-mobile://approval/xpl_critical_42",
        });
      }

      // Inspect persisted DB state after deactivation
      const rows = await db
        .select()
        .from(mobilePushTokensTable)
        .where(
          inArray(mobilePushTokensTable.expoPushToken, [
            validToken,
            staleToken,
            rateLimitedToken,
          ]),
        );

      const byToken = new Map(rows.map((r) => [r.expoPushToken, r]));
      assert.equal(byToken.get(validToken)?.enabled, true);
      assert.ok(byToken.get(validToken)?.lastNotifiedAt instanceof Date);

      assert.equal(byToken.get(staleToken)?.enabled, false);
      assert.equal(byToken.get(staleToken)?.lastNotifiedAt, null);

      assert.equal(byToken.get(rateLimitedToken)?.enabled, true);

      // Subsequent webhook must not target the deactivated staleToken
      expoResponder = (messages) =>
        messages.map((m) => ({ status: "ok", id: `ticket-2-${m.to}` }));

      const secondRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({
            planId: "xpl_critical_43",
            risk: "high",
            capabilityId: "iam.grant_admin",
            targetUserIds: [userAId, userBId],
          }),
        },
      );
      assert.equal(secondRes.status, 200);
      const secondBody = (await secondRes.json()) as {
        matchedTokens: number;
        sentCount: number;
      };
      assert.equal(secondBody.matchedTokens, 2);
      assert.equal(secondBody.sentCount, 2);
      assert.equal(expoRequests.length, 2);
      assert.deepEqual(
        expoRequests[1].map((m) => m.to).sort(),
        [rateLimitedToken, validToken].sort(),
      );

      // Confirm GET /api/mobile/push-tokens for user A reflects only 1 active device
      const subRes = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        headers: { Authorization: `Bearer ${sessionTokenA}` },
      });
      const subBody = (await subRes.json()) as {
        enabled: boolean;
        registeredDevices: number;
        tokens: Array<{ expoPushToken: string; enabled: boolean }>;
      };
      assert.equal(subBody.enabled, true);
      assert.equal(subBody.registeredDevices, 1);
      assert.equal(
        subBody.tokens.find((t) => t.expoPushToken === staleToken)?.enabled,
        false,
      );
    });
  });

  describe("Push ticket queuing and delayed receipt verification", () => {
    it("records Expo push ticket IDs from webhook and test alert sends and deactivates tokens on delayed DeviceNotRegistered receipts", async () => {
      const secret = `whsec_${runId}_receipts`;
      process.env.GATEWAY_WEBHOOK_SECRET = secret;

      const okToken = `ExponentPushToken[rcpt_ok_${runId}]`;
      const delayedStaleToken = `ExponentPushToken[rcpt_stale_${runId}]`;
      const transientErrToken = `ExponentPushToken[rcpt_rate_${runId}]`;

      await db.insert(mobilePushTokensTable).values([
        {
          userId: userAId,
          expoPushToken: okToken,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userAId,
          expoPushToken: delayedStaleToken,
          platform: "android",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userBId,
          expoPushToken: transientErrToken,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
      ]);

      // All three initially succeed at /push/send and return ticket IDs
      expoResponder = (messages) =>
        messages.map((m, idx) => ({
          status: "ok",
          id: `ticket-${runId}-wh-${idx}-${m.to.slice(-8)}`,
        }));

      const sendRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({
            planId: "xpl_delayed_rcpt_01",
            risk: "high",
            capabilityId: "infra.scale",
            targetUserIds: [userAId, userBId],
          }),
        },
      );
      assert.equal(sendRes.status, 200);

      // Also verify POST /api/mobile/push-tokens/test queues a ticket
      expoResponder = () => [
        { status: "ok", id: `ticket-${runId}-test-alert` },
      ];
      const testAlertRes = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens/test`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ expoPushToken: okToken }),
        },
      );
      assert.equal(testAlertRes.status, 200);

      // Verify 4 pending tickets were persisted in DB
      const queuedTickets = await db
        .select()
        .from(mobilePushTicketsTable)
        .where(
          inArray(mobilePushTicketsTable.expoPushToken, [
            okToken,
            delayedStaleToken,
            transientErrToken,
          ]),
        );
      assert.equal(queuedTickets.length, 4);
      assert.ok(queuedTickets.every((t) => t.status === "pending"));
      assert.ok(
        queuedTickets.some((t) => t.ticketId === `ticket-${runId}-test-alert`),
      );

      // Before nextCheckAt (default 15m), scheduled check does not call Expo
      const earlySummary = await processPendingPushReceipts();
      assert.equal(earlySummary.checkedCount, 0);
      assert.equal(expoReceiptRequests.length, 0);

      // Configure /push/getReceipts response: delayedStaleToken fails with DeviceNotRegistered,
      // transientErrToken fails with MessageRateExceeded, okToken tickets succeed.
      const ticketByToken = new Map<string, string[]>();
      for (const row of queuedTickets) {
        const list = ticketByToken.get(row.expoPushToken) ?? [];
        list.push(row.ticketId);
        ticketByToken.set(row.expoPushToken, list);
      }
      const staleTicketId = ticketByToken.get(delayedStaleToken)![0];
      const rateTicketId = ticketByToken.get(transientErrToken)![0];

      expoReceiptResponder = (ids) => {
        const out: Record<string, ExpoPushReceipt> = {};
        for (const id of ids) {
          if (id === staleTicketId) {
            out[id] = {
              status: "error",
              message: "APNs reported DeviceNotRegistered",
              details: { error: "DeviceNotRegistered" },
            };
          } else if (id === rateTicketId) {
            out[id] = {
              status: "error",
              message: "FCM rate limit exceeded",
              details: { error: "MessageRateExceeded" },
            };
          } else {
            out[id] = { status: "ok" };
          }
        }
        return out;
      };

      // Trigger receipt check via webhook route with ignoreSchedule: true
      const checkRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/push-receipts/check`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({ ignoreSchedule: true }),
        },
      );
      assert.equal(checkRes.status, 200);
      const checkBody = (await checkRes.json()) as {
        ok: boolean;
        checkedCount: number;
        okCount: number;
        errorCount: number;
        deactivatedCount: number;
        deactivatedTokens: string[];
      };
      assert.equal(checkBody.ok, true);
      assert.equal(checkBody.checkedCount, 4);
      assert.equal(checkBody.okCount, 2);
      assert.equal(checkBody.errorCount, 2);
      assert.equal(checkBody.deactivatedCount, 1);
      assert.deepEqual(checkBody.deactivatedTokens, [delayedStaleToken]);
      assert.equal(expoReceiptRequests.length, 1);

      // Verify DB token states: only delayedStaleToken is disabled
      const tokenRows = await db
        .select()
        .from(mobilePushTokensTable)
        .where(
          inArray(mobilePushTokensTable.expoPushToken, [
            okToken,
            delayedStaleToken,
            transientErrToken,
          ]),
        );
      const tokensByValue = new Map(tokenRows.map((r) => [r.expoPushToken, r]));
      assert.equal(tokensByValue.get(okToken)?.enabled, true);
      assert.equal(tokensByValue.get(delayedStaleToken)?.enabled, false);
      assert.equal(tokensByValue.get(transientErrToken)?.enabled, true);

      // Verify DB ticket states were updated accurately
      const updatedTickets = await db
        .select()
        .from(mobilePushTicketsTable)
        .where(
          inArray(mobilePushTicketsTable.expoPushToken, [
            okToken,
            delayedStaleToken,
            transientErrToken,
          ]),
        );
      const ticketsById = new Map(updatedTickets.map((t) => [t.ticketId, t]));
      assert.equal(ticketsById.get(staleTicketId)?.status, "error");
      assert.equal(
        ticketsById.get(staleTicketId)?.errorCode,
        "DeviceNotRegistered",
      );
      assert.equal(ticketsById.get(rateTicketId)?.status, "error");
      assert.equal(
        ticketsById.get(rateTicketId)?.errorCode,
        "MessageRateExceeded",
      );
      assert.equal(
        ticketsById.get(`ticket-${runId}-test-alert`)?.status,
        "ok",
      );

      // Verify GET /api/mobile/push-tokens for user A now shows 1 active device
      const subRes = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        headers: { Authorization: `Bearer ${sessionTokenA}` },
      });
      const subBody = (await subRes.json()) as {
        registeredDevices: number;
      };
      assert.equal(subBody.registeredDevices, 1);

      // Subsequent webhook must skip delayedStaleToken
      expoResponder = (messages) =>
        messages.map((m) => ({ status: "ok", id: `ticket-next-${m.to}` }));
      const nextWebhook = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/gateway-approval`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-gateway-webhook-secret": secret,
          },
          body: JSON.stringify({
            planId: "xpl_delayed_rcpt_02",
            risk: "high",
            capabilityId: "infra.scale",
            targetUserIds: [userAId, userBId],
          }),
        },
      );
      assert.equal(nextWebhook.status, 200);
      const nextBody = (await nextWebhook.json()) as {
        matchedTokens: number;
        sentCount: number;
      };
      assert.equal(nextBody.matchedTokens, 2);
      assert.equal(nextBody.sentCount, 2);
      assert.deepEqual(
        expoRequests[expoRequests.length - 1].map((m) => m.to).sort(),
        [okToken, transientErrToken].sort(),
      );
    });

    it("reschedules unready or failed receipt checks and expires tickets past 24 hours without deactivating tokens", async () => {
      const token = `ExponentPushToken[rcpt_retry_${runId}]`;
      const [insertedToken] = await db
        .insert(mobilePushTokensTable)
        .values({
          userId: userAId,
          expoPushToken: token,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        })
        .returning();

      const ticketId = `ticket-${runId}-retry-expire`;
      const baseTime = new Date("2026-12-09T10:00:00.000Z");

      await db.insert(mobilePushTicketsTable).values({
        ticketId,
        tokenId: insertedToken.id,
        expoPushToken: token,
        status: "pending",
        attempts: 0,
        nextCheckAt: new Date(baseTime.getTime() + 15 * 60 * 1000),
        createdAt: baseTime,
      });

      // 1. Receipt not ready yet (omitted from Expo data map) -> stays pending, attempts incremented
      expoReceiptResponder = () => ({});
      const check1At = new Date(baseTime.getTime() + 20 * 60 * 1000);
      const res1 = await processPendingPushReceipts({ now: check1At });
      assert.equal(res1.checkedCount, 1);
      assert.equal(res1.pendingCount, 1);
      assert.equal(res1.expiredCount, 0);
      assert.deepEqual(res1.deactivatedTokens, []);

      // 2. Transient Expo 503 -> stays pending (failedRequestCount: 1), not expired even past 24h
      expoReceiptResponder = () => new Response("upstream 503", { status: 503 });
      const check2At = new Date(baseTime.getTime() + 25 * 60 * 60 * 1000);
      const res2 = await processPendingPushReceipts({ now: check2At });
      assert.equal(res2.checkedCount, 1);
      assert.equal(res2.failedRequestCount, 1);
      assert.equal(res2.expiredCount, 0);

      // 3. Still missing past 24h with a 200 response -> marked expired, token remains enabled
      expoReceiptResponder = () => ({});
      const check3At = new Date(baseTime.getTime() + 26 * 60 * 60 * 1000);
      const res3 = await processPendingPushReceipts({ now: check3At });
      assert.equal(res3.checkedCount, 1);
      assert.equal(res3.expiredCount, 1);
      assert.deepEqual(res3.deactivatedTokens, []);

      const [ticketRow] = await db
        .select()
        .from(mobilePushTicketsTable)
        .where(inArray(mobilePushTicketsTable.ticketId, [ticketId]));
      assert.equal(ticketRow.status, "expired");
      assert.equal(ticketRow.attempts, 3);

      const [tokenRow] = await db
        .select()
        .from(mobilePushTokensTable)
        .where(inArray(mobilePushTokensTable.expoPushToken, [token]));
      assert.equal(tokenRow.enabled, true);
    });

    it("enforces webhook authorization and user session scoping on POST /api/mobile/webhooks/push-receipts/check", async () => {
      delete process.env.GATEWAY_WEBHOOK_SECRET;

      const unauthRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/push-receipts/check`,
        { method: "POST" },
      );
      assert.equal(unauthRes.status, 401);
      assert.equal(
        ((await unauthRes.json()) as { code: string }).code,
        "unauthorized_webhook",
      );

      const tokenA = `ExponentPushToken[scope_a_${runId}]`;
      const tokenB = `ExponentPushToken[scope_b_${runId}]`;
      const [rowA, rowB] = await db
        .insert(mobilePushTokensTable)
        .values([
          {
            userId: userAId,
            expoPushToken: tokenA,
            platform: "ios",
            enabled: true,
            minRisk: "high",
          },
          {
            userId: userBId,
            expoPushToken: tokenB,
            platform: "ios",
            enabled: true,
            minRisk: "high",
          },
        ])
        .returning();

      const ticketA = `ticket-${runId}-scope-a`;
      const ticketB = `ticket-${runId}-scope-b`;
      await db.insert(mobilePushTicketsTable).values([
        {
          ticketId: ticketA,
          tokenId: rowA.id,
          expoPushToken: tokenA,
          status: "pending",
          nextCheckAt: new Date(Date.now() - 1000),
        },
        {
          ticketId: ticketB,
          tokenId: rowB.id,
          expoPushToken: tokenB,
          status: "pending",
          nextCheckAt: new Date(Date.now() - 1000),
        },
      ]);

      expoReceiptResponder = (ids) =>
        Object.fromEntries(
          ids.map((id) => [
            id,
            {
              status: "error" as const,
              details: { error: "DeviceNotRegistered" },
            },
          ]),
        );

      const sessionRes = await fetch(
        `${apiBaseUrl}/api/mobile/webhooks/push-receipts/check`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ ignoreSchedule: true }),
        },
      );
      assert.equal(sessionRes.status, 200);
      const body = (await sessionRes.json()) as {
        checkedCount: number;
        deactivatedTokens: string[];
      };
      assert.equal(body.checkedCount, 1);
      assert.deepEqual(body.deactivatedTokens, [tokenA]);

      // User B's token and ticket remain untouched
      const [checkB] = await db
        .select()
        .from(mobilePushTokensTable)
        .where(inArray(mobilePushTokensTable.expoPushToken, [tokenB]));
      assert.equal(checkB.enabled, true);
    });
  });

  describe("POST /api/mobile/push-tokens/test", () => {
    it("rejects invalid payloads, invalid Expo push tokens, and accounts with no enabled devices without calling Expo", async () => {
      const badPayloadRes = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens/test`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ expoPushToken: 12345 }),
        },
      );
      assert.equal(badPayloadRes.status, 400);
      assert.equal(
        ((await badPayloadRes.json()) as { code: string }).code,
        "invalid_test_alert_payload",
      );

      const badTokenRes = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens/test`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            expoPushToken: "FCMToken[not_an_expo_token_99999]",
          }),
        },
      );
      assert.equal(badTokenRes.status, 400);
      assert.equal(
        ((await badTokenRes.json()) as { code: string }).code,
        "invalid_expo_push_token",
      );

      // Register only a disabled device for user A and an enabled device for user B
      await db.insert(mobilePushTokensTable).values([
        {
          userId: userAId,
          expoPushToken: `ExponentPushToken[disabled_only_${runId}]`,
          platform: "ios",
          enabled: false,
          minRisk: "high",
        },
        {
          userId: userBId,
          expoPushToken: `ExponentPushToken[other_user_${runId}]`,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
      ]);

      const noDeviceRes = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens/test`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({}),
        },
      );
      assert.equal(noDeviceRes.status, 400);
      assert.equal(
        ((await noDeviceRes.json()) as { code: string }).code,
        "no_registered_devices",
      );
      assert.equal(expoRequests.length, 0);
    });

    it("updates lastNotifiedAt only for tokens Expo accepted and disables DeviceNotRegistered tokens", async () => {
      const acceptedToken = `ExponentPushToken[test_ok_${runId}]`;
      const unregisteredToken = `ExponentPushToken[test_unreg_${runId}]`;
      const rateLimitedToken = `ExponentPushToken[test_rate_${runId}]`;
      const disabledToken = `ExponentPushToken[test_disabled_${runId}]`;
      const userBToken = `ExponentPushToken[test_userb_${runId}]`;

      await db.insert(mobilePushTokensTable).values([
        {
          userId: userAId,
          expoPushToken: acceptedToken,
          platform: "ios",
          deviceName: "iPhone Primary",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userAId,
          expoPushToken: unregisteredToken,
          platform: "android",
          deviceName: "Old Pixel",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userAId,
          expoPushToken: rateLimitedToken,
          platform: "ios",
          deviceName: "iPad Backup",
          enabled: true,
          minRisk: "medium",
        },
        {
          userId: userAId,
          expoPushToken: disabledToken,
          platform: "ios",
          deviceName: "Disabled Device",
          enabled: false,
          minRisk: "all",
        },
        {
          userId: userBId,
          expoPushToken: userBToken,
          platform: "ios",
          deviceName: "Beta Phone",
          enabled: true,
          minRisk: "all",
        },
      ]);

      expoResponder = (messages) =>
        messages.map((m) => {
          if (m.to === unregisteredToken) {
            return {
              status: "error",
              details: { error: "DeviceNotRegistered" },
            };
          }
          if (m.to === rateLimitedToken) {
            return {
              status: "error",
              details: { error: "MessageRateExceeded" },
            };
          }
          return { status: "ok", id: `ticket-${m.to}` };
        });

      const res = await fetch(`${apiBaseUrl}/api/mobile/push-tokens/test`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionTokenA}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("cache-control"), "private, no-store");

      const body = (await res.json()) as {
        ok: boolean;
        planId: string;
        matchedTokens: number;
        sentCount: number;
        failedCount: number;
        deepLink: string;
        lastNotifiedAt: string | null;
        message: string;
      };
      assert.equal(body.ok, true);
      assert.equal(isTestApprovalPlanId(body.planId), true);
      assert.equal(body.matchedTokens, 3);
      assert.equal(body.sentCount, 1);
      assert.equal(body.failedCount, 2);
      assert.equal(body.deepLink, `/approval/${body.planId}`);
      assert.ok(typeof body.lastNotifiedAt === "string");
      assert.match(body.message, /1 of 3 devices \(2 failed\)/);

      // Expo received only user A's 3 enabled tokens with the synthetic test alert payload
      assert.equal(expoRequests.length, 1);
      assert.deepEqual(
        expoRequests[0].map((m) => m.to).sort(),
        [acceptedToken, rateLimitedToken, unregisteredToken].sort(),
      );
      for (const msg of expoRequests[0]) {
        assert.equal(msg.channelId, "urgent-approvals");
        assert.equal(msg.priority, "high");
        assert.deepEqual(msg.data, {
          type: "approval_required",
          isTest: true,
          planId: body.planId,
          risk: "high",
          capabilityId: "spine.notifications.test_alert",
          path: `/approval/${body.planId}`,
          url: `spine-mobile://approval/${body.planId}`,
        });
      }

      // Inspect persisted DB state for every token
      const rows = await db
        .select()
        .from(mobilePushTokensTable)
        .where(
          inArray(mobilePushTokensTable.expoPushToken, [
            acceptedToken,
            unregisteredToken,
            rateLimitedToken,
            disabledToken,
            userBToken,
          ]),
        );
      const byToken = new Map(rows.map((r) => [r.expoPushToken, r]));

      assert.equal(byToken.get(acceptedToken)?.enabled, true);
      assert.equal(
        byToken.get(acceptedToken)?.lastNotifiedAt?.toISOString(),
        body.lastNotifiedAt,
      );

      assert.equal(byToken.get(unregisteredToken)?.enabled, false);
      assert.equal(byToken.get(unregisteredToken)?.lastNotifiedAt, null);

      assert.equal(byToken.get(rateLimitedToken)?.enabled, true);
      assert.equal(byToken.get(rateLimitedToken)?.lastNotifiedAt, null);

      assert.equal(byToken.get(disabledToken)?.enabled, false);
      assert.equal(byToken.get(disabledToken)?.lastNotifiedAt, null);

      assert.equal(byToken.get(userBToken)?.enabled, true);
      assert.equal(byToken.get(userBToken)?.lastNotifiedAt, null);

      // GET /api/mobile/push-tokens surfaces updated lastNotifiedAt and disabled status
      const subRes = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
        headers: { Authorization: `Bearer ${sessionTokenA}` },
      });
      assert.equal(subRes.status, 200);
      const subBody = (await subRes.json()) as {
        registeredDevices: number;
        tokens: Array<{
          expoPushToken: string;
          enabled: boolean;
          lastNotifiedAt: string | null;
        }>;
      };
      assert.equal(subBody.registeredDevices, 2);
      assert.equal(
        subBody.tokens.find((t) => t.expoPushToken === acceptedToken)
          ?.lastNotifiedAt,
        body.lastNotifiedAt,
      );
      assert.equal(
        subBody.tokens.find((t) => t.expoPushToken === unregisteredToken)
          ?.enabled,
        false,
      );
      assert.equal(
        subBody.tokens.find((t) => t.expoPushToken === rateLimitedToken)
          ?.lastNotifiedAt,
        null,
      );
    });

    it("scopes test alerts to a requested expoPushToken and returns lastNotifiedAt null when all deliveries fail", async () => {
      const tokenOne = `ExponentPushToken[scoped_one_${runId}]`;
      const tokenTwo = `ExponentPushToken[scoped_two_${runId}]`;

      await db.insert(mobilePushTokensTable).values([
        {
          userId: userAId,
          expoPushToken: tokenOne,
          platform: "ios",
          enabled: true,
          minRisk: "high",
        },
        {
          userId: userAId,
          expoPushToken: tokenTwo,
          platform: "android",
          enabled: true,
          minRisk: "high",
        },
      ]);

      // Send targeted alert to tokenOne only
      const targetedRes = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens/test`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ expoPushToken: tokenOne }),
        },
      );
      assert.equal(targetedRes.status, 200);
      const targetedBody = (await targetedRes.json()) as {
        ok: boolean;
        matchedTokens: number;
        sentCount: number;
        lastNotifiedAt: string | null;
      };
      assert.equal(targetedBody.ok, true);
      assert.equal(targetedBody.matchedTokens, 1);
      assert.equal(targetedBody.sentCount, 1);
      assert.ok(targetedBody.lastNotifiedAt);
      assert.equal(expoRequests.length, 1);
      assert.deepEqual(
        expoRequests[0].map((m) => m.to),
        [tokenOne],
      );

      // Now fail delivery for tokenTwo with DeviceNotRegistered
      expoResponder = () => [
        { status: "error", details: { error: "DeviceNotRegistered" } },
      ];
      const failedRes = await fetch(
        `${apiBaseUrl}/api/mobile/push-tokens/test`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionTokenA}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ expoPushToken: tokenTwo }),
        },
      );
      assert.equal(failedRes.status, 200);
      const failedBody = (await failedRes.json()) as {
        ok: boolean;
        matchedTokens: number;
        sentCount: number;
        failedCount: number;
        lastNotifiedAt: string | null;
      };
      assert.equal(failedBody.ok, false);
      assert.equal(failedBody.matchedTokens, 1);
      assert.equal(failedBody.sentCount, 0);
      assert.equal(failedBody.failedCount, 1);
      assert.equal(failedBody.lastNotifiedAt, null);

      const rows = await db
        .select()
        .from(mobilePushTokensTable)
        .where(
          inArray(mobilePushTokensTable.expoPushToken, [tokenOne, tokenTwo]),
        );
      const byToken = new Map(rows.map((r) => [r.expoPushToken, r]));
      assert.equal(byToken.get(tokenOne)?.enabled, true);
      assert.ok(byToken.get(tokenOne)?.lastNotifiedAt instanceof Date);
      assert.equal(byToken.get(tokenTwo)?.enabled, false);
      assert.equal(byToken.get(tokenTwo)?.lastNotifiedAt, null);
    });
  });
});
