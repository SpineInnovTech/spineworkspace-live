/**
 * IntegrateWise Types Package
 * 
 * Shared TypeScript types for all services and applications.
 */

// ============================================================================
// Core Types
// ============================================================================

export * from './billing';
export * from './adaptive-schema';
export * from './spine_contracts';
export * from './unified-connector-registry';
export * from './flow-classifier';
export * from './success-schema';

// ============================================================================
// Sync & Entitlements (NEW)
// ============================================================================

export * from './sync-entitlements';

// ============================================================================
// Spine Entities
// ============================================================================

// Schema-driven architecture (new)
export * from './schema';
export * from './schema-accessor';
export * from './bff-transform';

// ============================================================================
// Utility Types
// ============================================================================

export * from './wiring-constants';
export * from './schema-updater';

// ============================================================================
// Re-exports for convenience
// ============================================================================

export type { 
  AcceleratorManifest,
  AcceleratorType,
  EntityField,
  EntityModel,
  SignalDefinition,
  ViewProjection
} from '@integratewise/accelerators';
