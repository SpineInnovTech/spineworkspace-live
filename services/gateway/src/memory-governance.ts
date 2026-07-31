/**
 * @deprecated Memory governance orphaning notice.
 *
 * This module used a `team` memory scope with no backing D1 table anywhere in
 * the repository, and it is not imported by `gateway/src/index.ts`. Per the
 * canonical Spine/Memory model, it must not be revived as a live handler.
 *
 * The single Promotion Gate is `services/pipeline/src/memory-promoter.ts`.
 * The single Triage classifier is `services/knowledge/src/triage-bot.ts`.
 *
 * Retain this file only for historical reference. New work must not depend on
 * it, and it may be deleted in a future cleanup pass.
 */
export type MemoryScope = "user" | "team" | "organization";
export type MemoryType = "conversation" | "insight" | "decision" | "pattern" | "workflow";
