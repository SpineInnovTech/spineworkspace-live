/** Canonical browser feature bindings. Metadata never grants authority. */
export interface ProductFeature { path: string; title: string; renderer: "section" | "ecosystem" | "capabilities" | "hosts" | "readiness" | "mcp" | "unavailable"; audience: "member" | "admin" | "operator"; sourceApp: string; section?: string }
export const PLATFORM_FEATURES: readonly ProductFeature[] = [
  {
    "path": "/platform/connected-ecosystem",
    "title": "Connected Ecosystem",
    "renderer": "ecosystem",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/connections",
    "title": "Connections",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "connector",
    "section": "integration-manager"
  },
  {
    "path": "/platform/connected-ecosystem/marketplace",
    "title": "Marketplace",
    "renderer": "ecosystem",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/activity",
    "title": "Activity",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/capabilities",
    "title": "Capabilities",
    "renderer": "capabilities",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/discovery",
    "title": "Discovery",
    "renderer": "hosts",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/grants",
    "title": "Grants",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/hosts",
    "title": "Hosts",
    "renderer": "hosts",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/matrices",
    "title": "Capability Matrices",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/connected-ecosystem/publications",
    "title": "Publications",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "connector"
  },
  {
    "path": "/platform/access/clients",
    "title": "Client Registry",
    "renderer": "unavailable",
    "audience": "admin",
    "sourceApp": "auth"
  },
  {
    "path": "/platform/access/providers",
    "title": "Providers",
    "renderer": "unavailable",
    "audience": "admin",
    "sourceApp": "auth"
  },
  {
    "path": "/platform/access/grants",
    "title": "Access Grants",
    "renderer": "unavailable",
    "audience": "admin",
    "sourceApp": "auth"
  },
  {
    "path": "/platform/access/activity",
    "title": "Access Activity",
    "renderer": "unavailable",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/access/capabilities",
    "title": "Capabilities",
    "renderer": "capabilities",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/access/connections",
    "title": "Connections",
    "renderer": "ecosystem",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/access/discovery",
    "title": "Discovery",
    "renderer": "hosts",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/access/hosts",
    "title": "Hosts",
    "renderer": "hosts",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/access/marketplace",
    "title": "Marketplace",
    "renderer": "ecosystem",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/access/matrices",
    "title": "Capability Matrices",
    "renderer": "unavailable",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/access/publications",
    "title": "Publications",
    "renderer": "unavailable",
    "audience": "admin",
    "sourceApp": "one-access-console"
  },
  {
    "path": "/platform/activation",
    "title": "Activation Readiness",
    "renderer": "readiness",
    "audience": "member",
    "sourceApp": "activation"
  },
  {
    "path": "/platform/mcp",
    "title": "MCP Pool",
    "renderer": "mcp",
    "audience": "member",
    "sourceApp": "mcp-servers"
  },
  {
    "path": "/platform/capability-manager",
    "title": "Capability Manager",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "capability-manager"
  },
  {
    "path": "/platform/ai-models",
    "title": "Models & Agents",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "ai-models"
  },
  {
    "path": "/platform/knowledge",
    "title": "Knowledge",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "knowledge"
  },
  {
    "path": "/platform/memory-continuity",
    "title": "Memory & Continuity",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "memory-continuity"
  },
  {
    "path": "/platform/automation",
    "title": "Automation",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "automation"
  },
  {
    "path": "/platform/pipelines",
    "title": "Pipelines",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "pipelines"
  },
  {
    "path": "/platform/governance",
    "title": "Governance",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "governance"
  },
  {
    "path": "/platform/observability",
    "title": "Observability",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "observability"
  },
  {
    "path": "/platform/runtime",
    "title": "Runtime",
    "renderer": "section",
    "audience": "member",
    "sourceApp": "platform",
    "section": "runtime"
  },
  {
    "path": "/platform/environment",
    "title": "Environment",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "platform",
    "section": "environment"
  },
  {
    "path": "/platform/brain",
    "title": "Intelligence",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "platform",
    "section": "brain"
  },
  {
    "path": "/platform/architecture",
    "title": "Platform Architecture",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "platform",
    "section": "architecture"
  },
  {
    "path": "/platform/tailadmin-architecture",
    "title": "Console Architecture",
    "renderer": "unavailable",
    "audience": "member",
    "sourceApp": "platform",
    "section": "tailadmin-architecture"
  },
  {
    "path": "/platform/console/alerts",
    "title": "Alerts",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/provisioning",
    "title": "Tenant Provisioning",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/teams",
    "title": "Teams",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/roles",
    "title": "Roles & Permissions",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/service-accounts",
    "title": "Service Accounts",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/connections",
    "title": "Connection Instances",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/integrations",
    "title": "Integration Manager",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/secrets",
    "title": "Credentials & Secrets",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/webhooks",
    "title": "Webhooks",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/capabilities",
    "title": "Capability Catalog",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/coverage",
    "title": "Provider Coverage",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/tools",
    "title": "Tools & Actions",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/mcp-registry",
    "title": "MCP Registry",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/tool-exposure",
    "title": "Tool Exposure",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/model-providers",
    "title": "Model Providers",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/models",
    "title": "Model Registry",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/agents",
    "title": "Agents",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/prompts",
    "title": "Prompt Registry",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/automations",
    "title": "Automations",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/pipelines",
    "title": "Pipelines",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/jobs",
    "title": "Jobs & Schedules",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/policies",
    "title": "Execution Policies",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/config",
    "title": "Config Manager",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/env-vars",
    "title": "Environment Variables",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/flags",
    "title": "Feature Flags",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/schemas",
    "title": "Schema Registry",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/applications",
    "title": "Applications",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/releases",
    "title": "Releases",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/deploy-envs",
    "title": "Environments",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/rollbacks",
    "title": "Rollbacks",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/data-policies",
    "title": "Data Policies",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/compliance",
    "title": "Compliance",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/audit",
    "title": "Audit Logs",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/health",
    "title": "Platform Health",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/logs",
    "title": "Logs & Traces",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/metrics",
    "title": "Metrics",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/incidents",
    "title": "Incidents",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/billing",
    "title": "Plans & Billing",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/usage",
    "title": "Usage Metering",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/entitlements",
    "title": "Entitlements",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/settings",
    "title": "Platform Settings",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/regions",
    "title": "Regions & Residency",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/console/maintenance",
    "title": "Maintenance",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform-console"
  },
  {
    "path": "/platform/control/overview",
    "title": "Overview",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/connectors",
    "title": "Connectors",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/marketplace",
    "title": "Marketplace",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/agents",
    "title": "Agents",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/pipelines",
    "title": "Pipelines",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/automations",
    "title": "Automations",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/observability",
    "title": "Observability",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/governance",
    "title": "Governance",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/settings",
    "title": "Settings",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/organizations",
    "title": "Organizations",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  },
  {
    "path": "/platform/control/users",
    "title": "Users",
    "renderer": "unavailable",
    "audience": "operator",
    "sourceApp": "platform"
  }
] as const;
