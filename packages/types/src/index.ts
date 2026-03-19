// @integratewise/types - Shared Zod schemas and TypeScript types

// UUID types and utilities (import first as other modules depend on these)
export * from "./uuid.js";

// Core schemas
export * from "./spine.js";
export * from "./spine_contracts.js";
export * from "./webhooks.js";
export * from "./common.js";
export * from "./adaptive-schema.js";
export * from "./schema-updater.js";
export * from "./success-schema.js";

// Flow classification system (A/B/C routing)
export * from "./flow-classifier.js";

// Event bus with idempotency, DLQ, circuit breaker
export * from "./event-bus.js";

// Workspace real-time updates
export * from "./workspace-updater.js";

// Billing and payment types
export * from "./billing.js";

// Spine entity canonical types (task, note, conversation, plan, health-metric), exposed under a namespace
export * as SpineEntities from "./spine-entities/index.js";

// Re-export renamed types explicitly so consumers can import by new name
export type { WebhookEvent } from "./spine.js";
export { WebhookEventSchema } from "./spine.js";
export type { SpineTask, SpineNote } from "./spine_contracts.js";
export { SpineTaskSchema, SpineNoteSchema } from "./spine_contracts.js";
