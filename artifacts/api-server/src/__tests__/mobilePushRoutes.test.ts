import assert from "node:assert/strict";
import crypto from "node:crypto";
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { eq, inArray } from "drizzle-orm";
import {
  db,
  mobilePushTokensTable,
  pool,
  sessionsTable,
  usersTable,
} from "@workspace/db";
import app from "../app";
import { createSession } from "../lib/auth";
import type { ExpoPushMessage } from "../lib/expoPush";

const EXPO_PUSH_ENDPOINT = "https://exp.host/--/api/v2/push/send";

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
    it("rejects GET, POST, and DELETE /api/mobile/push-tokens with 401 and no-store headers", async () => {
      const cases: Array<{ method: string; body?: unknown }> = [
        { method: "GET" },
        {
          method: "POST",
          body: {
            expoPushToken: `ExponentPushToken[unauth_${runId}]`,
            platform: "ios",
          },
        },
        { method: "DELETE" },
      ];

      for (const tc of cases) {
        const res = await fetch(`${apiBaseUrl}/api/mobile/push-tokens`, {
          method: tc.method,
          headers: tc.body ? { "content-type": "application/json" } : undefined,
          body: tc.body ? JSON.stringify(tc.body) : undefined,
        });
        assert.equal(res.status, 401, `${tc.method} should require auth`);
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
});
