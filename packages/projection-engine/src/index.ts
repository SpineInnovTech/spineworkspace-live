// ═══════════════════════════════════════════════════════════════════════════════
// Projection Engine — Public API
//
// This is the sole entry point for the Projection Engine package.
// All exports are stable contracts consumed by the gateway (BFF).
// ═══════════════════════════════════════════════════════════════════════════════

export { EntityAssembler } from "./assemblers/entity-assembler";
export { RelationshipResolver } from "./resolvers/relationship-resolver";
export {
  resolveObjectiveChain,
  computePriorityRank,
  OBJECTIVE_CHAIN_EDGES,
} from "./resolvers/objective-chain-resolver";
export type {
  ObjectiveChainInput,
  ObjectiveChainEdge,
  ChainRelatedEntity,
  ObjectivePriority,
  ResolvedObjectiveChain,
  KpiHealthInput,
  PriorityRankingInput,
} from "./resolvers/objective-chain-resolver";
export { CapabilityResolver } from "./resolvers/capability-resolver";
export { ReadinessCalculator } from "./resolvers/readiness-calculator";
export { ProjectionProfileResolver } from "./resolvers/projection-profile-resolver";
export { KnowledgeEnricher, SignalEnricher } from "./enrichers/knowledge-enricher";
export { GovernanceEvaluator } from "./evaluators/governance-evaluator";
export {
  ProjectionEngine,
  ProjectionCompositionError,
  adaptiveDepartmentToLegacy,
} from "./projection-engine";

export type {
  // Core contracts
  ProjectionRequest,
  LegacyProjectionRequest,
  ProjectionEngineRequest,
  ProjectionResponse,
  SharedWorkbench,
  ProjectionMetadata,
  WorkbenchProvenance,
  WorkbenchUser,

  // Spine entities
  SpineEntity,
  EntityProvenance,
  Relationship,
  TimelineEvent,

  // Intelligence
  Signal,
  SignalAction,
  MemoryRecord,
  KnowledgeContext,
  TopicSummary,
  Learning,
  Conversation,

  // Capabilities & Governance
  Capability,
  GovernanceStateProjection,
  AvailableAction,
  ActionParameter,

  // Twin
  TwinContext,
  Proposal,
  ProposalAction,

  // Readiness
  ReadinessReport,
  ReadinessBucket,
} from "./types";
