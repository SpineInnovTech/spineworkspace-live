import crypto from "crypto";

const EXPO_PUSH_ENDPOINT = "https://exp.host/--/api/v2/push/send";
const EXPO_TOKEN_REGEX = /^Expo(?:nent)?PushToken\[[A-Za-z0-9._-]{8,220}\]$/;
const TEST_PLAN_ID_REGEX = /^xpl_test(?:_[\w-]{1,120})?$/;

export type PushMinRisk = "high" | "medium" | "all";

export function buildTestApprovalPlanId(): string {
  return `xpl_test_alert_${Date.now().toString(36)}`;
}

export function isTestApprovalPlanId(planId: string): boolean {
  return TEST_PLAN_ID_REGEX.test(planId.trim());
}

const RISK_RANK: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export function isValidExpoPushToken(token: string): boolean {
  return EXPO_TOKEN_REGEX.test(token.trim());
}

export function normalizeMinRisk(value: unknown): PushMinRisk {
  if (value === "medium" || value === "all") return value;
  return "high";
}

export function riskMatchesThreshold(risk: string, minRisk: PushMinRisk): boolean {
  if (minRisk === "all") return true;
  const normalized = risk.trim().toLowerCase();
  const rank = RISK_RANK[normalized] ?? 3;
  if (minRisk === "medium") return rank >= RISK_RANK.medium;
  return rank >= RISK_RANK.high;
}

export function verifyWebhookSecret(
  provided: string | null | undefined,
  expected: string | null | undefined,
): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface ExpoPushMessage {
  to: string;
  sound?: "default";
  priority?: "default" | "normal" | "high";
  channelId?: string;
  title: string;
  body: string;
  data: {
    type: "approval_required";
    planId: string;
    risk: string;
    capabilityId: string;
    path: string;
    url: string;
    isTest?: boolean;
  };
}

export interface ExpoPushSendResult {
  sentCount: number;
  failedCount: number;
  deliveredTokens: string[];
  invalidTokens: string[];
}

export async function sendExpoPushMessages(
  messages: ExpoPushMessage[],
): Promise<ExpoPushSendResult> {
  if (messages.length === 0) {
    return { sentCount: 0, failedCount: 0, deliveredTokens: [], invalidTokens: [] };
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Accept-Encoding": "gzip, deflate",
    "Content-Type": "application/json",
  };

  const accessToken = process.env.EXPO_ACCESS_TOKEN?.trim();
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let sentCount = 0;
  let failedCount = 0;
  const deliveredTokens: string[] = [];
  const invalidTokens: string[] = [];

  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100);
    try {
      const response = await fetch(EXPO_PUSH_ENDPOINT, {
        method: "POST",
        headers,
        body: JSON.stringify(chunk),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        failedCount += chunk.length;
        continue;
      }

      const payload = (await response.json()) as {
        data?: Array<{
          status?: "ok" | "error";
          details?: { error?: string };
        }>;
      };

      const tickets = Array.isArray(payload.data) ? payload.data : [];
      if (tickets.length === 0) {
        sentCount += chunk.length;
        for (const msg of chunk) {
          deliveredTokens.push(msg.to);
        }
        continue;
      }

      tickets.forEach((ticket, idx) => {
        if (ticket?.status === "ok") {
          sentCount += 1;
          if (chunk[idx]?.to) {
            deliveredTokens.push(chunk[idx].to);
          }
        } else {
          failedCount += 1;
          if (
            ticket?.details?.error === "DeviceNotRegistered" &&
            chunk[idx]?.to
          ) {
            invalidTokens.push(chunk[idx].to);
          }
        }
      });
    } catch {
      failedCount += chunk.length;
    }
  }

  return { sentCount, failedCount, deliveredTokens, invalidTokens };
}
