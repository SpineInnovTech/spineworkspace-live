/**
 * IntegrateWise Capability Fabric
 * Central export point for all capability framework modules
 */

// Registry
export { CapabilityRegistryImpl, createDefaultRegistry } from './capability-registry/registry';
export type {
  CapabilityDefinition,
  CapabilityDomain,
  CapabilityInvocation,
  CapabilityOutput,
  CapabilityPermission,
  CapabilityRegistry,
  CapabilitySignalRequirement,
  CapabilityState,
  CapabilityStep,
  HandlerType,
} from './capability-registry/types';

// Context
export { ContextBuilder } from './capability-context/context-builder';
export type {
  AssembledContext,
  ContextQuery,
  HistoricalContext,
  SignalContext,
} from './capability-context/context-builder';

// Engine
export { CapabilityEngine } from './capability-engine/engine';
export type { CapabilityEngineConfig, StepExecutionResult } from './capability-engine/engine';
