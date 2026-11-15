export type PageArchetype = "List" | "Detail" | "Catalog" | "Queue" | "Rail" | "Playground" | "Summary";
export type PlatformState =
  | "Loading"
  | "Ready with records"
  | "Zero"
  | "Unbound"
  | "Not configured"
  | "Denied"
  | "Session expired"
  | "Error"
  | "Stale"
  | "Partial"
  | "Unsupported";

export type RouteItem = {
  id: string;
  area: "Platform Home" | "Integrate" | "Configure" | "Intelligence" | "Personal Account";
  path: string;
  title: string;
  archetype: PageArchetype;
  stage: 1 | 2 | 3;
  audience: string;
  requirement: string;
};

export const platformRoutes: RouteItem[] = [
  { id: "UI-001", area: "Platform Home", path: "/", title: "Overview", archetype: "Summary", stage: 1, audience: "customer", requirement: "Exceptions first; real readiness, connections, capabilities, context, decisions and usage; source stamps and partial data." },
  { id: "UI-002", area: "Platform Home", path: "/readiness", title: "Readiness", archetype: "Detail", stage: 1, audience: "customer", requirement: "Independent readiness dimensions, exact checked revision, blocker and next authorized action." },
  { id: "UI-003", area: "Platform Home", path: "/activity", title: "Activity", archetype: "List", stage: 1, audience: "customer", requirement: "Attributable events; event versus receipt time; filters, correlation and no synthetic feed." },
  { id: "UI-004", area: "Integrate", path: "/integrate", title: "Integration Manager", archetype: "List", stage: 2, audience: "customer", requirement: "Hosts/accounts/bindings; exact external account and custodian; multidimensional readiness." },
  { id: "UI-005", area: "Integrate", path: "/integrate/marketplace", title: "Connector Marketplace", archetype: "Catalog", stage: 2, audience: "customer", requirement: "Published provider capabilities, version, custody, requirements; discover existing eligible bindings first." },
  { id: "UI-006", area: "Integrate", path: "/integrate/marketplace/[id]", title: "Connector Listing", archetype: "Detail", stage: 2, audience: "customer", requirement: "Version, account/scope requirements, actual adapter support, consent and connect/reuse handoff." },
  { id: "UI-007", area: "Integrate", path: "/integrate/connectors/[id]", title: "Connection Detail", archetype: "Detail", stage: 2, audience: "customer", requirement: "One canonical detail with bindings, grants, schemas, routes, sync, activation, continuity, usage and audit tabs." },
  { id: "UI-008", area: "Integrate", path: "/integrate/hosts", title: "Connected Hosts", archetype: "List", stage: 2, audience: "customer", requirement: "Supported observed/declared inventory, current host grant, publication profile and visibility limits." },
  { id: "UI-009", area: "Integrate", path: "/integrate/hosts/[id]", title: "Host Detail", archetype: "Detail", stage: 2, audience: "customer", requirement: "Exact host binding, observed assets, authorized consumers, compatibility and runtime evidence." },
  { id: "UI-010", area: "Integrate", path: "/integrate/activate", title: "Activation Hub", archetype: "Rail", stage: 2, audience: "customer", requirement: "Durable resumable activation with per-step evidence; no token-means-ready shortcut." },
  { id: "UI-011", area: "Integrate", path: "/integrate/activate/[runId]", title: "Activation Run", archetype: "Detail", stage: 2, audience: "customer", requirement: "Exact run/config/grant versions, attempts, interruption state, revalidation and safe resume." },
  { id: "UI-012", area: "Configure", path: "/configure", title: "Environment", archetype: "Detail", stage: 2, audience: "customer", requirement: "Authorized observed environment table/map; desired versus observed configuration." },
  { id: "UI-013", area: "Configure", path: "/configure/discovery", title: "Discovery Findings", archetype: "List", stage: 2, audience: "customer", requirement: "Observed versus declared findings, provenance, risk and proposed changes." },
  { id: "UI-014", area: "Configure", path: "/configure/schemas", title: "Schemas", archetype: "Detail", stage: 2, audience: "customer", requirement: "Source and normalized object/field schemas, type, sensitivity, revision, compatibility." },
  { id: "UI-015", area: "Configure", path: "/configure/mappings", title: "Mappings", archetype: "List", stage: 2, audience: "customer", requirement: "Versioned source-to-target mapping with permitted sample validation and downstream impact." },
  { id: "UI-016", area: "Configure", path: "/configure/routes", title: "Routes", archetype: "List", stage: 2, audience: "customer", requirement: "Eligible/rejected semantic routes with exact account, scope and verification support." },
  { id: "UI-017", area: "Configure", path: "/configure/policies", title: "Configuration Policy Bindings", archetype: "List", stage: 2, audience: "customer", requirement: "Projection of shared policy owner; no parallel policy store." },
  { id: "UI-018", area: "Configure", path: "/configure/versions", title: "Configuration Versions", archetype: "List", stage: 2, audience: "customer", requirement: "Draft/validated/active/observed evidence; diff, impact and supported rollback." },
  { id: "UI-019", area: "Configure", path: "/configure/versions/[id]", title: "Configuration Version", archetype: "Detail", stage: 2, audience: "customer", requirement: "Immutable version diff and evidence; expected-revision change and governed activation." },
  { id: "UI-020", area: "Configure", path: "/configure/adaptation", title: "Adaptation Proposals", archetype: "Queue", stage: 2, audience: "customer", requirement: "Customer shared-view/domain tuning proposals; version, evidence, impact and approved rollback, not autonomous changes." },
  { id: "UI-021", area: "Intelligence", path: "/intelligence", title: "Intelligence Overview", archetype: "Summary", stage: 3, audience: "customer-with-admin-inspection-subroute", requirement: "Twin readiness and allowed intelligence dependencies; not a second chat product." },
  { id: "UI-022", area: "Intelligence", path: "/intelligence/twin", title: "Twin Home", archetype: "Detail", stage: 3, audience: "customer-with-admin-inspection-subroute", requirement: "ActingAs, RoleMatrix, current permitted context, proposals, outcomes and continuity." },
  { id: "UI-023", area: "Intelligence", path: "/intelligence/twin/agents", title: "Twin Agents", archetype: "List", stage: 3, audience: "admin inspection only", requirement: "Admin-only manifest/version/configuration inspection and provenance; no agent picker or fleet total." },
  { id: "UI-024", area: "Intelligence", path: "/intelligence/twin/agents/[id]", title: "Agent Inspection", archetype: "Detail", stage: 3, audience: "admin inspection only", requirement: "Bounded authority, dependencies and authorized trace inspection; never direct agent chat." },
  { id: "UI-025", area: "Intelligence", path: "/intelligence/domains", title: "Domain Intelligence", archetype: "List", stage: 3, audience: "customer-with-admin-inspection-subroute", requirement: "Thirteen canonical domain labels with role, scope, pack revision, readiness and read/propose/execute decisions." },
  { id: "UI-026", area: "Intelligence", path: "/intelligence/domains/[id]", title: "Domain Pack", archetype: "Detail", stage: 3, audience: "customer-with-admin-inspection-subroute", requirement: "Registered capabilities, workflows, metrics, schemas and dependencies; no invented pack catalog." },
  { id: "UI-027", area: "Intelligence", path: "/intelligence/models", title: "Models and Providers", archetype: "List", stage: 3, audience: "customer-with-admin-inspection-subroute", requirement: "Configured providers/models, custody references, permitted use, actual health and measured consumption." },
  { id: "UI-028", area: "Intelligence", path: "/intelligence/routing", title: "Model Routing", archetype: "List", stage: 3, audience: "customer-with-admin-inspection-subroute", requirement: "Approved selection/fallback policies and data-boundary checks; changes versioned." },
  { id: "UI-029", area: "Intelligence", path: "/intelligence/playground", title: "AI Playground", archetype: "Playground", stage: 3, audience: "customer-with-admin-inspection-subroute", requirement: "Diagnostic authorized request/response/trace; no ungoverned tools or alternate conversational agent." },
  { id: "UI-084", area: "Personal Account", path: "/account/access", title: "My Access", archetype: "Detail", stage: 1, audience: "customer-self-service", requirement: "Own verified identities, memberships, resource scopes, host/tool access and effective permissions." },
  { id: "UI-085", area: "Personal Account", path: "/account/sessions", title: "My Sessions", archetype: "List", stage: 1, audience: "customer-self-service", requirement: "Own session/device assurance, expiry and supported revocation." },
  { id: "UI-086", area: "Personal Account", path: "/account/grants", title: "My Grants & Consent", archetype: "List", stage: 1, audience: "customer-self-service", requirement: "Own granted consumers, scopes, purpose, expiry, consent and revocation impact." },
  { id: "UI-087", area: "Personal Account", path: "/account/preferences", title: "Preferences", archetype: "Detail", stage: 1, audience: "customer-self-service", requirement: "Theme, density, timezone and notifications only; no canonical authority storage." },
];

