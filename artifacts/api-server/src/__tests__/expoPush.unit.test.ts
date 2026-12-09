import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  EXPO_PUSH_ENDPOINT,
  EXPO_PUSH_RECEIPTS_ENDPOINT,
  fetchExpoPushReceipts,
  isValidExpoPushToken,
  normalizeMinRisk,
  parseExpoPushReceipts,
  riskMatchesThreshold,
  sendExpoPushMessages,
  verifyWebhookSecret,
  type ExpoPushMessage,
  buildTestApprovalPlanId,
  isTestApprovalPlanId,
} from "../lib/expoPush";

function makeMessage(to: string, planId = "xpl_plan_01"): ExpoPushMessage {
  return {
    to,
    sound: "default",
    priority: "high",
    channelId: "urgent-approvals",
    title: "Urgent Approval (HIGH)",
    body: "Deployment requires governed approval.",
    data: {
      type: "approval_required",
      planId,
      risk: "high",
      capabilityId: "deploy.production",
      path: `/approval/${planId}`,
      url: `spine-mobile://approval/${planId}`,
    },
  };
}

describe("expoPush unit tests", () => {
  const originalFetch = globalThis.fetch;
  const savedAccessToken = process.env.EXPO_ACCESS_TOKEN;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (savedAccessToken === undefined) {
      delete process.env.EXPO_ACCESS_TOKEN;
    } else {
      process.env.EXPO_ACCESS_TOKEN = savedAccessToken;
    }
  });

  describe("isValidExpoPushToken", () => {
    it("accepts valid ExponentPushToken and ExpoPushToken formats including boundary lengths", () => {
      const minBody = "a".repeat(8);
      const maxBody = "A".repeat(220);

      assert.equal(isValidExpoPushToken(`ExponentPushToken[${minBody}]`), true);
      assert.equal(isValidExpoPushToken(`ExpoPushToken[${minBody}]`), true);
      assert.equal(isValidExpoPushToken(`ExponentPushToken[${maxBody}]`), true);
      assert.equal(isValidExpoPushToken(`ExpoPushToken[${maxBody}]`), true);
      assert.equal(
        isValidExpoPushToken("ExponentPushToken[AbCd_1234.ef-5678]"),
        true,
      );
      assert.equal(
        isValidExpoPushToken("  ExpoPushToken[trimmed_Token-01.23]  "),
        true,
      );
    });

    it("rejects malformed, out-of-range, or non-Expo push tokens", () => {
      const tooShort = "a".repeat(7);
      const tooLong = "a".repeat(221);

      const invalidTokens = [
        "",
        "   ",
        `ExponentPushToken[${tooShort}]`,
        `ExpoPushToken[${tooShort}]`,
        `ExponentPushToken[${tooLong}]`,
        `ExpoPushToken[${tooLong}]`,
        "PushToken[validBody1234]",
        "expoPushToken[validBody1234]",
        "FCMToken[validBody1234]",
        "ExponentPushToken[has space123]",
        "ExponentPushToken[bad@char1234]",
        "ExponentPushToken[bad/char1234]",
        "ExponentPushToken[bad+char=123]",
        "ExponentPushToken[missingBracket123",
        "ExponentPushToken[validBody1234]extra",
        "prefixExponentPushToken[validBody1234]",
        "ExponentPushToken[]",
      ];

      for (const token of invalidTokens) {
        assert.equal(
          isValidExpoPushToken(token),
          false,
          `expected "${token}" to be rejected`,
        );
      }
    });
  });

  describe("normalizeMinRisk", () => {
    it("preserves medium and all, and defaults all other values to high", () => {
      assert.equal(normalizeMinRisk("medium"), "medium");
      assert.equal(normalizeMinRisk("all"), "all");
      assert.equal(normalizeMinRisk("high"), "high");

      for (const fallbackCase of [
        undefined,
        null,
        "",
        "low",
        "critical",
        "MEDIUM",
        "ALL",
        123,
        {},
      ]) {
        assert.equal(
          normalizeMinRisk(fallbackCase),
          "high",
          `expected ${JSON.stringify(fallbackCase)} to normalize to "high"`,
        );
      }
    });
  });

  describe("riskMatchesThreshold", () => {
    it("matches every risk level when minRisk is all", () => {
      assert.equal(riskMatchesThreshold("low", "all"), true);
      assert.equal(riskMatchesThreshold("medium", "all"), true);
      assert.equal(riskMatchesThreshold("high", "all"), true);
      assert.equal(riskMatchesThreshold("critical", "all"), true);
      assert.equal(riskMatchesThreshold("unknown", "all"), true);
    });

    it("matches medium, high, critical, and unknown (fail-open) when minRisk is medium", () => {
      assert.equal(riskMatchesThreshold("low", "medium"), false);
      assert.equal(riskMatchesThreshold("  LOW  ", "medium"), false);
      assert.equal(riskMatchesThreshold("medium", "medium"), true);
      assert.equal(riskMatchesThreshold("  MEDIUM ", "medium"), true);
      assert.equal(riskMatchesThreshold("high", "medium"), true);
      assert.equal(riskMatchesThreshold("critical", "medium"), true);
      assert.equal(riskMatchesThreshold("unrecognized", "medium"), true);
    });

    it("matches high, critical, and unknown (fail-open) when minRisk is high", () => {
      assert.equal(riskMatchesThreshold("low", "high"), false);
      assert.equal(riskMatchesThreshold("medium", "high"), false);
      assert.equal(riskMatchesThreshold("  Medium ", "high"), false);
      assert.equal(riskMatchesThreshold("high", "high"), true);
      assert.equal(riskMatchesThreshold("HIGH", "high"), true);
      assert.equal(riskMatchesThreshold("critical", "high"), true);
      assert.equal(riskMatchesThreshold("  CRITICAL ", "high"), true);
      assert.equal(riskMatchesThreshold("unrecognized", "high"), true);
    });
  });

  describe("verifyWebhookSecret", () => {
    it("returns true for exact matches including special and UTF-8 characters", () => {
      assert.equal(
        verifyWebhookSecret("whsec_live_1234567890", "whsec_live_1234567890"),
        true,
      );
      assert.equal(
        verifyWebhookSecret("s3cr3t!@#$%^&*()_+-=é", "s3cr3t!@#$%^&*()_+-=é"),
        true,
      );
    });

    it("returns false for missing, empty, mismatched, or different-byte-length secrets", () => {
      assert.equal(verifyWebhookSecret(null, "secret"), false);
      assert.equal(verifyWebhookSecret(undefined, "secret"), false);
      assert.equal(verifyWebhookSecret("", "secret"), false);
      assert.equal(verifyWebhookSecret("secret", null), false);
      assert.equal(verifyWebhookSecret("secret", undefined), false);
      assert.equal(verifyWebhookSecret("secret", ""), false);
      assert.equal(verifyWebhookSecret("", ""), false);

      // Different lengths
      assert.equal(verifyWebhookSecret("secret", "secret1"), false);
      assert.equal(verifyWebhookSecret("secret1", "secret"), false);
      assert.equal(verifyWebhookSecret("sec", "secret"), false);

      // Same UTF-16 length (2) but different UTF-8 byte length (3 vs 2)
      assert.equal(verifyWebhookSecret("aé", "ab"), false);

      // Same byte length, single character difference
      assert.equal(verifyWebhookSecret("secret1", "secret2"), false);
      assert.equal(verifyWebhookSecret("Secret1", "secret1"), false);
      assert.equal(verifyWebhookSecret("xecret1", "secret1"), false);
    });
  });

  describe("test approval plan IDs", () => {
    it("builds synthetic xpl_test_* plan IDs recognized by isTestApprovalPlanId", () => {
      const generated = buildTestApprovalPlanId();
      assert.match(generated, /^xpl_test_alert_[a-z0-9]+$/);
      assert.equal(isTestApprovalPlanId(generated), true);
      assert.equal(isTestApprovalPlanId("xpl_test"), true);
      assert.equal(isTestApprovalPlanId("  xpl_test_preview-01  "), true);

      for (const nonTestId of [
        "",
        "xpl_plan_01",
        "xpl_testing_01",
        "xpl_test_",
        "not_xpl_test_01",
        "xpl_test/approve",
      ]) {
        assert.equal(
          isTestApprovalPlanId(nonTestId),
          false,
          `expected "${nonTestId}" not to match test plan ID pattern`,
        );
      }
    });
  });

  describe("sendExpoPushMessages", () => {
    it("returns zero counts without calling fetch for empty messages", async () => {
      let fetchCalls = 0;
      globalThis.fetch = (async () => {
        fetchCalls += 1;
        throw new Error("fetch should not be called");
      }) as typeof fetch;

      const result = await sendExpoPushMessages([]);
      assert.deepEqual(result, {
        sentCount: 0,
        failedCount: 0,
        deliveredTokens: [],
        invalidTokens: [],
        tickets: [],
      });
      assert.equal(fetchCalls, 0);
    });

    it("chunks messages in batches of 100, sends Bearer token when configured, and extracts DeviceNotRegistered tokens and ticket IDs", async () => {
      process.env.EXPO_ACCESS_TOKEN = "expo_test_access_token";
      const capturedRequests: Array<{
        url: string;
        headers: Record<string, string>;
        body: ExpoPushMessage[];
      }> = [];

      globalThis.fetch = (async (input, init) => {
        const body = JSON.parse(String(init?.body ?? "[]")) as ExpoPushMessage[];
        capturedRequests.push({
          url: String(input),
          headers: (init?.headers ?? {}) as Record<string, string>,
          body,
        });

        const data = body.map((msg, idx) => {
          if (idx === 1) {
            return {
              status: "error",
              details: { error: "DeviceNotRegistered" },
            };
          }
          if (idx === 2) {
            return {
              status: "error",
              details: { error: "MessageRateExceeded" },
            };
          }
          return { status: "ok", id: `ticket-${msg.to}` };
        });

        return new Response(JSON.stringify({ data }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }) as typeof fetch;

      const messages = Array.from({ length: 105 }, (_, i) =>
        makeMessage(`ExponentPushToken[token_${String(i).padStart(4, "0")}]`),
      );

      const result = await sendExpoPushMessages(messages);

      assert.equal(capturedRequests.length, 2);
      assert.equal(capturedRequests[0].url, EXPO_PUSH_ENDPOINT);
      assert.equal(
        capturedRequests[0].headers.Authorization,
        "Bearer expo_test_access_token",
      );
      assert.equal(capturedRequests[0].body.length, 100);
      assert.equal(capturedRequests[1].body.length, 5);

      // Each of the 2 chunks had 1 DeviceNotRegistered (idx 1) and 1 MessageRateExceeded (idx 2)
      assert.equal(result.sentCount, 101);
      assert.equal(result.failedCount, 4);
      assert.equal(result.deliveredTokens.length, 101);
      assert.equal(result.tickets.length, 101);
      assert.deepEqual(result.tickets[0], {
        ticketId: "ticket-ExponentPushToken[token_0000]",
        expoPushToken: "ExponentPushToken[token_0000]",
      });
      assert.equal(
        result.deliveredTokens.includes("ExponentPushToken[token_0000]"),
        true,
      );
      assert.equal(
        result.deliveredTokens.includes("ExponentPushToken[token_0001]"),
        false,
      );
      assert.equal(
        result.deliveredTokens.includes("ExponentPushToken[token_0002]"),
        false,
      );
      assert.deepEqual(result.invalidTokens, [
        "ExponentPushToken[token_0001]",
        "ExponentPushToken[token_0101]",
      ]);
    });

    it("counts non-2xx responses and thrown fetch errors as failed without marking tokens invalid", async () => {
      delete process.env.EXPO_ACCESS_TOKEN;

      let call = 0;
      globalThis.fetch = (async (_input, init) => {
        call += 1;
        const headers = (init?.headers ?? {}) as Record<string, string>;
        assert.equal(headers.Authorization, undefined);

        if (call === 1) {
          return new Response("upstream error", { status: 503 });
        }
        throw new Error("network timeout");
      }) as typeof fetch;

      const nonOkResult = await sendExpoPushMessages([
        makeMessage("ExponentPushToken[token_non_ok_01]"),
        makeMessage("ExponentPushToken[token_non_ok_02]"),
      ]);
      assert.deepEqual(nonOkResult, {
        sentCount: 0,
        failedCount: 2,
        deliveredTokens: [],
        invalidTokens: [],
        tickets: [],
      });

      const throwResult = await sendExpoPushMessages([
        makeMessage("ExponentPushToken[token_throw_01]"),
      ]);
      assert.deepEqual(throwResult, {
        sentCount: 0,
        failedCount: 1,
        deliveredTokens: [],
        invalidTokens: [],
        tickets: [],
      });
    });
  });

  describe("parseExpoPushReceipts", () => {
    it("categorizes ok, DeviceNotRegistered, transient error, missing, and malformed receipt entries", () => {
      const parsed = parseExpoPushReceipts(
        ["t-ok", "t-unreg", "t-rate", "t-err-nodetails", "t-missing", "t-bad"],
        {
          "t-ok": { status: "ok" },
          "t-unreg": {
            status: "error",
            message: "The device is no longer registered",
            details: { error: "DeviceNotRegistered" },
          },
          "t-rate": {
            status: "error",
            message: "Too many messages",
            details: { error: "MessageRateExceeded" },
          },
          "t-err-nodetails": {
            status: "error",
            message: "Unknown provider error",
          },
          "t-bad": { status: "unexpected" },
        },
      );

      assert.deepEqual(parsed.okTicketIds, ["t-ok"]);
      assert.deepEqual(parsed.deviceNotRegisteredTicketIds, ["t-unreg"]);
      assert.deepEqual(parsed.errorReceipts, [
        {
          ticketId: "t-unreg",
          errorCode: "DeviceNotRegistered",
          message: "The device is no longer registered",
        },
        {
          ticketId: "t-rate",
          errorCode: "MessageRateExceeded",
          message: "Too many messages",
        },
        {
          ticketId: "t-err-nodetails",
          errorCode: null,
          message: "Unknown provider error",
        },
      ]);
      assert.deepEqual(parsed.missingTicketIds, ["t-missing", "t-bad"]);
    });
  });

  describe("fetchExpoPushReceipts", () => {
    it("returns empty result without calling fetch when ticket list is empty", async () => {
      let fetchCalls = 0;
      globalThis.fetch = (async () => {
        fetchCalls += 1;
        throw new Error("fetch should not be called");
      }) as typeof fetch;

      const result = await fetchExpoPushReceipts(["", "   "]);
      assert.equal(fetchCalls, 0);
      assert.deepEqual(result, {
        receipts: {},
        okTicketIds: [],
        errorReceipts: [],
        deviceNotRegisteredTicketIds: [],
        missingTicketIds: [],
        failedRequestTicketIds: [],
      });
    });

    it("chunks receipt IDs in batches of 1000, deduplicates IDs, sends Bearer token, and parses receipts", async () => {
      process.env.EXPO_ACCESS_TOKEN = "expo_receipt_token";
      const capturedRequests: Array<{
        url: string;
        headers: Record<string, string>;
        ids: string[];
      }> = [];

      globalThis.fetch = (async (input, init) => {
        const parsedBody = JSON.parse(String(init?.body ?? "{}")) as {
          ids: string[];
        };
        capturedRequests.push({
          url: String(input),
          headers: (init?.headers ?? {}) as Record<string, string>,
          ids: parsedBody.ids,
        });

        const data: Record<string, unknown> = {};
        for (const id of parsedBody.ids) {
          if (id === "ticket-0001" || id === "ticket-1001") {
            data[id] = {
              status: "error",
              message: "Uninstalled",
              details: { error: "DeviceNotRegistered" },
            };
          } else if (id === "ticket-0002") {
            data[id] = {
              status: "error",
              message: "Rate limited",
              details: { error: "MessageRateExceeded" },
            };
          } else if (id === "ticket-0003") {
            // Omit to simulate not-yet-ready receipt
          } else {
            data[id] = { status: "ok" };
          }
        }

        return new Response(JSON.stringify({ data }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }) as typeof fetch;

      const ids = Array.from(
        { length: 1005 },
        (_, i) => `ticket-${String(i).padStart(4, "0")}`,
      );
      ids.push("ticket-0001"); // duplicate

      const result = await fetchExpoPushReceipts(ids);

      assert.equal(capturedRequests.length, 2);
      assert.equal(capturedRequests[0].url, EXPO_PUSH_RECEIPTS_ENDPOINT);
      assert.equal(
        capturedRequests[0].headers.Authorization,
        "Bearer expo_receipt_token",
      );
      assert.equal(capturedRequests[0].ids.length, 1000);
      assert.equal(capturedRequests[1].ids.length, 5);

      assert.equal(result.okTicketIds.length, 1001);
      assert.equal(result.errorReceipts.length, 3);
      assert.deepEqual(result.deviceNotRegisteredTicketIds, [
        "ticket-0001",
        "ticket-1001",
      ]);
      assert.deepEqual(result.missingTicketIds, ["ticket-0003"]);
      assert.deepEqual(result.failedRequestTicketIds, []);
    });

    it("records failedRequestTicketIds on non-2xx, malformed payload, or thrown fetch error", async () => {
      delete process.env.EXPO_ACCESS_TOKEN;

      let call = 0;
      globalThis.fetch = (async () => {
        call += 1;
        if (call === 1) {
          return new Response("service unavailable", { status: 503 });
        }
        if (call === 2) {
          return new Response(JSON.stringify({ data: null }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        throw new Error("socket hang up");
      }) as typeof fetch;

      const res1 = await fetchExpoPushReceipts(["t-1", "t-2"]);
      assert.deepEqual(res1.failedRequestTicketIds, ["t-1", "t-2"]);
      assert.deepEqual(res1.deviceNotRegisteredTicketIds, []);

      const res2 = await fetchExpoPushReceipts(["t-3"]);
      assert.deepEqual(res2.failedRequestTicketIds, ["t-3"]);

      const res3 = await fetchExpoPushReceipts(["t-4"]);
      assert.deepEqual(res3.failedRequestTicketIds, ["t-4"]);
    });
  });
});
