/**
 * Platform Microfrontend — Main Export
 * All features surface: Platform Control Board
 * SpineWorkspace Kernel: Spine, ADK, Discovery, Capability Resolver, Loader, Normalizer, Projection
 */

// Design Tokens (single source of truth)
export { iwTokens, cssVars, type IWTokens } from "./lib/design-tokens";

// Types
export type {
  PlatformNavigationSection,
  PlatformNavigationItem,
  PlatformModule,
  PlatformModuleProps,
  PlatformModuleId,
  ProjectedConnector,
  DiscoveryEngineResponse,
  CapabilityDescriptor,
  SpineNetworkNode,
  SpineNetworkEdge,
  AgentCommunicationEvent,
  ToolDataShareEvent,
  CapabilityMatrixEntry,
  ToolCapabilityEntry,
  AgentCommunicationVisual,
  ToolDataShareVisual,
  PlatformState,
  ConfigField,
  DepartmentWorkbenchConfig,
} from "./types";

// Core Shell
export { PlatformShell } from "./components/PlatformShell";
export { PlatformSidebar } from "./components/PlatformSidebar";
export { PlatformHeader } from "./components/PlatformHeader";

// Kernel Views — SpineWorkspace-owned
export { SpineFabricView } from "./components/spine/SpineFabricView";
export { SpineNetworkView } from "./components/spine/SpineNetworkView";
export { OODAPipelineView } from "./components/pipeline/OODAPipelineView";
export { AgentStatusView } from "./components/agents/AgentStatusView";
export { MemoryQueuesView } from "./components/memory/MemoryQueuesView";
export { ToolCapabilityMatrixView } from "./components/capability/ToolCapabilityMatrixView";
export { CapabilityExposerView } from "./components/capability/CapabilityExposerView";
export { ConfigurationManagerView } from "./components/configuration/ConfigurationManagerView";
export { ActivationManagerView } from "./components/activation/ActivationManagerView";

// Provider
export { PlatformProvider, usePlatform } from "./components/PlatformProvider";
