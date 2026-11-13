const EXPECTED_SHARED_HOSTS = new Map([
  ["www.spineworkspace.com", { surface: "public_marketing", owner: "spineworkspace-surfaces" }],
  ["auth.spineworkspace.com", { surface: "one_access", owner: "apps/auth" }],
  ["platform.spineworkspace.com", { surface: "platform_control_plane", owner: "apps/platform" }],
]);

const EXPECTED_OPERATIONAL_HOSTS = [
  "founder.spineworkspace.com",
  "sales.spineworkspace.com",
  "cs.spineworkspace.com",
  "marketing.spineworkspace.com",
  "finance.spineworkspace.com",
  "operations.spineworkspace.com",
  "product.spineworkspace.com",
  "engineering.spineworkspace.com",
  "account-success.spineworkspace.com",
  "technical-account-success.spineworkspace.com",
  "business-intelligence.spineworkspace.com",
  "campaigns.spineworkspace.com",
  "knowledge-management.spineworkspace.com",
  "revops.spineworkspace.com",
  "support.spineworkspace.com",
  "brandstore.spineworkspace.com",
  "book-of-records.spineworkspace.com",
  "ops.spineworkspace.com",
];

const EXPECTED_MATURITY_STATES = ["not_formed", "forming", "partial", "formed", "degraded"];
const EXPECTED_READ_PATH = ["Browser", "Gateway", "Projection Engine", "Spine"];
const EXPECTED_LIVE_ENTITY_DISCLOSURE = [
  "canonical_identity",
  "lifecycle_state",
  "external_identities",
  "source_provenance",
  "freshness_or_sync_status",
  "evidence",
  "known_relationships",
  "unresolved_link_state",
];
const EXPECTED_ENTITY360_DISCLOSURES = [
  "coverage",
  "freshness",
  "provenance",
  "confidence",
  "uncertainty",
  "missing_relationship_classes",
  "unresolved_links",
];
const EXPECTED_WORKBENCH_COMPOSITION_INPUTS = [
  "hostname",
  "role",
  "department",
  "industry",
  "active_entity_or_work",
  "policy",
  "permissions",
  "available_capabilities",
];
const EXPECTED_WRITE_PATH = [
  "Browser/Twin",
  "governed command",
  "Capability Fabric",
  "owning integration/host",
  "reconciliation",
  "Spine",
];
const EXPECTED_ALLOWED_SPINE_TRAVERSAL_FIELDS = [
  "descriptors",
  "opaque_route_references",
  "intent",
  "bounded_context",
  "evidence",
  "approval",
  "status",
  "results",
];
const EXPECTED_DONOR_RUNTIME_PROHIBITIONS = [
  "copied_donor_shells",
  "copied_donor_authentication",
  "direct_database_clients",
  "provider_specific_backend_assumptions",
];
const EXPECTED_CONTROLS = [
  "Store in Spine",
  "Ask your Twin",
  "Assign your Twin",
  "Approve Twin's Action",
];
const EXPECTED_SUPERSEDES = [
  "fixed_per_role_entity360_navigation",
  "twin_only_reads_entity360",
  "global_or_sticky_four_button_controls",
  "role_workbook_role_domain_entity_classification",
  "direct_browser_database_or_provider_reads",
  "independent_donor_app_deployment",
  "generic_fallback_to_another_projection_on_unknown_hostname",
];
const EXPECTED_CAPABILITY_MODEL = {
  capability: "registered_operation",
  tool: "invocation_interface",
  integration: "credential_boundary_connection",
  action: "governed_proposed_or_authorized_effect",
};

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function recordOrEmpty(value) {
  return isRecord(value) ? value : {};
}

function arrayOrEmpty(value) {
  return Array.isArray(value) ? value : [];
}

function sameValues(actual, expected) {
  return (
    Array.isArray(actual) &&
    actual.length === expected.length &&
    actual.every((value, index) => value === expected[index])
  );
}

function addIf(errors, condition, message) {
  if (!condition) errors.push(message);
}

export function parseTotalEndStateContract(serializedContract) {
  return JSON.parse(serializedContract);
}

