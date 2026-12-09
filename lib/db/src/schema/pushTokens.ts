import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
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
