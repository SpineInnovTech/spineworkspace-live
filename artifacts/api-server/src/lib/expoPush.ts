import crypto from "crypto";

export const EXPO_PUSH_ENDPOINT = "https://exp.host/--/api/v2/push/send";
export const EXPO_PUSH_RECEIPTS_ENDPOINT =
  "https://exp.host/--/api/v2/push/getReceipts";
const EXPO_SEND_CHUNK_SIZE = 100;
const EXPO_RECEIPT_CHUNK_SIZE = 1000;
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

export interface ExpoPushTicketRef {
  ticketId: string;
  expoPushToken: string;
}

export interface ExpoPushSendResult {
  sentCount: number;
  failedCount: number;
  deliveredTokens: string[];
  invalidTokens: string[];
  tickets: ExpoPushTicketRef[];
}

export interface ExpoPushReceipt {
  status: "ok" | "error";
  message?: string;
  details?: {
    error?: string;
  };
}

export interface ExpoPushReceiptError {
  ticketId: string;
  errorCode: string | null;
  message: string | null;
}

export interface ExpoPushReceiptCheckResult {
  receipts: Record<string, ExpoPushReceipt>;
  okTicketIds: string[];
  errorReceipts: ExpoPushReceiptError[];
  deviceNotRegisteredTicketIds: string[];
  missingTicketIds: string[];
  failedRequestTicketIds: string[];
}

function buildExpoPushHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Accept-Encoding": "gzip, deflate",
    "Content-Type": "application/json",
  };

  const accessToken = process.env.EXPO_ACCESS_TOKEN?.trim();
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return headers;
}

export async function sendExpoPushMessages(
  messages: ExpoPushMessage[],
): Promise<ExpoPushSendResult> {
  if (messages.length === 0) {
    return {
      sentCount: 0,
      failedCount: 0,
      deliveredTokens: [],
      invalidTokens: [],
      tickets: [],
    };
  }

  const headers = buildExpoPushHeaders();

  let sentCount = 0;
  let failedCount = 0;
  const deliveredTokens: string[] = [];
  const invalidTokens: string[] = [];
  const tickets: ExpoPushTicketRef[] = [];

  for (let i = 0; i < messages.length; i += EXPO_SEND_CHUNK_SIZE) {
    const chunk = messages.slice(i, i + EXPO_SEND_CHUNK_SIZE);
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
          id?: string;
          details?: { error?: string };
        }>;
      };

      const responseTickets = Array.isArray(payload.data) ? payload.data : [];
      if (responseTickets.length === 0) {
        sentCount += chunk.length;
        for (const msg of chunk) {
          deliveredTokens.push(msg.to);
        }
        continue;
      }

      responseTickets.forEach((ticket, idx) => {
        const targetToken = chunk[idx]?.to;
        if (ticket?.status === "ok") {
          sentCount += 1;
          if (targetToken) {
            deliveredTokens.push(targetToken);
            const ticketId =
              typeof ticket.id === "string" ? ticket.id.trim() : "";
            if (ticketId.length > 0) {
              tickets.push({ ticketId, expoPushToken: targetToken });
            }
          }
        } else {
          failedCount += 1;
          if (ticket?.details?.error === "DeviceNotRegistered" && targetToken) {
            invalidTokens.push(targetToken);
          }
        }
      });
    } catch {
      failedCount += chunk.length;
    }
  }

  return { sentCount, failedCount, deliveredTokens, invalidTokens, tickets };
}

