/**
 * Canonical public Spine v1 schema contract.
 *
 * This package exposes declarative schema and registry metadata only. It does
 * not expose tenant data, provider credentials, or the internal Spine runtime.
 */

export * from "./entities.js";
export * from "./universal-envelope.js";
export * from "./business-entities.js";
export * from "./business-context.js";
export * from "./kpi.js";
export * from "./signal.js";
export * from "./work.js";
export * from "./object-kind.js";
export * from "./entity-policy.js";
export * from "./field-semantics.js";
export * from "./workbenches.js";
export * from "./registry.js";
// G-18: versioned field-mapping plane
export * from "./mapping.js";
export * from "./mapping-plane.js";

// Tenant Spine Schema (business context-driven with real business fields and KPIs)
export * from "./tenant-schema.js";

// Generated from the canonical workbench spreadsheets.
export * from "./generated/workbench-schema.js";
