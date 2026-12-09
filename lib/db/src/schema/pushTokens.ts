import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';
import { usersTable } from './auth';

export const mobilePushTokensTable = pgTable(
  'mobile_push_tokens',
  {
    id: varchar('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    expoPushToken: varchar('expo_push_token', { length: 255 })
      .notNull()
      .unique(),
    platform: varchar('platform', { length: 32 }).notNull(),
    deviceName: varchar('device_name', { length: 160 }),
    enabled: boolean('enabled').notNull().default(true),
    minRisk: varchar('min_risk', { length: 32 }).notNull().default('high'),
    lastNotifiedAt: timestamp('last_notified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index('IDX_mobile_push_tokens_user_id').on(table.userId)],
);

export type MobilePushTokenRow = typeof mobilePushTokensTable.$inferSelect;
export type InsertMobilePushTokenRow = typeof mobilePushTokensTable.$inferInsert;

export const mobilePushTicketsTable = pgTable(
  'mobile_push_tickets',
  {
    id: varchar('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    ticketId: varchar('ticket_id', { length: 255 }).notNull().unique(),
    tokenId: varchar('token_id').references(() => mobilePushTokensTable.id, {
      onDelete: 'cascade',
    }),
    expoPushToken: varchar('expo_push_token', { length: 255 }).notNull(),
    status: varchar('status', { length: 32 }).notNull().default('pending'),
    errorCode: varchar('error_code', { length: 128 }),
    attempts: integer('attempts').notNull().default(0),
    nextCheckAt: timestamp('next_check_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    checkedAt: timestamp('checked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('IDX_mobile_push_tickets_status_next_check').on(
      table.status,
      table.nextCheckAt,
    ),
    index('IDX_mobile_push_tickets_token_id').on(table.tokenId),
  ],
);

export type MobilePushTicketRow = typeof mobilePushTicketsTable.$inferSelect;
export type InsertMobilePushTicketRow =
  typeof mobilePushTicketsTable.$inferInsert;
