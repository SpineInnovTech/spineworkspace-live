/**
 * MCP Pool — Startup registrations.
 *
 * Defines pre-wired MCP manifests and registers them against available
 * Cloudflare service bindings at worker startup.
 */

import type { Pool } from "./pool";
import type { MCPServiceManifest, McpCapabilityPlane } from "./types";

export interface PreWiredRegistration {
  /** The service binding name in wrangler.toml. */
  bindingName: string;
  /** The manifest describing this MCP's capabilities. */
  manifest: MCPServiceManifest;
  /** Capability plane for governance/routing. */
  plane?: McpCapabilityPlane;
  /** Tenant IDs allowed to invoke this MCP. Empty = all tenants. */
  allowedTenants?: string[];
  /** Workspace IDs allowed to invoke this MCP. Empty = all workspaces. */
  allowedWorkspaces?: string[];
  /** User IDs allowed to invoke this MCP. Empty = all users. */
  allowedUsers?: string[];
  /** Roles allowed to invoke this MCP. Empty = all roles. */
  allowedRoles?: string[];
}

/**
 * Pre-wired MCP services that ship with the Pool.
 * Each entry corresponds to a service binding in wrangler.toml.
 */
const PRE_WIRED: PreWiredRegistration[] = [
  // ── Provider Management MCP ──
  {
    bindingName: "PROVIDER_MANAGEMENT",
    manifest: {
      id: "provider-management",
      name: "Provider Management MCP",
      version: "1.0.0",
      description: "Manages provider apps, OAuth connections, and credential lifecycle",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        {
          name: "providers.list",
          version: "1.0.0",
          description: "List all registered provider backends",
        },
        {
          name: "providers.health",
          version: "1.0.0",
          description: "Check health of a specific provider backend",
        },
        {
          name: "apps.list",
          version: "1.0.0",
          description: "List applications registered with a provider",
        },
        {
          name: "apps.get",
          version: "1.0.0",
          description: "Get details of a specific provider app",
        },
        {
          name: "apps.create",
          version: "1.0.0",
          description: "Register a new application with a provider",
        },
        {
          name: "connections.list",
          version: "1.0.0",
          description: "List OAuth connections for a provider",
        },
        {
          name: "connections.get",
          version: "1.0.0",
          description: "Get details of a specific connection",
        },
        {
          name: "connections.connect",
          version: "1.0.0",
          description: "Initiate a new OAuth connection",
        },
        { name: "connections.delete", version: "1.0.0", description: "Remove a connection" },
        { name: "connections.status", version: "1.0.0", description: "Check connection status" },
        {
          name: "connections.invoke",
          version: "1.0.0",
          description: "Invoke an external API through an existing connection",
        },
        {
          name: "connections.health",
          version: "1.0.0",
          description: "Check health of a connection",
        },
        { name: "oauth.start", version: "1.0.0", description: "Start an OAuth authorization flow" },
        {
          name: "oauth.callback",
          version: "1.0.0",
          description: "Handle OAuth callback to complete authorization",
        },
        { name: "oauth.status", version: "1.0.0", description: "Check status of an OAuth flow" },
      ],
    },
    plane: "operational",
    allowedTenants: [], // empty = all tenants
    allowedUsers: [], // empty = all users
  },
  // ── Integration Management MCP ──
  {
    bindingName: "INTEGRATION_MANAGEMENT",
    manifest: {
      id: "integration-management",
      name: "Integration Management MCP",
      version: "1.0.0",
      description:
        "Manages connector lifecycle, sync orchestration, webhook management, and schema intelligence",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        { name: "connectors.install", version: "1.0.0", description: "Install a new connector" },
        { name: "connectors.configure", version: "1.0.0", description: "Configure a connector" },
        { name: "connectors.enable", version: "1.0.0", description: "Enable a connector" },
        { name: "connectors.disable", version: "1.0.0", description: "Disable a connector" },
        { name: "connectors.remove", version: "1.0.0", description: "Remove a connector" },
        { name: "connectors.get", version: "1.0.0", description: "Get connector details" },
        { name: "connectors.list", version: "1.0.0", description: "List connectors" },
        { name: "connectors.providers", version: "1.0.0", description: "List available providers" },
        { name: "connectors.stats", version: "1.0.0", description: "Connector statistics" },
        { name: "sync.start", version: "1.0.0", description: "Start a sync job" },
        { name: "sync.complete", version: "1.0.0", description: "Complete a sync job" },
        { name: "sync.cancel", version: "1.0.0", description: "Cancel a sync job" },
        { name: "sync.retry", version: "1.0.0", description: "Retry a failed sync job" },
        { name: "sync.list", version: "1.0.0", description: "List sync jobs" },
        {
          name: "sync.latest",
          version: "1.0.0",
          description: "Get latest sync job for a connector + entity type",
        },
        { name: "sync.stats", version: "1.0.0", description: "Sync job statistics" },
        { name: "webhooks.register", version: "1.0.0", description: "Register a webhook" },
        { name: "webhooks.pause", version: "1.0.0", description: "Pause a webhook" },
        { name: "webhooks.resume", version: "1.0.0", description: "Resume a webhook" },
        { name: "webhooks.remove", version: "1.0.0", description: "Remove a webhook" },
        { name: "webhooks.list", version: "1.0.0", description: "List webhooks" },
        {
          name: "webhooks.findByEvent",
          version: "1.0.0",
          description: "Find webhooks by provider + event type",
        },
        { name: "webhooks.stats", version: "1.0.0", description: "Webhook statistics" },
        { name: "schemas.register", version: "1.0.0", description: "Register a raw schema" },
        {
          name: "schemas.normalize",
          version: "1.0.0",
          description: "Normalize a schema to canonical form",
        },
        { name: "schemas.list", version: "1.0.0", description: "List schemas" },
        {
          name: "schemas.latest",
          version: "1.0.0",
          description: "Get latest schema for connector + entity type",
        },
        { name: "schemas.entityTypes", version: "1.0.0", description: "List all entity types" },
        { name: "schemas.diff", version: "1.0.0", description: "Compare two schemas" },
      ],
    },
    plane: "operational",
    allowedTenants: [],
    allowedUsers: [],
  },
  // ── Task Management MCP ──
  {
    bindingName: "TASK_MANAGEMENT",
    manifest: {
      id: "task-management",
      name: "Task Management MCP",
      version: "1.0.0",
      description:
        "Task Registry — manages scheduled tasks, execution history, and lifecycle across all task categories",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        { name: "tasks.create", version: "1.0.0", description: "Create a new scheduled task" },
        { name: "tasks.get", version: "1.0.0", description: "Get task details by ID" },
        {
          name: "tasks.list",
          version: "1.0.0",
          description: "List tasks with filters (tenant, type, status, capability)",
        },
        { name: "tasks.update", version: "1.0.0", description: "Update task fields" },
        { name: "tasks.delete", version: "1.0.0", description: "Delete a task permanently" },
        {
          name: "tasks.pause",
          version: "1.0.0",
          description: "Pause a task (stop scheduling, mark paused)",
        },
        { name: "tasks.resume", version: "1.0.0", description: "Resume a paused task" },
        {
          name: "tasks.retry",
          version: "1.0.0",
          description: "Retry a failed task (reset to idle)",
        },
        {
          name: "tasks.run",
          version: "1.0.0",
          description: "Trigger immediate execution of a task",
        },
        {
          name: "tasks.runNow",
          version: "1.0.0",
          description: "Trigger immediate execution of a task (alias for tasks.run)",
        },
        {
          name: "tasks.schedule",
          version: "1.0.0",
          description: "Set or update the schedule on an existing task",
        },
        {
          name: "tasks.cancel",
          version: "1.0.0",
          description: "Cancel a running task and stop future scheduling",
        },
        {
          name: "tasks.watch",
          version: "1.0.0",
          description: "Register an event-based watch task (triggerType defaults to event)",
        },
        {
          name: "tasks.createFromTemplate",
          version: "1.0.0",
          description: "Create a task from a predefined template",
        },
        {
          name: "tasks.listTemplates",
          version: "1.0.0",
          description: "List available task templates with optional category filter",
        },
        {
          name: "tasks.history",
          version: "1.0.0",
          description: "Get execution history for a task",
        },
        {
          name: "tasks.logs",
          version: "1.0.0",
          description: "Get execution logs with optional status/trigger filters",
        },
        {
          name: "tasks.metrics",
          version: "1.0.0",
          description: "Get aggregated metrics for a task (error rate, avg duration, etc.)",
        },
        {
          name: "tasks.getDue",
          version: "1.0.0",
          description: "[internal] Get tasks due for execution",
        },
        {
          name: "tasks.markCompleted",
          version: "1.0.0",
          description: "[internal] Mark a task run as completed",
        },
        {
          name: "tasks.markFailed",
          version: "1.0.0",
          description: "[internal] Mark a task run as failed",
        },
        {
          name: "tasks.dlq",
          version: "1.0.0",
          description: "List dead-letter tasks for a tenant with replay count",
        },
      ],
    },
    plane: "operational",
    allowedTenants: [],
    allowedUsers: [],
  },
  // ── Spine MCP ──
  {
    bindingName: "SPINE",
    manifest: {
      id: "spine",
      name: "Spine MCP",
      version: "1.0.0",
      description: "Canonical entity CRUD service — single source of truth for platform entities",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        { name: "connections.list", version: "1.0.0", description: "List connections" },
        { name: "connections.get", version: "1.0.0", description: "Get a connection by ID" },
        { name: "connections.create", version: "1.0.0", description: "Create a connection" },
        { name: "connections.update", version: "1.0.0", description: "Update a connection" },
        { name: "connections.delete", version: "1.0.0", description: "Delete a connection" },
        { name: "connectors.list", version: "1.0.0", description: "List connectors" },
        { name: "connectors.get", version: "1.0.0", description: "Get a connector by ID" },
        { name: "connectors.create", version: "1.0.0", description: "Create a connector" },
        { name: "connectors.update", version: "1.0.0", description: "Update a connector" },
        { name: "connectors.delete", version: "1.0.0", description: "Delete a connector" },
        { name: "syncJobs.list", version: "1.0.0", description: "List sync jobs" },
        { name: "syncJobs.get", version: "1.0.0", description: "Get a sync job by ID" },
        { name: "syncJobs.create", version: "1.0.0", description: "Create a sync job" },
        { name: "syncJobs.update", version: "1.0.0", description: "Update a sync job" },
        { name: "webhooks.list", version: "1.0.0", description: "List webhooks" },
        { name: "webhooks.get", version: "1.0.0", description: "Get a webhook by ID" },
        { name: "webhooks.create", version: "1.0.0", description: "Create a webhook" },
        { name: "webhooks.update", version: "1.0.0", description: "Update a webhook" },
        { name: "webhooks.delete", version: "1.0.0", description: "Delete a webhook" },
        { name: "schemas.list", version: "1.0.0", description: "List schemas" },
        { name: "schemas.get", version: "1.0.0", description: "Get a schema by ID" },
        { name: "schemas.create", version: "1.0.0", description: "Create a schema" },
        { name: "capabilities.list", version: "1.0.0", description: "List capabilities" },
        { name: "timeline.list", version: "1.0.0", description: "List timeline events" },
        { name: "timeline.create", version: "1.0.0", description: "Create a timeline event" },
        { name: "stats.get", version: "1.0.0", description: "Get entity counts and statistics" },
      ],
    },
    plane: "operational",
    allowedTenants: [],
    allowedUsers: [],
  },
  // ── Continuity Bridge — canonical 20-tool surface ──
  // Locked by decision D-2026-06-06-008 (figma.* purged; 20 tools live).
  // Authority: docs/ip/tech/CONTINUITY_BRIDGE_DEPLOYMENT_STATUS.md §4.
  // All three groups are served by the continuity worker (CONTINUITY binding);
  // in environments without that binding the entries are skipped by registerPreWired.
  // ── MEMORY MCP (7) ──
  {
    bindingName: "CONTINUITY",
    manifest: {
      id: "memory-mcp",
      name: "Memory MCP",
      version: "1.0.0",
      description: "Governed organization, conversational, and personal memory",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        {
          name: "memory.search_org",
          version: "1.0.0",
          description: "Search organization memory",
          machineClient: true,
        },
        {
          name: "memory.read_org",
          version: "1.0.0",
          description: "Read organization memory",
          machineClient: true,
        },
        {
          name: "memory.propose",
          version: "1.0.0",
          description: "Propose a memory for governed promotion",
          machineClient: true,
        },
        {
          name: "memory.read_conversational",
          version: "1.0.0",
          description: "Read conversational memory",
          machineClient: true,
        },
        {
          name: "memory.write_conversational",
          version: "1.0.0",
          description: "Write conversational memory",
          machineClient: true,
        },
        {
          name: "memory.read_personal",
          version: "1.0.0",
          description: "Read personal memory",
          machineClient: true,
        },
        {
          name: "memory.list_decisions",
          version: "1.0.0",
          description: "List governed decisions held in memory",
          machineClient: true,
        },
      ],
    },
    plane: "cognitive",
    allowedTenants: [],
    allowedUsers: [],
  },
  // ── SESSION MCP (3) ──
  {
    bindingName: "CONTINUITY",
    manifest: {
      id: "session-mcp",
      name: "Session MCP",
      version: "1.0.0",
      description: "Session context, summaries, and recents",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        {
          name: "session.get_context",
          version: "1.0.0",
          description: "Get the current session context",
          machineClient: true,
        },
        {
          name: "session.summarize",
          version: "1.0.0",
          description: "Summarize a session",
          machineClient: true,
        },
        {
          name: "session.list_recent",
          version: "1.0.0",
          description: "List recent sessions",
          machineClient: true,
        },
      ],
    },
    plane: "cognitive",
    allowedTenants: [],
    allowedUsers: [],
  },
  // ── TOOL MCP (10) ──
  {
    bindingName: "CONTINUITY",
    manifest: {
      id: "tool-mcp",
      name: "Tool MCP",
      version: "1.0.0",
      description: "Spine entity, relationship, signal, proposal, and knowledge tools",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        {
          name: "spine.entity.get",
          version: "1.0.0",
          description: "Fetch a single canonical Spine entity by type and ID",
          machineClient: true,
        },
        {
          name: "spine.entity.search",
          version: "1.0.0",
          description: "Full-text search across canonical Spine entities",
          machineClient: true,
        },
        {
          name: "spine.relationship.list",
          version: "1.0.0",
          description: "List governed relationships for an entity",
          machineClient: true,
        },
        {
          name: "signal.list",
          version: "1.0.0",
          description: "List relevant signals for an entity or workspace",
          machineClient: true,
        },
        {
          name: "signal.get",
          version: "1.0.0",
          description: "Get a signal by ID",
          machineClient: true,
        },
        {
          name: "proposal.create",
          version: "1.0.0",
          description: "Create a governed proposal",
          machineClient: true,
        },
        {
          name: "proposal.status",
          version: "1.0.0",
          description: "Get the status of a governed proposal",
          machineClient: true,
        },
        {
          name: "book.list",
          version: "1.0.0",
          description: "List books in the governed library",
          machineClient: true,
        },
        {
          name: "kb.search",
          version: "1.0.0",
          description: "Search the governed knowledge base",
          machineClient: true,
        },
        {
          name: "playbook.handoff",
          version: "1.0.0",
          description: "Execute a governed playbook handoff",
          machineClient: true,
        },
      ],
    },
    plane: "operational",
    allowedTenants: [],
    allowedUsers: [],
  },
  // ── Deployment MCP — the Spine coding-tool boundary ──
  // Doctrine spine-model/1.3.1: coding agents are deployment clients, never
  // deployment systems. They invoke deployments.* through the Pool; this MCP
  // owns build, gates, adapters, health verification, spine recording, and
  // timeline emission. Production provider credentials live with the MCP.
  {
    bindingName: "DEPLOYMENT",
    manifest: {
      id: "deployment",
      name: "Deployment MCP",
      version: "1.0.0",
      description:
        "Governed deployment execution — build, gates, health verification, spine recording",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        {
          name: "deployment.create",
          version: "1.0.0",
          description:
            "Create a deployment (service, environment, version) — approval-class for production",
          machineClient: true,
        },
        {
          name: "deployment.status",
          version: "1.0.0",
          description: "Get a deployment record by id",
          machineClient: true,
        },
        {
          name: "deployment.list",
          version: "1.0.0",
          description: "List deployment records (service/environment filters)",
          machineClient: true,
        },
        {
          name: "deployment.rollback",
          version: "1.0.0",
          description:
            "Roll back an environment to a previous deployment (critical risk — approval required)",
          machineClient: true,
        },
        {
          name: "deployment.health",
          version: "1.0.0",
          description: "Verify deployment health via the provider adapter",
          machineClient: true,
        },
      ],
    },
    plane: "operational",
    allowedTenants: ["iw-platform-operator"],
    allowedUsers: [],
  },
  // ── Spine Dev MCP (free-model development connector) ──
  // Internal Worker; the binding is added when it is first deployed (with approval).
  // Dev MCP enforces its own tenant allowlist, permissions and repository policy.
  {
    bindingName: "DEV_MCP",
    manifest: {
      id: "dev-mcp",
      name: "Spine Dev MCP",
      version: "1.0.0",
      description: "Free-model development connector and repository lifecycle tools",
      visibility: "internal",
      healthEndpoint: "/health",
      capabilities: [
        { name: "dev.repo.discover", version: "1.0.0", description: "Discover repositories, branches, files and code" },
        { name: "dev.code.read", version: "1.0.0", description: "Read allowlisted source files" },
        { name: "dev.code.edit", version: "1.0.0", description: "Propose and apply patches to isolated dev branches" },
        { name: "dev.git.action", version: "1.0.0", description: "Create dev branches, commit and open pull requests for review" },
        { name: "dev.checks.run", version: "1.0.0", description: "Run lint, typecheck, tests and builds in the sandboxed runner" },
        { name: "dev.model.free_infer", version: "1.0.0", description: "Free-model inference only; never a paid fallback" },
        { name: "dev.lovable.inspect", version: "1.0.0", description: "Read Spine's paired Lovable project records" },
        { name: "dev.deploy.inspect", version: "1.0.0", description: "Read Cloudflare and Vercel deployment state" },
        { name: "dev.design.inspect", version: "1.0.0", description: "Read design-system sources and Figma file summaries" },
        { name: "dev.manifest.prepare", version: "1.0.0", description: "Prepare deployment manifests and rollback plans (no deploy)" },
        { name: "dev.agent.discover", version: "1.0.0", description: "Discover available development agents and free-model capabilities" },
        { name: "dev.agent.delegate", version: "1.0.0", description: "Delegate bounded tasks on isolated dev branches to the sandboxed runner" },
        { name: "dev.task.status", version: "1.0.0", description: "Inspect status of delegated Dev MCP tasks" },
        { name: "dev.task.result", version: "1.0.0", description: "Retrieve scrubbed results for delegated Dev MCP tasks" },
        { name: "dev.contract.evidence", version: "1.0.0", description: "Collect SHA-256 contract and verification evidence" },
      ],
    },
    plane: "development",
    allowedTenants: ["iw-platform-operator"],
    allowedUsers: [],
  },
];

