/** Public, governed client for the IntegrateWise Gateway. */
export { ApiError } from "./errors.js";
export { createPlatformClient, IntegrateWise } from "./platform-client.js";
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
  IntegrateWiseClientConfig,
  PreparedCapabilityPlan,
  WorkbenchCapability,
} from "./platform-types.js";
