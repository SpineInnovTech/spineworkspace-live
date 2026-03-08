// @integratewise/types - Shared Zod schemas and TypeScript types

// UUID types and utilities (import first as other modules depend on these)
export * from './uuid';

// Core schemas
export * from './spine';
export * from './spine_contracts';
export * from './webhooks';
export * from './common';

// Billing and payment types
export * from './billing';

// Spine entity canonical types (task, note, conversation, plan, health-metric), exposed under a namespace
export * as SpineEntities from './spine-entities';

// Re-export renamed types explicitly so consumers can import by new name
export type { WebhookEvent } from './spine';
export { WebhookEventSchema } from './spine';
export type { SpineTask, SpineNote } from './spine_contracts';
export { SpineTaskSchema, SpineNoteSchema } from './spine_contracts';