export function validateTotalEndStateContract(contract) {
  const errors = [];
  const contractObject = recordOrEmpty(contract);
  const topology = recordOrEmpty(contractObject.topology);
  const sharedHosts = arrayOrEmpty(topology.sharedHosts);
  const operationalHosts = arrayOrEmpty(topology.operationalHosts);
  const sharedHostByName = new Map(
    sharedHosts.map((host) => {
      const sharedHost = recordOrEmpty(host);
      return [sharedHost.hostname, sharedHost];
    })
  );
  const operationalHostnames = operationalHosts.map((host) => recordOrEmpty(host).hostname);

  addIf(errors, contractObject.schemaVersion === "1.0", "Schema version must be 1.0.");
  addIf(
    errors,
    topology.domain === "spineworkspace.com",
    "Topology domain must be spineworkspace.com."
  );
  addIf(errors, sharedHosts.length === 3, "Shared hosts must contain exactly 3 entries.");
  addIf(
    errors,
    EXPECTED_SHARED_HOSTS.size === sharedHostByName.size &&
      [...EXPECTED_SHARED_HOSTS].every(([hostname, expected]) => {
        const sharedHost = sharedHostByName.get(hostname);
        return sharedHost?.owner === expected.owner && sharedHost?.surface === expected.surface;
      }),
    "Shared hosts must have their separately owned canonical surfaces."
  );
  addIf(
    errors,
    operationalHosts.length === 18,
    "Operational hosts must contain exactly 18 entries."
  );
  addIf(
    errors,
    new Set(operationalHostnames).size === EXPECTED_OPERATIONAL_HOSTS.length &&
      EXPECTED_OPERATIONAL_HOSTS.every((hostname) => {
        const operationalHost = operationalHosts.find(
          (host) => recordOrEmpty(host).hostname === hostname
        );
        return recordOrEmpty(operationalHost).projectionId === hostname.split(".")[0];
      }),
    "Operational hosts must match the canonical 18-host topology."
  );
  addIf(
    errors,
    operationalHosts.every((host) => recordOrEmpty(host).runtimeOwner === "apps/web"),
    "Every operational host must be owned by the one apps/web projection runtime."
  );

  const runtime = recordOrEmpty(contractObject.runtime);
  addIf(
    errors,
    runtime.operationalProjectionRuntime === "apps/web",
    "Operational projection runtime must be apps/web."
  );
  addIf(
    errors,
    sameValues(runtime.readPath, EXPECTED_READ_PATH),
    "Read path must be Browser → Gateway → Projection Engine → Spine."
  );
  addIf(
    errors,
    runtime.browserDataAccess === "gateway_only",
    "Browser reads must use the Gateway only."
  );
  addIf(
    errors,
    runtime.unknownHostPolicy === "fail_closed",
    "Unknown host policy must be fail_closed."
  );
  const workbenchComposition = recordOrEmpty(runtime.workbenchComposition);
  addIf(
    errors,
    sameValues(workbenchComposition.inputs, EXPECTED_WORKBENCH_COMPOSITION_INPUTS),
    "Workbench composition inputs must remain complete."
  );
  const navigation = recordOrEmpty(workbenchComposition.navigation);
  addIf(
    errors,
    navigation.common === "shared_across_operational_hosts",
    "Common navigation must be shared across operational hosts."
  );
  addIf(
    errors,
    navigation.work === "from_active_projection",
    "Work navigation must come from the active projection."
  );
  const platformNavigation = recordOrEmpty(navigation.platform);
  addIf(
    errors,
    platformNavigation.hostname === "platform.spineworkspace.com" &&
      platformNavigation.owner === "apps/platform",
    "Platform navigation must be owned by platform.spineworkspace.com."
  );
  const donorRuntimePolicy = recordOrEmpty(runtime.donorRuntimePolicy);
  const appsWebDonorPolicy = recordOrEmpty(donorRuntimePolicy.appsWeb);
  addIf(
    errors,
    donorRuntimePolicy.independentDonorAppDeploymentAllowed === false &&
      sameValues(appsWebDonorPolicy.prohibited, EXPECTED_DONOR_RUNTIME_PROHIBITIONS),
    "Donor apps must not deploy independently and apps/web must prohibit copied donor runtime boundaries."
  );

  const entity360 = recordOrEmpty(contractObject.entity360);
  addIf(
    errors,
    sameValues(entity360.maturityStates, EXPECTED_MATURITY_STATES),
    "Entity 360 maturity states must be not_formed, forming, partial, formed, degraded."
  );
  addIf(
    errors,
    entity360.liveEntity?.isEntity360 === false,
    "A live entity must remain distinct from Entity 360."
  );
  addIf(
    errors,
    sameValues(entity360.liveEntity?.disclosures, EXPECTED_LIVE_ENTITY_DISCLOSURE),
    "Live entity disclosure requirements must remain complete."
  );
  addIf(
    errors,
    sameValues(entity360.disclosures, EXPECTED_ENTITY360_DISCLOSURES),
    "Entity 360 disclosure requirements must remain complete."
  );
  addIf(
    errors,
    entity360.formation?.minimumResolvedRelatedCanonicalEntities === 2 &&
      entity360.formation?.requiresSufficientEvidence === true,
    "Entity 360 formation must require two resolved related canonical entities and sufficient evidence."
  );
  addIf(
    errors,
    sameValues(entity360.formation?.visibleStates, ["formed", "degraded"]) &&
      entity360.formation?.degradedRequiresFreshnessMetadata === true,
    "Entity 360 may be visible only as formed or explicitly degraded with freshness metadata."
  );

  const informationClasses = recordOrEmpty(contractObject.informationClasses);
  addIf(
    errors,
    informationClasses.knowledge?.kind === "curated_knowledge" &&
      informationClasses.memory?.kind === "bounded_continuity_memory" &&
      informationClasses.knowledge?.kind !== informationClasses.memory?.kind,
    "Knowledge and Memory must remain distinct information classes."
  );
  addIf(
    errors,
    informationClasses.knowledge?.isOperationalTruth === false &&
      informationClasses.memory?.isOperationalTruth === false,
    "Knowledge and Memory must not become operational truth."
  );

  const capabilityModel = recordOrEmpty(contractObject.capabilityModel);
  addIf(
    errors,
    Object.entries(EXPECTED_CAPABILITY_MODEL).every(
      ([key, value]) => capabilityModel[key] === value
    ),
    "Capability, Tool, Integration, and Action must remain distinct contracts."
  );

  const governance = recordOrEmpty(contractObject.governance);
  addIf(
    errors,
    governance.readBoundary === "governed_read" && governance.writeBoundary === "governed_write",
    "Reads and writes must preserve their governed boundaries."
  );
  addIf(
    errors,
    sameValues(governance.writePath, EXPECTED_WRITE_PATH),
    "Governed writes must use the Capability Fabric, owning integration or host, reconciliation, and Spine."
  );
  addIf(
    errors,
    governance.approval?.requiresConcretePendingProposal === true,
    "Approval requires a concrete pending proposal."
  );
  addIf(
    errors,
    governance.approval?.requiresMatchingAuthority === true,
    "Approval requires matching authority."
  );
  addIf(
    errors,
    governance.approval?.visibility ===
      "only_for_matching_concrete_pending_governed_proposal_or_action",
    "Approval visibility must be limited to a matching concrete pending governed proposal or action."
  );
  addIf(
    errors,
    governance.controls?.placement === "contextual" && governance.controls?.globalSticky === false,
    "Human and Twin controls must be contextual and controls must not be global or sticky."
  );
  addIf(
    errors,
    sameValues(governance.controls?.controls, EXPECTED_CONTROLS),
    "The four contextual controls must remain the canonical OODA controls."
  );

  const security = recordOrEmpty(contractObject.security);
  addIf(
    errors,
    security.hostCredentialsTraverseSpine === false,
    "Host credentials must not traverse the Spine network."
  );
  addIf(
    errors,
    security.directBrowserDatabaseOrProviderReads === false,
    "Browser code must not read databases or providers directly."
  );
  addIf(
    errors,
    sameValues(security.allowedSpineTraversalFields, EXPECTED_ALLOWED_SPINE_TRAVERSAL_FIELDS),
    "Spine traversal fields must remain bounded to approved descriptors and outcomes."
  );
  addIf(
    errors,
    sameValues(contractObject.supersedes, EXPECTED_SUPERSEDES),
    "Contract supersession set must remain complete."
  );

  return { valid: errors.length === 0, errors };
}