export function parseExpoPushReceipts(
  requestedIds: string[],
  rawData: unknown,
): Omit<ExpoPushReceiptCheckResult, "failedRequestTicketIds"> {
  const receipts: Record<string, ExpoPushReceipt> = {};
  const okTicketIds: string[] = [];
  const errorReceipts: ExpoPushReceiptError[] = [];
  const deviceNotRegisteredTicketIds: string[] = [];
  const missingTicketIds: string[] = [];

  const dataMap =
    rawData !== null && typeof rawData === "object" && !Array.isArray(rawData)
      ? (rawData as Record<string, unknown>)
      : null;

  for (const ticketId of requestedIds) {
    const rawEntry = dataMap ? dataMap[ticketId] : undefined;
    if (
      rawEntry === null ||
      rawEntry === undefined ||
      typeof rawEntry !== "object" ||
      Array.isArray(rawEntry)
    ) {
      missingTicketIds.push(ticketId);
      continue;
    }

    const entry = rawEntry as Record<string, unknown>;
    if (entry.status === "ok") {
      receipts[ticketId] = { status: "ok" };
      okTicketIds.push(ticketId);
      continue;
    }

    if (entry.status === "error") {
      const rawDetails =
        entry.details !== null &&
        typeof entry.details === "object" &&
        !Array.isArray(entry.details)
          ? (entry.details as Record<string, unknown>)
          : null;
      const errorCode =
        typeof rawDetails?.error === "string" && rawDetails.error.trim().length > 0
          ? rawDetails.error.trim()
          : null;
      const message =
        typeof entry.message === "string" && entry.message.trim().length > 0
          ? entry.message.trim()
          : null;

      receipts[ticketId] = {
        status: "error",
        ...(message ? { message } : {}),
        ...(errorCode ? { details: { error: errorCode } } : {}),
      };
      errorReceipts.push({ ticketId, errorCode, message });

      if (errorCode === "DeviceNotRegistered") {
        deviceNotRegisteredTicketIds.push(ticketId);
      }
      continue;
    }

    missingTicketIds.push(ticketId);
  }

  return {
    receipts,
    okTicketIds,
    errorReceipts,
    deviceNotRegisteredTicketIds,
    missingTicketIds,
  };
}

export async function fetchExpoPushReceipts(
  ticketIds: string[],
): Promise<ExpoPushReceiptCheckResult> {
  const uniqueIds = Array.from(
    new Set(
      ticketIds
        .map((id) => id.trim())
        .filter((id) => id.length > 0),
    ),
  );

  if (uniqueIds.length === 0) {
    return {
      receipts: {},
      okTicketIds: [],
      errorReceipts: [],
      deviceNotRegisteredTicketIds: [],
      missingTicketIds: [],
      failedRequestTicketIds: [],
    };
  }

  const headers = buildExpoPushHeaders();
  const receipts: Record<string, ExpoPushReceipt> = {};
  const okTicketIds: string[] = [];
  const errorReceipts: ExpoPushReceiptError[] = [];
  const deviceNotRegisteredTicketIds: string[] = [];
  const missingTicketIds: string[] = [];
  const failedRequestTicketIds: string[] = [];

  for (let i = 0; i < uniqueIds.length; i += EXPO_RECEIPT_CHUNK_SIZE) {
    const chunk = uniqueIds.slice(i, i + EXPO_RECEIPT_CHUNK_SIZE);
    try {
      const response = await fetch(EXPO_PUSH_RECEIPTS_ENDPOINT, {
        method: "POST",
        headers,
        body: JSON.stringify({ ids: chunk }),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        failedRequestTicketIds.push(...chunk);
        continue;
      }

      const payload = (await response.json()) as { data?: unknown };
      if (
        payload === null ||
        typeof payload !== "object" ||
        payload.data === null ||
        typeof payload.data !== "object" ||
        Array.isArray(payload.data)
      ) {
        failedRequestTicketIds.push(...chunk);
        continue;
      }

      const parsed = parseExpoPushReceipts(chunk, payload.data);
      Object.assign(receipts, parsed.receipts);
      okTicketIds.push(...parsed.okTicketIds);
      errorReceipts.push(...parsed.errorReceipts);
      deviceNotRegisteredTicketIds.push(...parsed.deviceNotRegisteredTicketIds);
      missingTicketIds.push(...parsed.missingTicketIds);
    } catch {
      failedRequestTicketIds.push(...chunk);
    }
  }

  return {
    receipts,
    okTicketIds,
    errorReceipts,
    deviceNotRegisteredTicketIds,
    missingTicketIds,
    failedRequestTicketIds,
  };
}
