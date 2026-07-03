/**
 * IW-CUSTOMER-ZERO — One Ecosystem Connection Architecture.
 *
 *   One workspace. One trust boundary. One Integration Manager.
 *   Everything else is a projection.
 *
 * Integration Manager connects apps to Spine. Spine connects truth to
 * frontends. ADK/Twin connects intelligence to humans. Everything converges in
 * the Spine.
 *
 * Usage:
 *   const connection = createEcosystemConnection({ workspaceId, authProvider, identityToken })
 *   const manager = new IntegrationManager({ workspace, connection, router, sink })
 *   await manager.enable({ provider: "salesforce", scopes: [...] })
 *   await manager.syncAll() // hydrates the Spine
 */

export * from "./types"
export {
  AdapterRouter,
  resolveAdapterKind,
  type IntegrationAdapter,
  type AdapterFetchResult,
} from "./adapters"
export {
  IntegrationManager,
  createEcosystemConnection,
  isScopeAllowed,
  capabilityForProvider,
  type IntegrationManagerContext,
  type EnableIntegrationInput,
  type SyncResult,
} from "./integration-manager"
export { CUSTOMER_ZERO_CONFIG, type CustomerZeroConfig } from "./customer-zero.config"
export {
  runActivation,
  InMemorySpineSink,
  type ActivationInput,
  type ActivationDeps,
  type ActivationResult,
} from "./activation"
export { createDemoActivationDeps } from "./demo-deps"
export { NangoAdapter } from "./adapters/nango-adapter"
export { createStubNangoClient } from "./adapters/stub-nango-client"
export {
  InMemoryEntity360Store,
} from "./spine/spine-store"
export {
  ResolvingIngestionPipeline,
} from "./spine/ingestion-pipeline"
export {
  DEFAULT_CONFIDENCE_THRESHOLD,
  extractDomain,
  bestAccountMatch,
  type ResolutionKeys,
  type MatchResult,
} from "./spine/entity-resolution"
export type {
  AccountEntity360,
  AccountMetrics,
  Entity360Store,
  RelatedRef,
  Signal,
  SignalKind,
  SignalSeverity,
  SourceRef,
  TimelineEvent,
} from "./spine/entity360"
