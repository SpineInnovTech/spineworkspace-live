/** Public, governed client for the SpineWorkspace Gateway. */
export { ApiError } from "./errors.js";
export { createPlatformClient, SpineWorkspace } from "./platform-client.js";
export type {
  AccessTokenProvider,
  ActiveWorkbenchContext,
  ApprovedCapabilityPlan,
  CapabilityCategory,
  CapabilityInputField,
  CapabilityManifest,
  CapabilityPlan,
  CapabilityRisk,
  ConnectedEcosystemResponse,
  SpineWorkspaceClientConfig,
  PlatformCatalogue,
  PlatformEndpointDescriptor,
  PlatformEndpointsResponse,
  PlatformPackagesResponse,
  PlatformServiceDescriptor,
  PlatformServicesResponse,
  PublicPlatformPackage,
  PreparedCapabilityPlan,
  WorkbenchCapability,
} from "./platform-types.js";
