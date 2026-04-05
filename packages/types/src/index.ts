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
export * from './success-schema';

export {
  FLOW_CHARACTERISTICS,
  FLOW_CLASSIFIER_REGISTRY,
  classifyConnectorFull,
  createStoredClassification,
  getFlowRouting,
  getFlowTypeDescription,
} from './flow-classifier';

export type {
  ClassifyConnectorInput,
  ClassifyConnectorResult,
  ConnectorClassification,
  FlowCharacteristics,
  FlowRoutingDecision,
  SimpleFlowClassification,
  StoredFlowClassification,
} from './flow-classifier';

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