export const stateModel: Array<{ state: PlatformState; behavior: string; tone: "success" | "warning" | "danger" | "info" | "neutral" | "primary" }> = [
  { state: "Loading", behavior: "Skeleton or prior permitted value marked refreshing; never a transient zero.", tone: "neutral" },
  { state: "Ready with records", behavior: "Data, correct scope, source and as-of time.", tone: "success" },
  { state: "Zero", behavior: "Successful complete query with no records; contextual next step.", tone: "neutral" },
  { state: "Unbound", behavior: "No source contract bound; implementation/service limitation.", tone: "warning" },
  { state: "Not configured", behavior: "Supported customer capability lacks configuration; offer permitted setup.", tone: "info" },
  { state: "Denied", behavior: "Safe explanation and access-request action; no sensitive existence disclosure.", tone: "danger" },
  { state: "Session expired", behavior: "Reauthenticate and return safely; distinct from permission denial.", tone: "warning" },
  { state: "Error", behavior: "Failed dependency, correlation ID and safe retry guidance.", tone: "danger" },
  { state: "Stale", behavior: "Retained authorized value with age and stale reason; block fresh actions.", tone: "warning" },
  { state: "Partial", behavior: "Successful sources plus precise unavailable portions; no complete total.", tone: "info" },
  { state: "Unsupported", behavior: "Unavailable operation/version/adapter; no working-looking action.", tone: "neutral" },
];

export const pipelineDefinition = {
  id: "one-ingress-activation-pipeline",
  version: "pipeline@2026.11.05",
  source: "versioned pipeline definition",
  stages: [
    { key: "observe", label: "Observe", state: "Ready with records", evidence: "host inventory rev obs_7421", owner: "Integration Manager" },
    { key: "bind", label: "Bind", state: "Partial", evidence: "2 bindings complete, HRIS field map pending", owner: "Configuration Fabric" },
    { key: "authorize", label: "Authorize", state: "Denied", evidence: "finance export requires controller approval", owner: "One Access" },
    { key: "activate", label: "Activate", state: "Not configured", evidence: "schedule window unset", owner: "Activation coordinator" },
    { key: "verify", label: "Verify", state: "Stale", evidence: "last receipt 42m old; needs fresh probe", owner: "Govern/Hermes" },
  ] satisfies Array<{ key: string; label: string; state: PlatformState; evidence: string; owner: string }>,
};

export const primaryAreas = ["Platform Home", "Twin Home", "Integrate", "Configure", "Intelligence", "Personal Account"] as const;
export function routesFor(area: RouteItem["area"]) {
  return platformRoutes.filter((route) => route.area === area);
}
