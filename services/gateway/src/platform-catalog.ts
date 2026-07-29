/**
 * Public Platform API catalogue.
 *
 * This is deliberately a catalogue of stable contracts, not a registry of
 * Cloudflare Workers. Clients discover packages and Gateway route families here;
 * service bindings, credentials, connection identifiers, and direct service
 * addresses remain private to the Gateway.
 */

type Authentication = "none" | "bearer" | "oauth" | "signature";
type Governance = "read_only" | "gateway_enforced" | "approval_required";
type HttpMethod = "GET" | "POST" | "DELETE";

interface PublicPackage {
  name: string;
  version: string;
  description: string;
  install: string;
  access: "public";
}

interface PlatformService {
  id: string;
  name: string;
  description: string;
  access: "gateway_only" | "oauth_resource_server" | "webhook_ingress";
  endpointGroups: readonly string[];
}

interface PlatformEndpoint {
  id: string;
  serviceId: string;
  methods: readonly HttpMethod[];
  path: string;
  authentication: Authentication;
  governance: Governance;
  summary: string;
}

const CATALOG_VERSION = "integratewise-platform-catalog.v1";

const PUBLIC_PACKAGES: readonly PublicPackage[] = Object.freeze([
  {
    name: "@integratewise/sdk",
    version: "1.0.0",
    description: "Typed client for the governed IntegrateWise Gateway API.",
    install: "npm install @integratewise/sdk",
    access: "public",
  },
  {
    name: "@integratewise/spine-schema",
    version: "1.0.0",
    description:
      "Canonical Spine v1 entities, field semantics, workbench definitions, and registry.",
    install: "npm install @integratewise/spine-schema",
    access: "public",
  },
]);

const PLATFORM_SERVICES: readonly PlatformService[] = Object.freeze([
  {
    id: "gateway",
    name: "API Gateway",
    description:
      "The single public entry point. It authenticates, resolves tenant context, applies policy, and routes requests.",
    access: "gateway_only",
    endpointGroups: ["platform", "health", "authentication"],
  },
  {
    id: "spine",
    name: "Adaptive Spine and Workbench",
    description: "Canonical operational truth and its role-specific Workbench projections.",
    access: "gateway_only",
    endpointGroups: ["workspace", "projections"],
  },
  {
    id: "integrations",
    name: "Integration Manager",
    description:
      "Connector discovery, installation, authorization, sync, and governed connected-system access.",
    access: "gateway_only",
    endpointGroups: ["connectors", "integrations", "webhooks"],
  },
  {
    id: "capabilities",
    name: "Capability Fabric",
    description:
      "Resolves available capabilities and prepares immutable plans; side effects require explicit approval.",
    access: "gateway_only",
    endpointGroups: ["capabilities", "governance"],
  },
  {
    id: "intelligence",
    name: "Intelligence and Twin",
    description:
      "Contextual reasoning, signals, and proposals. The Twin remains non-authoritative and approval-gated.",
    access: "gateway_only",
    endpointGroups: ["intelligence", "twin", "continuity"],
  },
  {
    id: "knowledge",
    name: "Knowledge and Continuity",
    description:
      "Evidence, memory, and continuity interfaces that inform work without replacing Spine truth.",
    access: "gateway_only",
    endpointGroups: ["knowledge", "continuity"],
  },
  {
    id: "mcp",
    name: "MCP Resource Server",
    description: "OAuth-protected MCP access for approved tools and resources.",
    access: "oauth_resource_server",
    endpointGroups: ["mcp"],
  },
  {
    id: "webhooks",
    name: "Webhook Ingress",
    description: "Verified inbound events from connected systems.",
    access: "webhook_ingress",
    endpointGroups: ["webhooks"],
  },
]);