/**
 * Register all pre-wired MCPs whose service bindings are available.
 * Returns the count of successfully registered services.
 *
 * Missing bindings are surfaced loudly rather than silently skipped: a pool
 * that is "healthy but empty" (total: 0) because every CONTINUITY/SPINE/etc.
 * binding is absent is a deployment defect, not clean behavior.
 */
export function registerPreWired(pool: Pool, env: Record<string, unknown>): number {
  let count = 0;
  const missing: string[] = [];

  for (const registration of PRE_WIRED) {
    if (pool.registry.get(registration.manifest.id)) {
      continue;
    }
    const binding = env[registration.bindingName];
    if (!binding) {
      // Binding not available — record it so a misconfigured Worker is obvious.
      // Expected only in Workers legitimately without the full binding set.
      missing.push(`${registration.manifest.id} (${registration.bindingName})`);
      continue;
    }

    const result = pool.register(
      registration.manifest,
      registration.bindingName,
      registration.allowedTenants,
      registration.allowedUsers,
      {
        plane: registration.plane,
        allowedWorkspaces: registration.allowedWorkspaces,
        allowedRoles: registration.allowedRoles,
        trust: "first_party",
      }
    );
    if (result.success) {
      console.log(
        `[mcp-pool] Registered: ${registration.manifest.id} (${registration.bindingName})`
      );
      count++;
    } else {
      console.warn(
        `[mcp-pool] Failed to register ${registration.manifest.id}: ${(result as any).error}`
      );
    }
  }

  if (missing.length > 0) {
    console.warn(
      `[mcp-pool] Skipped ${missing.length} pre-wired registration(s) because ` +
        `their service binding is absent from this Worker environment: ` +
        missing.join(", ")
    );
  }

  return count;
}
