import { and, asc, eq, inArray, lte, sql } from "drizzle-orm";
import {
  db,
  mobilePushTicketsTable,
  mobilePushTokensTable,
} from "@workspace/db";
import { fetchExpoPushReceipts, type ExpoPushTicketRef } from "./expoPush";
import { logger } from "./logger";

// Expo recommends waiting at least 15 minutes before checking push receipts
// and retains receipts for up to 24 hours.
export const DEFAULT_INITIAL_RECEIPT_DELAY_MS = 15 * 60 * 1000;
export const DEFAULT_RETRY_RECEIPT_DELAY_MS = 15 * 60 * 1000;
export const DEFAULT_MAX_TICKET_AGE_MS = 24 * 60 * 60 * 1000;
export const DEFAULT_RECEIPT_POLL_INTERVAL_MS = 5 * 60 * 1000;

export interface RecordExpoPushTicketsParams {
  tickets: ExpoPushTicketRef[];
  tokenIdByPushToken?: Map<string, string>;
  now?: Date;
  initialDelayMs?: number;
}

export async function recordExpoPushTickets({
  tickets,
  tokenIdByPushToken,
  now = new Date(),
  initialDelayMs = DEFAULT_INITIAL_RECEIPT_DELAY_MS,
}: RecordExpoPushTicketsParams): Promise<number> {
  if (tickets.length === 0) return 0;

  const nextCheckAt = new Date(now.getTime() + initialDelayMs);
  const rows = tickets
    .filter((t) => t.ticketId.trim().length > 0 && t.expoPushToken.trim().length > 0)
    .map((t) => ({
      ticketId: t.ticketId.trim(),
      tokenId: tokenIdByPushToken?.get(t.expoPushToken) ?? null,
      expoPushToken: t.expoPushToken.trim(),
      status: "pending" as const,
      attempts: 0,
      nextCheckAt,
      createdAt: now,
    }));

  if (rows.length === 0) return 0;

  const inserted = await db
    .insert(mobilePushTicketsTable)
    .values(rows)
    .onConflictDoNothing({ target: mobilePushTicketsTable.ticketId })
    .returning({ id: mobilePushTicketsTable.id });

  return inserted.length;
}

export interface ProcessPendingPushReceiptsOptions {
  now?: Date;
  limit?: number;
  ignoreSchedule?: boolean;
  userId?: string;
  retryDelayMs?: number;
  maxTicketAgeMs?: number;
}

export interface ProcessPendingPushReceiptsResult {
  checkedCount: number;
  okCount: number;
  errorCount: number;
  deactivatedTokens: string[];
  pendingCount: number;
  expiredCount: number;
  failedRequestCount: number;
}