const PLATFORM_ENDPOINTS: readonly PlatformEndpoint[] = Object.freeze([
  {
    id: "platform_catalog",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/api/v1/platform",
    authentication: "none",
    governance: "read_only",
    summary: "Discover the IntegrateWise Platform API and its resources.",
  },
  {
    id: "platform_packages",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/api/v1/platform/packages",
    authentication: "none",
    governance: "read_only",
    summary: "List public SDK and schema packages.",
  },
  {
    id: "platform_services",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/api/v1/platform/services",
    authentication: "none",
    governance: "read_only",
    summary: "List Gateway-visible platform service contracts.",
  },
  {
    id: "platform_endpoints",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/api/v1/platform/endpoints",
    authentication: "none",
    governance: "read_only",
    summary: "List stable Gateway endpoint families and their access requirements.",
  },
  {
    id: "platform_openapi",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/api/v1/platform/openapi.json",
    authentication: "none",
    governance: "read_only",
    summary: "Retrieve the OpenAPI 3.1 description for the public Gateway contract.",
  },
  {
    id: "platform_client_config",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/api/v1/platform/client-config",
    authentication: "none",
    governance: "read_only",
    summary:
      "Public frontend bootstrap: canonical API base URL, auth provider, publishable keys, feature flags, and runtime profile. Never returns secrets.",
  },
  {
    id: "gateway_health",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/health",
    authentication: "none",
    governance: "read_only",
    summary: "Check Gateway liveness.",
  },
  {
    id: "gateway_readiness",
    serviceId: "gateway",
    methods: ["GET"],
    path: "/health/ready",
    authentication: "none",
    governance: "read_only",
    summary: "Check the Gateway readiness view of configured platform services.",
  },
  {
    id: "connector_catalog",
    serviceId: "integrations",
    methods: ["GET"],
    path: "/api/v1/connectors/catalog",
    authentication: "none",
    governance: "read_only",
    summary: "Discover available connectors for onboarding and integration selection.",
  },
  {
    id: "workspace_projection",
    serviceId: "spine",
    methods: ["GET"],
    path: "/api/v1/workspace/projection/{department}",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Read a role-appropriate Workbench projection from Spine truth.",
  },
  {
    id: "workspace_entities",
    serviceId: "spine",
    methods: ["GET"],
    path: "/api/v1/workspace/entities",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Query canonical entities available to the authenticated tenant.",
  },
  {
    id: "workspace_connectors",
    serviceId: "integrations",
    methods: ["GET"],
    path: "/api/v1/workspace/connectors",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "List connectors activated for the authenticated tenant.",
  },
  {
    id: "workspace_connector_registration",
    serviceId: "integrations",
    methods: ["POST"],
    path: "/api/v1/workspace/register-connector",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Register a selected connector through the Gateway-managed flow.",
  },
  {
    id: "integration_authorization",
    serviceId: "integrations",
    methods: ["GET", "POST", "DELETE"],
    path: "/api/v1/integrations/{provider}",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Inspect, authorize, or disconnect a provider integration.",
  },
  {
    id: "workbench_capability_manifest",
    serviceId: "capabilities",
    methods: ["POST"],
    path: "/api/v1/workbench/capabilities/resolve",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Resolve the server-owned capability manifest for the active work context.",
  },
  {
    id: "workbench_capability_plan",
    serviceId: "capabilities",
    methods: ["POST"],
    path: "/api/v1/workbench/capabilities/{capabilityId}/invoke",
    authentication: "bearer",
    governance: "approval_required",
    summary: "Prepare an immutable plan for a selected capability; this does not execute it.",
  },
  {
    id: "workbench_capability_approval",
    serviceId: "capabilities",
    methods: ["POST"],
    path: "/api/v1/workbench/capability-plans/{planId}/approve",
    authentication: "bearer",
    governance: "approval_required",
    summary: "Explicitly approve a reviewed capability plan before execution.",
  },
  {
    id: "connected_ecosystem",
    serviceId: "capabilities",
    methods: ["GET"],
    path: "/api/v1/workbench/connected-ecosystem",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Read safe evidence of activated capabilities and integrations.",
  },
  {
    id: "intelligence_twin",
    serviceId: "intelligence",
    methods: ["POST"],
    path: "/api/v1/cognitive/twin",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Request Twin reasoning over the authenticated work context.",
  },
  {
    id: "knowledge_search",
    serviceId: "knowledge",
    methods: ["GET"],
    path: "/api/v1/knowledge/search",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Search tenant knowledge and evidence through the Gateway.",
  },
  {
    id: "spine_network",
    serviceId: "knowledge",
    methods: ["GET", "POST"],
    path: "/api/v1/spine-network/{operation}",
    authentication: "bearer",
    governance: "gateway_enforced",
    summary: "Access the semantic continuity interface without direct storage-tool access.",
  },
  {
    id: "mcp_resources",
    serviceId: "mcp",
    methods: ["GET", "POST"],
    path: "/v1/mcp/{operation}",
    authentication: "oauth",
    governance: "gateway_enforced",
    summary: "Use OAuth-protected MCP tools and resources.",
  },
  {
    id: "webhook_ingress",
    serviceId: "webhooks",
    methods: ["POST"],
    path: "/webhooks/{provider}",
    authentication: "signature",
    governance: "gateway_enforced",
    summary: "Deliver a provider-signed inbound webhook event.",
  },
]);

