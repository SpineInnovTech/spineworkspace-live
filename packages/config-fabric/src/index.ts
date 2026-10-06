export { API_VERSION, COMPILER_VERSION, DEPLOYMENT_BY_SPINE_ENV, FUNDAMENTAL_KINDS } from "./constants.ts";
export { canonicalJsonString, canonicalize } from "./canonical-json.ts";
export {
  FabricValidationError,
  formatFabricIssues,
  type FabricValidationIssue,
} from "./errors.ts";
export { loadManifestFiles, findFabricManifestRoot } from "./load-manifests.ts";
export { loadDiscoveryManifestFiles, findDiscoveryManifestRoot } from "./load-discovery-manifests.ts";
export {
  verifyBootstrapCapabilityParity,
  type CapabilityParityReport,
  type CapabilityParityRow,
} from "./capability-parity.ts";
export { validateManifests } from "./validate-manifests.ts";
export { compileEffectiveConfig, type EffectiveConfigBundle } from "./compile-effective-config.ts";
export { loadGatewayWebRuntimeAuthority } from "./runtime-authority.ts";
export {
  verifyGatewayWebEquivalence,
  type EquivalenceComparison,
  type EquivalenceReport,
} from "./equivalence.ts";
