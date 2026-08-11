/**
 * Canonical public Spine v1 schema contract.
 *
 * This package exposes declarative schema and registry metadata only. It does
 * not expose tenant data, provider credentials, or the internal Spine runtime.
 */

export * from "./entities.js";
export * from "./object-kind.js";
export * from "./entity-policy.js";
export * from "./field-semantics.js";
export * from "./workbenches.js";
export * from "./registry.js";

// Tenant Spine Schema (business context-driven, not hardcoded)
export * from "./tenant-schema.js";

// Generated from the canonical workbench spreadsheets.
export * from "./generated/workbench-schema.js";