export async function processPendingPushReceipts(
  options: ProcessPendingPushReceiptsOptions = {},
): Promise<ProcessPendingPushReceiptsResult> {
  const now = options.now ?? new Date();
  const limit = Math.max(1, Math.min(options.limit ?? 1000, 1000));
  const retryDelayMs = options.retryDelayMs ?? DEFAULT_RETRY_RECEIPT_DELAY_MS;
  const maxTicketAgeMs = options.maxTicketAgeMs ?? DEFAULT_MAX_TICKET_AGE_MS;

  const conditions = [eq(mobilePushTicketsTable.status, "pending")];
  if (!options.ignoreSchedule) {
    conditions.push(lte(mobilePushTicketsTable.nextCheckAt, now));
  }

  let pendingRows: Array<{
    id: string;
    ticketId: string;
    expoPushToken: string;
    createdAt: Date;
  }>;

  if (options.userId) {
    const userTokens = await db
      .select({ id: mobilePushTokensTable.id })
      .from(mobilePushTokensTable)
      .where(eq(mobilePushTokensTable.userId, options.userId));

    const userTokenIds = userTokens.map((t) => t.id);
    if (userTokenIds.length === 0) {
      return {
        checkedCount: 0,
        okCount: 0,
        errorCount: 0,
        deactivatedTokens: [],
        pendingCount: 0,
        expiredCount: 0,
        failedRequestCount: 0,
      };
    }

    conditions.push(inArray(mobilePushTicketsTable.tokenId, userTokenIds));
  }

  pendingRows = await db
    .select({
      id: mobilePushTicketsTable.id,
      ticketId: mobilePushTicketsTable.ticketId,
      expoPushToken: mobilePushTicketsTable.expoPushToken,
      createdAt: mobilePushTicketsTable.createdAt,
    })
    .from(mobilePushTicketsTable)
    .where(and(...conditions))
    .orderBy(asc(mobilePushTicketsTable.createdAt))
    .limit(limit);

  if (pendingRows.length === 0) {
    return {
      checkedCount: 0,
      okCount: 0,
      errorCount: 0,
      deactivatedTokens: [],
      pendingCount: 0,
      expiredCount: 0,
      failedRequestCount: 0,
    };
  }

  const rowByTicketId = new Map(pendingRows.map((row) => [row.ticketId, row]));
  const receiptResult = await fetchExpoPushReceipts(
    pendingRows.map((row) => row.ticketId),
  );

  // 1. Mark delivered receipts as ok
  if (receiptResult.okTicketIds.length > 0) {
    await db
      .update(mobilePushTicketsTable)
      .set({
        status: "ok",
        checkedAt: now,
        attempts: sql`${mobilePushTicketsTable.attempts} + 1`,
      })
      .where(inArray(mobilePushTicketsTable.ticketId, receiptResult.okTicketIds));
  }

  // 2. Mark error receipts with their error code
  if (receiptResult.errorReceipts.length > 0) {
    const ticketIdsByErrorCode = new Map<string | null, string[]>();
    for (const err of receiptResult.errorReceipts) {
      const bucket = ticketIdsByErrorCode.get(err.errorCode) ?? [];
      bucket.push(err.ticketId);
      ticketIdsByErrorCode.set(err.errorCode, bucket);
    }

    for (const [errorCode, ticketIds] of ticketIdsByErrorCode) {
      await db
        .update(mobilePushTicketsTable)
        .set({
          status: "error",
          errorCode,
          checkedAt: now,
          attempts: sql`${mobilePushTicketsTable.attempts} + 1`,
        })
        .where(inArray(mobilePushTicketsTable.ticketId, ticketIds));
    }
  }

  // 3. Deactivate push tokens for DeviceNotRegistered receipts
  const deactivatedTokens = Array.from(
    new Set(
      receiptResult.deviceNotRegisteredTicketIds
        .map((ticketId) => rowByTicketId.get(ticketId)?.expoPushToken)
        .filter((token): token is string => Boolean(token)),
    ),
  );

  if (deactivatedTokens.length > 0) {
    await db
      .update(mobilePushTokensTable)
      .set({ enabled: false, updatedAt: now })
      .where(inArray(mobilePushTokensTable.expoPushToken, deactivatedTokens));
  }

  // 4. Reschedule or expire missing receipts
  const nextRetryAt = new Date(now.getTime() + retryDelayMs);
  const expiredTicketIds: string[] = [];
  const stillPendingTicketIds: string[] = [];

  for (const ticketId of receiptResult.missingTicketIds) {
    const row = rowByTicketId.get(ticketId);
    if (!row) continue;
    if (now.getTime() - row.createdAt.getTime() >= maxTicketAgeMs) {
      expiredTicketIds.push(ticketId);
    } else {
      stillPendingTicketIds.push(ticketId);
    }
  }

  if (expiredTicketIds.length > 0) {
    await db
      .update(mobilePushTicketsTable)
      .set({
        status: "expired",
        checkedAt: now,
        attempts: sql`${mobilePushTicketsTable.attempts} + 1`,
      })
      .where(inArray(mobilePushTicketsTable.ticketId, expiredTicketIds));
  }

  // 5. Reschedule tickets whose receipt request failed or wasn't ready yet
  const retryTicketIds = [
    ...stillPendingTicketIds,
    ...receiptResult.failedRequestTicketIds,
  ];
  if (retryTicketIds.length > 0) {
    await db
      .update(mobilePushTicketsTable)
      .set({
        nextCheckAt: nextRetryAt,
        checkedAt: now,
        attempts: sql`${mobilePushTicketsTable.attempts} + 1`,
      })
      .where(inArray(mobilePushTicketsTable.ticketId, retryTicketIds));
  }

  return {
    checkedCount: pendingRows.length,
    okCount: receiptResult.okTicketIds.length,
    errorCount: receiptResult.errorReceipts.length,
    deactivatedTokens,
    pendingCount: stillPendingTicketIds.length,
    expiredCount: expiredTicketIds.length,
    failedRequestCount: receiptResult.failedRequestTicketIds.length,
  };
}

export function startPushReceiptPoller(
  intervalMs = DEFAULT_RECEIPT_POLL_INTERVAL_MS,
): () => void {
  let running = false;

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const summary = await processPendingPushReceipts();
      if (summary.checkedCount > 0) {
        logger.info(
          {
            checkedCount: summary.checkedCount,
            okCount: summary.okCount,
            errorCount: summary.errorCount,
            deactivatedCount: summary.deactivatedTokens.length,
            pendingCount: summary.pendingCount,
            expiredCount: summary.expiredCount,
            failedRequestCount: summary.failedRequestCount,
          },
          "Processed pending Expo push receipts",
        );
      }
    } catch (err) {
      logger.warn({ err }, "Failed to process pending Expo push receipts");
    } finally {
      running = false;
    }
  };

  const timer = setInterval(() => {
    void tick();
  }, intervalMs);
  timer.unref();

  return () => {
    clearInterval(timer);
  };
}