const DISCOVERY_PATHS = new Set([
  "/api/v1/platform",
  "/api/v1/platform/packages",
  "/api/v1/platform/services",
  "/api/v1/platform/endpoints",
  "/api/v1/platform/openapi.json",
]);

export function isPlatformDiscoveryPath(path: string): boolean {
  return DISCOVERY_PATHS.has(path);
}

export function platformDiscoveryOptionsResponse(path: string): Response | null {
  if (!isPlatformDiscoveryPath(path)) return null;

  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Accept, Content-Type",
      "Access-Control-Max-Age": "86400",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

export function routePlatformDiscoveryRequest(request: Request): Response | null {
  const path = new URL(request.url).pathname;
  if (!isPlatformDiscoveryPath(path) || request.method !== "GET") return null;

  const origin = new URL(request.url).origin;
  if (path === "/api/v1/platform") {
    return publicJson({
      version: CATALOG_VERSION,
      apiVersion: "v1",
      gateway: {
        origin,
        directServiceAccess: "disabled",
        description:
          "All platform traffic enters through the Gateway; internal services are not public endpoints.",
      },
      resources: {
        packages: "/api/v1/platform/packages",
        services: "/api/v1/platform/services",
        endpoints: "/api/v1/platform/endpoints",
        openapi: "/api/v1/platform/openapi.json",
      },
    });
  }

  if (path === "/api/v1/platform/packages") {
    return publicJson({ version: CATALOG_VERSION, packages: PUBLIC_PACKAGES });
  }

  if (path === "/api/v1/platform/services") {
    return publicJson({
      version: CATALOG_VERSION,
      services: PLATFORM_SERVICES,
      notice:
        "Services are reachable only through the Gateway. This response intentionally excludes Worker bindings, direct addresses, credentials, and tenant connection details.",
    });
  }

  if (path === "/api/v1/platform/endpoints") {
    return publicJson({ version: CATALOG_VERSION, endpoints: PLATFORM_ENDPOINTS });
  }

  return publicJson(createOpenApi(origin), "application/vnd.oai.openapi+json;version=3.1");
}

// ─── Client-Config bootstrap ─────────────────────────────────────────────────
//
// The single public, pre-auth endpoint every frontend calls first to learn its
// canonical API base URL, auth provider, and PUBLISHABLE keys. It is
// intentionally handled outside routePlatformDiscoveryRequest because it needs
// environment values. ClientConfigEnv exposes only public-safe fields, so this
// path structurally cannot leak a secret (no secret binding is in scope here).

const CLIENT_CONFIG_PATH = "/api/v1/platform/client-config";

/** Public-safe subset of the Gateway env. Deliberately excludes every secret. */
export interface ClientConfigEnv {
  /** Canonical base URL for all frontend↔backend calls (packages/config SSOT). */
  PLATFORM_API_BASE_URL?: string;
  /** Auth provider selection; when absent it is inferred from the keys present. */
  AUTH_PROVIDER?: string;
  /** Descope project id — publishable, safe to expose to the browser. */
  DESCOPE_PROJECT_ID?: string;
  /** Clerk publishable key — publishable, safe to expose to the browser. */
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?: string;
  /** Deployment environment, mapped to a runtime profile. */
  ENVIRONMENT?: string;
}

export function isClientConfigPath(path: string): boolean {
  return path === CLIENT_CONFIG_PATH;
}

export function clientConfigOptionsResponse(path: string): Response | null {
  if (path !== CLIENT_CONFIG_PATH) return null;
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Accept, Content-Type",
      "Access-Control-Max-Age": "86400",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

function mapProfile(environment?: string): "development" | "customer-zero" | "external" {
  switch (environment) {
    case "prod":
    case "production":
      return "external";
    case "test":
    case "customer-zero":
      return "customer-zero";
    default:
      return "development";
  }
}

export function buildClientConfigResponse(env: ClientConfigEnv, origin: string): Response {
  const clerkPublishableKey = env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? null;
  const descopeProjectId = env.DESCOPE_PROJECT_ID ?? null;
  const provider =
    env.AUTH_PROVIDER === "clerk" || env.AUTH_PROVIDER === "descope"
      ? env.AUTH_PROVIDER
      : clerkPublishableKey
        ? "clerk"
        : "descope";

  return publicJson({
    version: CATALOG_VERSION,
    contractVersion: "1.0",
    apiBaseUrl: env.PLATFORM_API_BASE_URL ?? origin,
    auth: { provider, descopeProjectId, clerkPublishableKey },
    features: {},
    profile: mapProfile(env.ENVIRONMENT),
  });
}

function publicJson(payload: unknown, contentType = "application/json; charset=utf-8"): Response {
  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": contentType,
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}

function createOpenApi(origin: string): Record<string, unknown> {
  const servicesById = new Map(PLATFORM_SERVICES.map((service) => [service.id, service]));
  const paths: Record<string, Record<string, unknown>> = {};

  for (const endpoint of PLATFORM_ENDPOINTS) {
    const pathItem = paths[endpoint.path] || {};
    const service = servicesById.get(endpoint.serviceId);
    const parameters = pathParameters(endpoint.path);

    for (const method of endpoint.methods) {
      pathItem[method.toLowerCase()] = {
        operationId: `${endpoint.id}_${method.toLowerCase()}`,
        summary: endpoint.summary,
        tags: [service?.name || endpoint.serviceId],
        ...(parameters.length > 0 ? { parameters } : {}),
        security:
          endpoint.authentication === "bearer" || endpoint.authentication === "oauth"
            ? [{ bearerAuth: [] }]
            : [],
        responses: {
          "200": { description: "Successful response" },
          ...(endpoint.authentication === "bearer" || endpoint.authentication === "oauth"
            ? { "401": { description: "Authentication is required" } }
            : {}),
          ...(endpoint.governance === "approval_required"
            ? { "409": { description: "The reviewed plan is no longer eligible for execution" } }
            : {}),
        },
      };
    }

    paths[endpoint.path] = pathItem;
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "IntegrateWise Platform API",
      version: "v1",
      description:
        "Gateway contract for IntegrateWise. All tenant data and capability actions are governed by the Gateway; no direct internal service access is available.",
    },
    servers: [{ url: origin }],
    security: [{ bearerAuth: [] }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    paths,
  };
}

function pathParameters(path: string): Array<Record<string, unknown>> {
  return Array.from(path.matchAll(/\{([^}]+)\}/g), ([, name]) => ({
    name,
    in: "path",
    required: true,
    schema: { type: "string" },
  }));
}
