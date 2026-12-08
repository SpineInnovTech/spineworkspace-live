import "server-only";

import { permissionsForRole, BOARD_POLICY_VERSION } from "./authority";
import { listAudit } from "./audit";
import { getActiveVersion, listVersions } from "./config";
import { type ContextTrust } from "./context-trust";
import { readContextEvidence } from "../../context-snapshot";
import { BoardStoreUnavailableError } from "./errors";
import { buildProjectionMeta } from "./projection-meta";
import type {
  BoardActor,
  BoardColumn,
  BoardPermission,
  BoardRow,
  BoardSurface,
  BoardSurfaceState,
} from "./types";
import { asArray, asRecord, callGateway, CONTRACT_PATHS, text } from "./upstream";
import { parseAccessGrants } from "@spineworkspace/contracts";

/**
 * Read surfaces for the Platform Board.
 *
 * Each surface declares the permission it needs and the authority that owns
 * its data. Board-owned surfaces read the Board's own durable records; every
 * other surface reads its owner through the Gateway and reports the owner's
 * answer, including "unavailable" and "denied".
 */

export interface SurfaceContext {
  actor: BoardActor;
  request: Request;
}

export interface SurfaceDefinition {
  id: string;
  title: string;
  description: string;
  permission: BoardPermission;
  source: string;
  columns: BoardColumn[];
}

const STATUS_COLUMN: BoardColumn = { key: "status", label: "Status", format: "status" };

export const SURFACE_DEFINITIONS: Record<string, SurfaceDefinition> = {
  organization: {
    id: "organization",
    title: "Organization",
    description: "The tenant this session is bound to, its plan and your role in it.",
    permission: "board.admin.read",
    source: "Gateway workspace discovery",
    columns: [
      { key: "field", label: "Field" },
      { key: "value", label: "Value", format: "mono" },
    ],
  },
  workspaces: {
    id: "workspaces",
    title: "Workspaces",
    description: "Workspace scope resolved for this session and the configuration bound to it.",
    permission: "board.admin.read",
    source: "Gateway workspace discovery + Board configuration",
    columns: [
      { key: "workspace", label: "Workspace", format: "mono" },
      { key: "configuration", label: "Configuration" },
      STATUS_COLUMN,
    ],
  },
  members: {
    id: "members",
    title: "Members",
    description: "People with access to this tenant.",
    permission: "board.admin.read",
    source: "Tenancy directory",
    columns: [
      { key: "member", label: "Member" },
      { key: "role", label: "Role" },
      STATUS_COLUMN,
    ],
  },
  roles: {
    id: "roles",
    title: "Roles & Permissions",
    description: "The role-to-permission policy the Board enforces on the server.",
    permission: "board.admin.read",
    source: "Board authority policy",
    columns: [
      { key: "role", label: "Role" },
      { key: "permissions", label: "Permissions" },
    ],
  },
  security: {
    id: "security",
    title: "Security",
    description: "Session provenance, enforced policy and recent workspace configuration evidence.",
    permission: "board.admin.read",
    source: "Board authority policy + Tenants workspace configuration audit",
    columns: [
      { key: "control", label: "Control" },
      { key: "value", label: "Value", format: "mono" },
      STATUS_COLUMN,
    ],
  },
  capabilities: {
    id: "capabilities",
    title: "Runtime layers",
    description:
      "Runtime layers probed with a real round trip just now. These are layer probes, not authorized capabilities: a capability is resolved per piece of Work and re-checked for authorization, health, binding, policy and approval at use time.",
    permission: "board.read",
    source: "Gateway capability status",
    columns: [
      { key: "layer", label: "Layer" },
      { key: "configured", label: "Configured" },
      { key: "latency", label: "Latency", format: "mono" },
      STATUS_COLUMN,
    ],
  },
  extensions: {
    id: "extensions",
    title: "Extensions",
    description: "Connector catalog entries available to this tenant.",
    permission: "board.read",
    source: "Gateway connector catalog",
    columns: [
      { key: "extension", label: "Extension" },
      { key: "category", label: "Category" },
      STATUS_COLUMN,
    ],
  },
  context: {
    id: "context",
    title: "Business Context",
    description:
      "The projection snapshot behind this workspace: its coverage, quality, freshness, expiry and context hash. The snapshot is a rebuildable cache, not truth.",
    permission: "board.read",
    source: "Gateway workspace discovery",
    columns: [
      { key: "field", label: "Field" },
      { key: "value", label: "Value", format: "mono" },
    ],
  },
  "context/sources": {
    id: "context/sources",
    title: "Context Sources",
    description: "Source systems contributing to business context.",
    permission: "board.read",
    source: "Context service",
    columns: [
      { key: "source", label: "Source" },
      { key: "state", label: "State" },
      STATUS_COLUMN,
    ],
  },
  "context/mappings": {
    id: "context/mappings",
    title: "Context Mappings",
    description: "Field mappings from source systems into the Spine schema.",
    permission: "board.read",
    source: "Context service",
    columns: [
      { key: "mapping", label: "Mapping" },
      { key: "target", label: "Target" },
      STATUS_COLUMN,
    ],
  },
  "context/quality": {
    id: "context/quality",
    title: "Context Quality",
    description:
      "Coverage and quality are reported separately. Covered but stale is stale; unmet coverage reports unmet with low confidence and no score.",
    permission: "board.read",
    source: "Gateway workspace discovery",
    columns: [
      { key: "field", label: "Field" },
      { key: "value", label: "Value", format: "mono" },
    ],
  },
  knowledge: {
    id: "knowledge",
    title: "Knowledge",
    description: "Knowledge records published to this tenant.",
    permission: "board.read",
    source: "Gateway knowledge service",
    columns: [
      { key: "record", label: "Record" },
      { key: "kind", label: "Kind" },
      STATUS_COLUMN,
    ],
  },
  memory: {
    id: "memory",
    title: "Memory",
    description:
      "Memory candidates and published promotions, by their reported state. A candidate enters ingestion, triage and the Promotion Queue; it is not canonical until the governed promotion completes. Authorized reviewers promote from the Workbench approvals queue; this Board reports state and never promotes.",
    permission: "board.read",
    source: "Gateway memory service",
    columns: [
      { key: "memory", label: "Memory" },
      { key: "scope", label: "Scope" },
      STATUS_COLUMN,
    ],
  },
  automations: {
    id: "automations",
    title: "Automations",
    description: "Workflows and triggers registered for this tenant.",
    permission: "board.read",
    source: "Gateway pipeline service",
    columns: [
      { key: "automation", label: "Automation" },
      { key: "trigger", label: "Trigger" },
      STATUS_COLUMN,
    ],
  },
  pipelines: {
    id: "pipelines",
    title: "Pipelines",
    description: "Data pipelines and their last known state.",
    permission: "board.read",
    source: "Gateway pipeline service",
    columns: [
      { key: "pipeline", label: "Pipeline" },
      { key: "schedule", label: "Schedule" },
      STATUS_COLUMN,
    ],
  },
  runs: {
    id: "runs",
    title: "Runs",
    description: "Recent pipeline and automation runs.",
    permission: "board.read",
    source: "Gateway pipeline service",
    columns: [
      { key: "run", label: "Run", format: "mono" },
      { key: "started", label: "Started", format: "timestamp" },
      STATUS_COLUMN,
    ],
  },
  governance: {
    id: "governance",
    title: "Governance",
    description: "Decisions awaiting a human, and the policy they are bound to.",
    permission: "board.read",
    source: "Gateway Govern service",
    columns: [
      { key: "decision", label: "Decision" },
      { key: "requested", label: "Requested", format: "timestamp" },
      STATUS_COLUMN,
    ],
  },
  audit: {
    id: "audit",
    title: "Audit",
    description: "Append-only record of every Board action in this tenant.",
    permission: "board.audit.read",
    source: "Tenants workspace configuration audit",
    columns: [
      { key: "action", label: "Action" },
      { key: "actor", label: "Actor", format: "mono" },
      { key: "target", label: "Target", format: "mono" },
      { key: "outcome", label: "Outcome", format: "status" },
      { key: "occurredAt", label: "When", format: "timestamp" },
    ],
  },
  adaptation: {
    id: "adaptation",
    title: "Adaptation",
    description: "Continuity and adaptation state reported by the runtime.",
    permission: "board.read",
    source: "Gateway continuity service",
    columns: [
      { key: "field", label: "Field" },
      { key: "value", label: "Value", format: "mono" },
    ],
  },
  health: {
    id: "health",
    title: "Health",
    description: "Observed readiness of the layers this workspace depends on.",
    permission: "board.read",
    source: "Gateway capability status",
    columns: [
      { key: "layer", label: "Layer" },
      { key: "detail", label: "Detail" },
      STATUS_COLUMN,
    ],
  },
  usage: {
    id: "usage",
    title: "Usage",
    description: "Metered usage reported by the billing service.",
    permission: "board.read",
    source: "Gateway billing service",
    columns: [
      { key: "meter", label: "Meter" },
      { key: "used", label: "Used", format: "mono" },
      { key: "count", label: "Recorded events", format: "mono" },
    ],
  },
  billing: {
    id: "billing",
    title: "Billing",
    description: "Plan and subscription as reported by the billing service.",
    permission: "board.billing.read",
    source: "Gateway billing service",
    columns: [
      { key: "field", label: "Field" },
      { key: "value", label: "Value", format: "mono" },
    ],
  },
  settings: {
    id: "settings",
    title: "Settings",
    description: "Shared workspace settings and the configuration version that carries them.",
    permission: "board.admin.read",
    source: "Board configuration",
    columns: [
      { key: "setting", label: "Setting" },
      { key: "value", label: "Value", format: "mono" },
      STATUS_COLUMN,
    ],
  },
  developer: {
    id: "developer",
    title: "Developer",
    description: "Programmatic access and the ingress this deployment is bound to.",
    permission: "board.developer.read",
    source: "Board configuration + Gateway bindings",
    columns: [
      { key: "field", label: "Field" },
      { key: "value", label: "Value", format: "mono" },
      STATUS_COLUMN,
    ],
  },
  "integration-sync": {
    id: "integration-sync",
    title: "Sync activity",
    description:
      "Connector Sync reports extraction and delivery progress for the active workspace. Materialization in Spine is tracked separately.",
    permission: "board.admin.read",
    source: "Gateway workspace bindings · Connector Sync",
    columns: [
      { key: "provider", label: "Provider" },
      { key: "connection", label: "Binding", format: "mono" },
      STATUS_COLUMN,
      { key: "phase", label: "Phase" },
      { key: "coverage", label: "Coverage" },
      { key: "lastSample", label: "Last initial sample", format: "timestamp" },
      { key: "lastFull", label: "Last full sync", format: "timestamp" },
    ],
  },
  "integration-projections": {
    id: "integration-projections",
    title: "Provider authorizations",
    description:
      "Nango and host-reported integration projections for this tenant. Active authorization is not proof that a capability executed or that data reached the Spine.",
    permission: "board.read",
    source: "Gateway tenant_integrations",
    columns: [
      { key: "provider", label: "Provider" },
      { key: "origin", label: "Origin" },
      STATUS_COLUMN,
      { key: "updated", label: "Updated", format: "timestamp" },
    ],
  },
  connections: {
    id: "connections",
    title: "Connections",
    description:
      "Governed references to connections for this workspace, as reported by the connector marketplace. A connection is a discovery hint, not execution authority: authorization, health, binding, policy and approval are re-checked each time a capability is used. The Board holds no credentials.",
    permission: "board.read",
    source: "Connector marketplace contract",
    columns: [
      { key: "connection", label: "Connection" },
      { key: "reference", label: "Reference ID", format: "mono" },
      { key: "provider", label: "Provider" },
      { key: "authorization", label: "Authorization", format: "status" },
      { key: "connected", label: "Connected" },
      { key: "executable", label: "Executable" },
      { key: "ingestible", label: "Ingestible" },
      { key: "persistent", label: "Persistent" },
    ],
  },
  hosts: {
    id: "hosts",
    title: "Hosts",
    description:
      "Host clients you have granted access to this organization's context, as One Auth recorded the consent, and the host setup receipts the Gateway records when a host completes OAuth consent. Authorization (the consent grant) and host-reported tool evidence are shown separately. Listing a host grants nothing; revoke access from Access grants.",
    permission: "board.read",
    source: "One Auth consent ledger (access grants) and Gateway host setup receipts",
    columns: [
      { key: "host", label: "Host" },
      { key: "client", label: "Client" },
      { key: "evidence", label: "Evidence" },
      STATUS_COLUMN,
    ],
  },
  marketplace: {
    id: "marketplace",
    title: "Marketplace",
    description: "Connectors available to install for this tenant.",
    permission: "board.read",
    source: "Connector marketplace contract",
    columns: [
      { key: "connector", label: "Connector" },
      { key: "category", label: "Category" },
      { key: "method", label: "Connection method" },
      STATUS_COLUMN,
    ],
  },
  activation: {
    id: "activation",
    title: "Activation",
    description: "The latest activation run for this workspace, step by step, as the activation service records it.",
    permission: "board.read",
    source: "Activation runs (Gateway)",
    columns: [
      { key: "stage", label: "Stage" },
      { key: "detail", label: "Detail" },
      STATUS_COLUMN,
    ],
  },
};

export const SURFACE_IDS = Object.keys(SURFACE_DEFINITIONS);

function baseSurface(
  definition: SurfaceDefinition,
  state: BoardSurfaceState,
  asOf: string,
  traceId: string,
  extra: Partial<BoardSurface> = {}
): BoardSurface {
  return {
    surface: definition.id,
    title: definition.title,
    description: definition.description,
    state,
    asOf,
    source: definition.source,
    columns: definition.columns,
    rows: [],
    traceId,
    ...extra,
  };
}

function storeFailure(
  definition: SurfaceDefinition,
  error: unknown,
  traceId: string
): BoardSurface {
  const asOf = new Date().toISOString();
  if (error instanceof BoardStoreUnavailableError) {
    return baseSurface(definition, error.reason === "not_configured" ? "not_configured" : "unavailable", asOf, traceId, {
      reason: error.message,
    });
  }
  return baseSurface(definition, "unavailable", asOf, traceId, {
    reason: error instanceof Error ? error.message : "The workspace configuration owner could not be read.",
  });
}

// ---------------------------------------------------------------------------
// Board-owned surfaces
// ---------------------------------------------------------------------------

async function loadRoles(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.roles;
  const asOf = new Date().toISOString();
  const roles = ["owner", "admin", "operator", "member", "guest"] as const;
  const rows: BoardRow[] = roles.map((role) => ({
    id: role,
    cells: {
      role,
      permissions: permissionsForRole(role).join(", "),
    },
    tone: role === ctx.actor.role ? "info" : "neutral",
  }));
  return baseSurface(definition, "ready", asOf, ctx.actor.traceId, {
    rows,
    facts: [
      { label: "Policy version", value: BOARD_POLICY_VERSION },
      { label: "Your role", value: ctx.actor.role, tone: "info" },
    ],
  });
}

async function loadSecurity(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.security;
  const asOf = new Date().toISOString();
  try {
    const events = await listAudit(ctx.actor, ctx.request, 200);
    const denied = events.filter((event) => event.outcome === "denied" || event.outcome === "blocked");
    const failed = events.filter((event) => event.outcome === "failed");
    const rows: BoardRow[] = [
      {
        id: "session-provenance",
        cells: { control: "Session provenance", value: ctx.actor.via, status: "enforced" },
        tone: "success",
      },
      {
        id: "policy-version",
        cells: { control: "Enforced policy", value: BOARD_POLICY_VERSION, status: "enforced" },
        tone: "success",
      },
      {
        id: "tenant-scope",
        cells: { control: "Tenant scope", value: ctx.actor.tenantId, status: "enforced" },
        tone: "success",
      },
      {
        id: "denied-actions",
        cells: {
          control: "Blocked workspace changes (latest 200 configuration events)",
          value: String(denied.length),
          status: denied.length > 0 ? "review" : "none recorded",
        },
        tone: denied.length > 0 ? "warning" : "neutral",
      },
      {
        id: "failed-actions",
        cells: {
          control: "Failed workspace changes (latest 200 configuration events)",
          value: String(failed.length),
          status: failed.length > 0 ? "review" : "none recorded",
        },
        tone: failed.length > 0 ? "warning" : "neutral",
      },
    ];
    return baseSurface(definition, "partial", asOf, ctx.actor.traceId, { rows, reason: "This scoped ledger covers workspace metadata changes. It does not assess security incidents or overall platform health." });
  } catch (error) {
    return storeFailure(definition, error, ctx.actor.traceId);
  }
}

async function loadSettings(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.settings;
  const asOf = new Date().toISOString();
  try {
    const active = await getActiveVersion(ctx.actor, ctx.request);
    const versions = await listVersions(ctx.actor, ctx.request);
    const rows: BoardRow[] = [
      {
        id: "active-version",
        cells: {
          setting: "Active configuration version",
          value: active ? `v${active.version}` : "none",
          status: active ? active.status : "not configured",
        },
        href: active ? `/configuration/versions/${active.id}` : "/configuration",
        tone: active ? "success" : "warning",
      },
      {
        id: "version-count",
        cells: {
          setting: "Recent configuration versions (up to 200)",
          value: String(versions.length),
          status: versions.length > 0 ? "recorded" : "empty",
        },
        href: "/configuration",
        tone: "neutral",
      },
      {
        id: "workspace-scope",
        cells: {
          setting: "Workspace scope",
          value: ctx.actor.workspaceId,
          status: "resolved",
        },
        tone: "neutral",
      },
    ];
    return baseSurface(definition, "ready", asOf, ctx.actor.traceId, { rows });
  } catch (error) {
    return storeFailure(definition, error, ctx.actor.traceId);
  }
}

async function loadAuditSurface(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.audit;
  const asOf = new Date().toISOString();
  try {
    const events = await listAudit(ctx.actor, ctx.request, 200);
    const rows: BoardRow[] = events.map((event) => ({
      id: event.id,
      cells: {
        action: event.action,
        actor: event.actorId,
        target: `${event.targetType}:${event.targetId}`,
        outcome: event.outcome,
        occurredAt: event.occurredAt,
      },
      tone:
        event.outcome === "succeeded"
          ? "success"
          : event.outcome === "denied"
            ? "danger"
            : event.outcome === "failed"
              ? "warning"
              : "neutral",
    }));
    return baseSurface(definition, rows.length > 0 ? "ready" : "empty", asOf, ctx.actor.traceId, {
      rows,
      reason: rows.length === 0 ? "No workspace configuration actions have been recorded for this workspace yet." : undefined,
      facts: [{ label: "Recent configuration events (up to 200)", value: String(rows.length) }],
    });
  } catch (error) {
    return storeFailure(definition, error, ctx.actor.traceId);
  }
}

async function loadDeveloper(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.developer;
  const asOf = new Date().toISOString();
  const gateway = (process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL ?? "").trim();
  const rows: BoardRow[] = [
    {
      id: "gateway",
      cells: {
        field: "Gateway ingress",
        value: gateway || "unbound",
        status: gateway ? "bound" : "not configured",
      },
      tone: gateway ? "success" : "warning",
    },
    {
      id: "store",
      cells: {
        field: "Configuration owner",
        value: "Tenants through Gateway",
        status: "read through configuration history",
      },
      tone: "neutral",
    },
    {
      id: "tenant",
      cells: { field: "Tenant scope", value: ctx.actor.tenantId, status: "resolved" },
      tone: "neutral",
    },
    {
      id: "workspace",
      cells: { field: "Workspace scope", value: ctx.actor.workspaceId, status: "resolved" },
      tone: "neutral",
    },
  ];
  return baseSurface(definition, "ready", asOf, ctx.actor.traceId, { rows });
}

// ---------------------------------------------------------------------------
// Gateway-backed surfaces
// ---------------------------------------------------------------------------

function pickList(body: unknown, keys: string[]): unknown[] | null {
  const record = asRecord(body);
  if (!record) return asArray(body);
  for (const key of keys) {
    const value = asArray(record[key]);
    if (value) return value;
  }
  return null;
}

interface GatewayListOptions {
  path: string;
  listKeys: string[];
  mapRow: (entry: Record<string, unknown>, index: number) => BoardRow | null;
  facts?: (body: unknown) => { label: string; value: string; tone?: BoardRow["tone"] }[];
}

async function loadGatewayList(
  ctx: SurfaceContext,
  definition: SurfaceDefinition,
  options: GatewayListOptions
): Promise<BoardSurface> {
  const outcome = await callGateway<unknown>(ctx.request, ctx.actor, options.path);
  if (!outcome.ok) {
    return baseSurface(definition, outcome.state, outcome.asOf, ctx.actor.traceId, {
      reason: outcome.reason,
    });
  }

  const list = pickList(outcome.data, options.listKeys);
  if (!list) {
    return baseSurface(definition, "unavailable", outcome.asOf, ctx.actor.traceId, {
      reason: `The upstream response for ${options.path} did not contain a list this surface can render.`,
    });
  }

  const rows = list
    .map((entry, index) => {
      const record = asRecord(entry);
      return record ? options.mapRow(record, index) : null;
    })
    .filter((row): row is BoardRow => row !== null);

  return baseSurface(definition, rows.length > 0 ? "ready" : "empty", outcome.asOf, ctx.actor.traceId, {
    rows,
    reason: rows.length === 0 ? "The upstream returned no entries for this tenant." : undefined,
    facts: options.facts ? options.facts(outcome.data) : undefined,
  });
}

async function loadOrganization(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.organization;
  const outcome = await callGateway<unknown>(
    ctx.request,
    ctx.actor,
    "/api/v1/workspace/discovery"
  );
  if (!outcome.ok) {
    return baseSurface(definition, outcome.state, outcome.asOf, ctx.actor.traceId, {
      reason: outcome.reason,
    });
  }
  const envelope = asRecord(outcome.data) ?? {};
  const data = asRecord(envelope.data) ?? envelope;
  const rows: BoardRow[] = [
    { id: "tenant", cells: { field: "Tenant", value: text(envelope.tenantId ?? ctx.actor.tenantId) } },
    { id: "workspace", cells: { field: "Workspace", value: text(envelope.workspaceId ?? ctx.actor.workspaceId) } },
    { id: "role", cells: { field: "Your role", value: ctx.actor.role } },
    { id: "state", cells: { field: "Discovery state", value: text(envelope.state, "unknown") } },
  ];
  const connectors = asRecord(data.connectors);
  if (connectors) {
    rows.push({
      id: "connectors",
      cells: {
        field: "Connections",
        value: `${text(connectors.connected, "0")} connected of ${text(connectors.available, "0")} available`,
      },
    });
  }
  return baseSurface(definition, "ready", outcome.asOf, ctx.actor.traceId, { rows });
}

async function loadWorkspaces(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.workspaces;
  const asOf = new Date().toISOString();
  let active: Awaited<ReturnType<typeof getActiveVersion>> = null;
  let storeState: BoardSurfaceState = "ready";
  let storeReason: string | undefined;
  try {
    active = await getActiveVersion(ctx.actor, ctx.request);
  } catch (error) {
    storeState = "unavailable";
    storeReason =
      error instanceof BoardStoreUnavailableError
        ? error.message
        : "The workspace configuration owner could not be read.";
  }

  const rows: BoardRow[] = [
    {
      id: ctx.actor.workspaceId,
      cells: {
        workspace: ctx.actor.workspaceId,
        configuration: active ? `v${active.version} (${active.status})` : "none",
        status: active ? active.status : "not configured",
      },
      href: active ? `/configuration/versions/${active.id}` : "/configuration",
      tone: active ? "success" : "warning",
    },
  ];

  return baseSurface(definition, storeState === "ready" ? "ready" : storeState, asOf, ctx.actor.traceId, {
    rows,
    reason: storeReason,
  });
}

type ContextTrustLoad =
  | { ok: true; trust: ContextTrust; asOf: string }
  | { ok: false; surface: BoardSurface };

/**
 * Both context surfaces read the same projection snapshot report and run it
 * through one evaluator, so the headline and the drilldown cannot disagree and
 * neither can upgrade what the owner did not evidence.
 */
async function loadContextTrust(
  ctx: SurfaceContext,
  definition: SurfaceDefinition
): Promise<ContextTrustLoad> {
  const outcome = await callGateway<unknown>(
    ctx.request,
    ctx.actor,
    "/api/v1/workspace/discovery"
  );
  if (!outcome.ok) {
    return {
      ok: false,
      surface: baseSurface(definition, outcome.state, outcome.asOf, ctx.actor.traceId, {
        reason: outcome.reason,
      }),
    };
  }
  const evidence = readContextEvidence(outcome.data, ctx.actor);
  if (!evidence) {
    return {
      ok: false,
      surface: baseSurface(definition, "unavailable", outcome.asOf, ctx.actor.traceId, {
        reason: "The context owner did not return a valid projection snapshot for this workspace.",
      }),
    };
  }
  return {
    ok: true,
    trust: evidence.trust,
    asOf: outcome.asOf,
  };
}

function trustTone(state: BoardSurfaceState): BoardRow["tone"] {
  if (state === "ready") return "success";
  if (state === "partial") return "warning";
  return "neutral";
}

const SNAPSHOT_FACT = {
  label: "Snapshot",
  value: "Rebuildable cache of canonical state — never truth",
} as const;

async function loadContextSurface(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.context;
  const loaded = await loadContextTrust(ctx, definition);
  if (!loaded.ok) return loaded.surface;
  const { trust } = loaded;
  const rows: BoardRow[] = [
    { id: "coverage", cells: { field: "Coverage", value: trust.coverage } },
    { id: "quality", cells: { field: "Quality", value: trust.quality } },
    {
      id: "freshness-at",
      cells: { field: "Freshness at", value: trust.snapshot.freshnessAt ?? "not reported" },
    },
    {
      id: "expires-at",
      cells: {
        field: "Expires at",
        value: trust.snapshot.expiresAt
          ? `${trust.snapshot.expiresAt}${trust.snapshot.expired ? " (expired)" : ""}`
          : "not reported",
      },
    },
    {
      id: "context-hash",
      cells: { field: "Context hash", value: trust.snapshot.contextHash ?? "not reported" },
    },
  ];
  return baseSurface(definition, trust.state, loaded.asOf, ctx.actor.traceId, {
    rows,
    reason: trust.state === "ready" ? undefined : trust.reasons.join(" ") || undefined,
    facts: [SNAPSHOT_FACT],
    projection: buildProjectionMeta(definition.id, ctx.actor, trust),
  });
}

async function loadContextQuality(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS["context/quality"];
  const loaded = await loadContextTrust(ctx, definition);
  if (!loaded.ok) return loaded.surface;
  const { trust } = loaded;
  const rows: BoardRow[] = [
    {
      id: "verdict",
      cells: { field: "Verdict", value: trust.verdict },
      tone: trustTone(trust.state),
    },
    { id: "coverage", cells: { field: "Coverage", value: trust.coverage } },
    { id: "quality", cells: { field: "Quality", value: trust.quality } },
    { id: "confidence", cells: { field: "Confidence", value: trust.confidenceLabel } },
    {
      id: "usable",
      cells: { field: "Usable for decisions", value: trust.usableForDecisions ? "yes" : "no" },
      tone: trust.usableForDecisions ? "success" : "warning",
    },
    ...trust.domains.map(
      (domain): BoardRow => ({
        id: `domain-${domain.domain}`,
        cells: {
          field: `Domain: ${domain.domain}`,
          value: `${domain.coverage} · ${domain.quality}${domain.message ? ` — ${domain.message}` : ""}`,
        },
        tone: domain.coverage === "met" && domain.quality === "current" ? "success" : "warning",
      })
    ),
  ];
  return baseSurface(definition, trust.state, loaded.asOf, ctx.actor.traceId, {
    rows,
    reason: trust.state === "ready" ? undefined : trust.reasons.join(" ") || undefined,
    facts: [SNAPSHOT_FACT],
    projection: buildProjectionMeta(definition.id, ctx.actor, trust),
  });
}

async function loadCapabilities(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.capabilities;
  const outcome = await callGateway<unknown>(
    ctx.request,
    ctx.actor,
    "/api/v1/capabilities/status"
  );
  if (!outcome.ok) {
    return baseSurface(definition, outcome.state, outcome.asOf, ctx.actor.traceId, {
      reason: outcome.reason,
    });
  }
  const record = asRecord(outcome.data);
  const layers = record ? asRecord(record.layers) : null;
  if (!layers) {
    return baseSurface(definition, "unavailable", outcome.asOf, ctx.actor.traceId, {
      reason: "The capability status response did not include layer probes.",
    });
  }
  const rows: BoardRow[] = Object.entries(layers).map(([layer, value]) => {
    const probe = asRecord(value) ?? {};
    const healthy = probe.healthy === true;
    const configured = probe.configured === true;
    return {
      id: layer,
      cells: {
        layer,
        configured: configured ? "yes" : "no",
        latency: typeof probe.latencyMs === "number" ? `${probe.latencyMs} ms` : "—",
        status: healthy ? "healthy" : configured ? "degraded" : "not configured",
      },
      tone: healthy ? "success" : configured ? "warning" : "neutral",
    };
  });
  const healthyCount = rows.filter((row) => row.cells.status === "healthy").length;
  return baseSurface(
    definition,
    healthyCount === rows.length ? "ready" : healthyCount > 0 ? "partial" : "unavailable",
    outcome.asOf,
    ctx.actor.traceId,
    {
      rows,
      facts: [{ label: "Healthy layers", value: `${healthyCount} of ${rows.length}` }],
      reason:
        healthyCount === rows.length
          ? undefined
          : "At least one runtime layer did not complete a round trip.",
    }
  );
}

async function loadHealth(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.health;
  const outcome = await callGateway<unknown>(
    ctx.request,
    ctx.actor,
    "/api/v1/capabilities/status"
  );
  if (!outcome.ok) {
    return baseSurface(definition, outcome.state, outcome.asOf, ctx.actor.traceId, {
      reason: outcome.reason,
    });
  }
  const record = asRecord(outcome.data);
  const layers = record ? asRecord(record.layers) : null;
  if (!layers) {
    return baseSurface(definition, "unavailable", outcome.asOf, ctx.actor.traceId, {
      reason: "The capability status response did not include layer probes.",
    });
  }
  const rows: BoardRow[] = Object.entries(layers).map(([layer, value]) => {
    const probe = asRecord(value) ?? {};
    const healthy = probe.healthy === true;
    const configured = probe.configured === true;
    return {
      id: layer,
      cells: {
        layer,
        detail: text(probe.reason, healthy ? "round trip succeeded" : "no detail reported"),
        status: healthy ? "healthy" : configured ? "degraded" : "not configured",
      },
      tone: healthy ? "success" : configured ? "warning" : "neutral",
    };
  });
  const healthyCount = rows.filter((row) => row.cells.status === "healthy").length;
  return baseSurface(
    definition,
    healthyCount === rows.length ? "ready" : healthyCount > 0 ? "partial" : "unavailable",
    outcome.asOf,
    ctx.actor.traceId,
    {
      rows,
      facts: [{ label: "Healthy layers", value: `${healthyCount} of ${rows.length}` }],
      reason:
        healthyCount === rows.length
          ? undefined
          : "Readiness is partial: at least one layer failed its probe.",
    }
  );
}

const ACTIVATION_RUN_ID = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * Activation readiness is the latest activation run's step record, read from its owner
 * (`services/gateway/src/activation-run.ts`). There is no separate readiness store: the
 * steps, their status and their failure are the evidence (ADR-2026-11-12-04).
 */
async function loadActivation(ctx: SurfaceContext): Promise<BoardSurface> {
  const definition = SURFACE_DEFINITIONS.activation;
  const listed = await callGateway<unknown>(ctx.request, ctx.actor, CONTRACT_PATHS.activationRuns);
  if (!listed.ok) {
    return baseSurface(definition, listed.state, listed.asOf, ctx.actor.traceId, { reason: listed.reason });
  }
  const runs = asArray(asRecord(listed.data)?.runs);
  if (!runs) {
    return baseSurface(definition, "unavailable", listed.asOf, ctx.actor.traceId, {
      reason: "The activation service did not return a run list.",
    });
  }
  if (runs.length === 0) {
    return baseSurface(definition, "empty", listed.asOf, ctx.actor.traceId, {
      reason: "No activation run has started for this workspace.",
    });
  }
  const runId = text(asRecord(runs[0])?.runId);
  if (!ACTIVATION_RUN_ID.test(runId)) {
    return baseSurface(definition, "unavailable", listed.asOf, ctx.actor.traceId, {
      reason: "The latest activation run has no valid identifier.",
    });
  }
  const detail = await callGateway<unknown>(ctx.request, ctx.actor, CONTRACT_PATHS.activationRun(runId));
  if (!detail.ok) {
    return baseSurface(definition, detail.state, detail.asOf, ctx.actor.traceId, { reason: detail.reason });
  }
  const run = asRecord(asRecord(detail.data)?.run);
  const steps = run ? asArray(run.steps) : null;
  if (!run || !steps || text(run.runId) !== runId) {
    return baseSurface(definition, "unavailable", detail.asOf, ctx.actor.traceId, {
      reason: "The activation run detail did not match the requested run.",
    });
  }
  const rows: BoardRow[] = steps.flatMap((entry, index) => {
    const step = asRecord(entry);
    if (!step) return [];
    const status = text(step.status, "unknown");
    const failure = asRecord(step.failure);
    return [
      {
        id: text(step.stepId, `step-${index}`),
        cells: {
          stage: text(step.label, text(step.stepId, `Step ${index + 1}`)),
          detail: text(failure?.message, text(step.detail, "—")),
          status,
        },
        tone:
          status === "succeeded"
            ? "success"
            : status === "failed" || status === "blocked" || status === "rolled_back"
              ? "danger"
              : status === "skipped"
                ? "neutral"
                : "warning",
      },
    ];
  });
  const succeeded = rows.filter((row) => row.cells.status === "succeeded").length;
  const runStatus = text(run.status, "unknown");
  const ready = runStatus === "ready" && rows.length > 0 && succeeded === rows.length;
  return baseSurface(definition, ready ? "ready" : rows.length > 0 ? "partial" : "empty", detail.asOf, ctx.actor.traceId, {
    rows,
    facts: [
      { label: "Run status", value: runStatus },
      { label: "Steps succeeded", value: `${succeeded} of ${rows.length}` },
      { label: "Current step", value: text(run.currentStep, "—") },
      { label: "Updated", value: text(run.updatedAt, "—") },
    ],
    reason: ready
      ? undefined
      : "Activation is not complete; each step is shown as its owner reports it. A partial step is never shown as success.",
  });
}

// ---------------------------------------------------------------------------
// Dispatch
// ---------------------------------------------------------------------------

interface HostSetupReceipt {
  host: string;
  kind: string;
  attestation?: string;
  reportedAt?: string;
  summary: Record<string, number>;
  models: number;
}

/**
 * Read the Gateway host setup receipts (GET /api/v1/integrations/host-estate).
 *
 * Only hosts that actually self-reported are returned; "not_reported" adapters
 * carry no receipt and must never render as evidence. A response without a
 * hosts list is unreadable, not empty.
 */
function parseHostSetupReceipts(value: unknown): HostSetupReceipt[] | null {
  const record = asRecord(value);
  const hosts = record ? asArray(record.hosts) : null;
  if (!hosts) return null;
  const receipts: HostSetupReceipt[] = [];
  for (const item of hosts) {
    const entry = asRecord(item);
    const host = text(entry?.id, "");
    if (!entry || !host || entry.state !== "reported") continue;
    const summaryRaw = asRecord(entry.summary) ?? {};
    const summary: Record<string, number> = {};
    for (const [name, count] of Object.entries(summaryRaw)) {
      if (typeof count === "number" && Number.isFinite(count)) summary[name] = count;
    }
    receipts.push({
      host,
      kind: text(entry.kind, "unknown"),
      attestation: typeof entry.attestation === "string" ? entry.attestation : undefined,
      reportedAt: typeof entry.reported_at === "string" ? entry.reported_at : undefined,
      summary,
      models: Array.isArray(entry.models) ? entry.models.length : 0,
    });
  }
  return receipts;
}

export async function loadSurface(ctx: SurfaceContext, id: string): Promise<BoardSurface | null> {
  const definition = SURFACE_DEFINITIONS[id];
  if (!definition) return null;

  switch (id) {
    case "roles":
      return loadRoles(ctx);
    case "security":
      return loadSecurity(ctx);
    case "settings":
      return loadSettings(ctx);
    case "audit":
      return loadAuditSurface(ctx);
    case "developer":
      return loadDeveloper(ctx);
    case "organization":
      return loadOrganization(ctx);
    case "workspaces":
      return loadWorkspaces(ctx);
    case "context":
      return loadContextSurface(ctx);
    case "context/quality":
      return loadContextQuality(ctx);
    case "capabilities":
      return loadCapabilities(ctx);
    case "health":
      return loadHealth(ctx);
    case "activation":
      return loadActivation(ctx);
    case "members":
      return baseSurface(definition, "unavailable", new Date().toISOString(), ctx.actor.traceId, {
        reason:
          "No membership directory read contract is bound for this deployment. The Board will not infer a member list from session data.",
      });
    case "context/sources":
    case "context/mappings":
      return baseSurface(definition, "unavailable", new Date().toISOString(), ctx.actor.traceId, {
        reason:
          "No context service read contract is bound for this deployment, so sources and mappings cannot be evidenced.",
      });
    case "extensions":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/connectors/catalog",
        listKeys: ["connectors", "catalog", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, text(entry.provider, `extension-${index}`)),
          cells: {
            extension: text(entry.name, text(entry.id, `Extension ${index + 1}`)),
            category: text(entry.category, "uncategorised"),
            status: entry.enabled === false ? "disabled" : "available",
          },
          tone: entry.enabled === false ? "neutral" : "success",
        }),
      });
    case "knowledge":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/knowledge/documents",
        listKeys: ["records", "items", "knowledge", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, `knowledge-${index}`),
          cells: {
            record: text(entry.title, text(entry.name, text(entry.id, `Record ${index + 1}`))),
            kind: text(entry.kind, text(entry.type, text(entry.entity_type, "unknown"))),
            status: text(entry.status, "reported"),
          },
          tone: "neutral",
        }),
        facts: (body) => {
          const record = asRecord(body);
          if (record?.fixture !== true) return [];
          return [
            {
              label: "Sample",
              value: "Labeled fixture. This is not a published knowledge document.",
              tone: "warning",
            },
          ];
        },
      });
    case "memory":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/cognitive/memories",
        listKeys: ["memories", "items", "data"],
        mapRow: (entry, index) => {
          const status = text(entry.status, "unverified").toLowerCase();
          const promoted = status === "promoted" || status === "published";
          return {
            id: text(entry.id, `memory-${index}`),
            cells: {
              memory: text(
                entry.summary,
                text(entry.title, text(entry.content, text(entry.id, `Memory ${index + 1}`)))
              ),
              scope: text(entry.scope, text(entry.access_scope, "unknown")),
              status,
            },
            tone: promoted ? "success" : "neutral",
          };
        },
        facts: (body) => {
          const record = asRecord(body);
          if (record?.fixture !== true) return [];
          return [
            {
              label: "Sample",
              value: "Labeled fixture. This is not a published organizational memory.",
              tone: "warning",
            },
          ];
        },
      });
    case "automations":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/pipeline",
        listKeys: ["workflows", "automations", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, `automation-${index}`),
          cells: {
            automation: text(entry.name, text(entry.id, `Automation ${index + 1}`)),
            trigger: text(entry.trigger, text(entry.schedule, "not reported")),
            status: text(entry.status, "reported"),
          },
          tone: "neutral",
        }),
      });
    case "pipelines":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/pipeline",
        listKeys: ["pipelines", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, `pipeline-${index}`),
          cells: {
            pipeline: text(entry.name, text(entry.id, `Pipeline ${index + 1}`)),
            schedule: text(entry.schedule, "not reported"),
            status: text(entry.status, "reported"),
          },
          tone: "neutral",
        }),
      });
    case "runs":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/pipeline",
        listKeys: ["runs", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, `run-${index}`),
          cells: {
            run: text(entry.id, `run-${index}`),
            started: text(entry.startedAt, text(entry.createdAt, "not reported")),
            status: text(entry.status, "reported"),
          },
          tone: "neutral",
        }),
      });
    case "governance":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/cognitive/govern",
        listKeys: ["decisions", "proposals", "pending", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, `decision-${index}`),
          cells: {
            decision: text(entry.title, text(entry.summary, text(entry.id, `Decision ${index + 1}`))),
            requested: text(entry.requestedAt, text(entry.createdAt, "not reported")),
            status: text(entry.status, "reported"),
          },
          tone: "warning",
        }),
      });
    case "usage":
      return loadGatewayList(ctx, definition, {
        path: `/api/v1/billing/usage/${encodeURIComponent(ctx.actor.tenantId)}`,
        listKeys: ["usage"],
        mapRow: (entry, index) => ({
          id: text(entry.metric_key, `meter-${index}`),
          cells: {
            meter: text(entry.metric_key, `Meter ${index + 1}`),
            used: text(entry.total, "not reported"),
            count: text(entry.count, "not reported"),
          },
          tone: "neutral",
        }),
        facts: (body) => {
          const record = asRecord(body);
          if (record?.fixture !== true) return [];
          return [
            {
              label: "Sample",
              value: "Labeled fixture. This meter is not a live charge.",
              tone: "warning",
            },
          ];
        },
      });
    case "billing":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/billing/subscriptions",
        listKeys: ["subscriptions", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, `subscription-${index}`),
          cells: {
            field: text(entry.plan, text(entry.name, "Plan")),
            value: text(entry.status, "not reported"),
          },
          tone: "neutral",
        }),
      });
    case "adaptation":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/continuity",
        listKeys: ["continuity", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, `continuity-${index}`),
          cells: {
            field: text(entry.field, text(entry.name, `Entry ${index + 1}`)),
            value: text(entry.value, text(entry.status, "not reported")),
          },
          tone: "neutral",
        }),
      });
    case "integration-sync": {
      const statuses: Record<string, { label: string; tone: BoardRow["tone"] }> = {
        healthy: { label: "Healthy", tone: "success" },
        syncing: { label: "Syncing", tone: "info" },
        error: { label: "Sync failed", tone: "danger" },
        needs_reauth: { label: "Reauthorization required", tone: "warning" },
        authorization_required: { label: "Authorization required", tone: "warning" },
        awaiting_host_data: { label: "Awaiting host data", tone: "neutral" },
        adapter_required: { label: "Binding requires a supported adapter", tone: "warning" },
        not_configured: { label: "No sync recorded", tone: "neutral" },
        status_unverified: { label: "Sync scope unverified", tone: "warning" },
        unavailable: { label: "Status unavailable", tone: "danger" },
      };
      const surface = await loadGatewayList(ctx, definition, {
        path: CONTRACT_PATHS.syncStatus,
        listKeys: ["providers"],
        mapRow: (entry) => {
          const id = text(entry.connectionId);
          if (!id) return null;
          const state = text(entry.state);
          const status = Object.hasOwn(statuses, state) ? statuses[state] : undefined;
          return {
            id,
            cells: {
              provider: text(entry.provider, "Unknown"),
              connection: id,
              status: status?.label ?? "Unknown",
              phase: text(entry.phase),
              coverage: entry.coverage === "bounded" ? "Bounded" : "",
              lastSample: text(entry.lastCreamyAt),
              lastFull: text(entry.lastFullSyncAt),
            },
            tone: status?.tone ?? "neutral",
          };
        },
      });
      if (surface.state === "empty") {
        return { ...surface, reason: "The connection owner reported no sync bindings for this workspace." };
      }
      if (surface.rows.some((row) => row.tone === "warning" || row.tone === "danger")) {
        return { ...surface, state: "partial", reason: "Some bindings need attention. See each binding's status below." };
      }
      return surface;
    }
    case "integration-projections":
      return loadGatewayList(ctx, definition, {
        path: "/api/v1/integrations",
        listKeys: ["integrations"],
        mapRow: (entry, index) => {
          const metadata = asRecord(entry.metadata);
          return {
            id: text(entry.id, `integration-${index}`),
            cells: {
              provider: text(entry.provider, "unknown"),
              origin: text(metadata?.origin, "not reported"),
              status: text(entry.status, "unknown"),
              updated: text(entry.updated_at),
            },
            tone: "neutral",
          };
        },
      });
    case "connections":
      return loadGatewayList(ctx, definition, {
        path: CONTRACT_PATHS.connections,
        listKeys: ["data"],
        mapRow: (entry) => {
          const id = entry.connectionId;
          if (typeof id !== "string" || !/^[a-z0-9_-]{1,256}$/i.test(id) ||
              entry.tenantId !== ctx.actor.tenantId || entry.workspaceId !== ctx.actor.workspaceId) {
            return null;
          }
          const status = text(entry.authorizationStatus, "unknown");
          const facts = asRecord(entry.facts);
          const fact = (name: string) => text(asRecord(facts?.[name])?.state, "unknown");
          return {
            id,
            cells: {
              connection: text(entry.displayName, id),
              reference: id,
              provider: text(entry.provider, "unknown"),
              authorization: status,
              connected: fact("connected"),
              executable: fact("executable"),
              ingestible: fact("ingestible"),
              persistent: fact("persistent"),
            },
            href: `/integrate/connections/${encodeURIComponent(id)}`,
            tone: status === "active" ? "success"
              : status === "revoked" || status === "expired" ? "danger"
              : status === "pending" || status === "degraded" ? "warning"
              : "neutral",
          };
        },
      });
    case "hosts": {
      // Host clients are the OAuth consents Tenants records (ADR-2026-11-12-04). The evidence must be
      // for this tenant, workspace and person, or the surface reports it as unavailable. Host setup
      // receipts (written when a host completes OAuth consent) are read from the Gateway and shown as
      // separate evidence, so the panel can confirm consent without confusing it with a consent grant.
      const outcome = await callGateway<unknown>(ctx.request, ctx.actor, CONTRACT_PATHS.hosts);
      if (!outcome.ok) {
        return baseSurface(definition, outcome.state, outcome.asOf, ctx.actor.traceId, { reason: outcome.reason });
      }
      const evidence = parseAccessGrants(outcome.data, {
        tenantId: ctx.actor.tenantId,
        workspaceId: ctx.actor.workspaceId,
        principalId: ctx.actor.userId,
      });
      if (!evidence) {
        return baseSurface(definition, "unavailable", outcome.asOf, ctx.actor.traceId, {
          reason: "The host access evidence did not match this tenant, workspace and person.",
        });
      }
      const grants: BoardRow[] = evidence.records.map((grant) => {
        const status = grant.effective
          ? "active"
          : grant.decision !== "granted"
            ? grant.decision
            : grant.expiresAt && Date.parse(grant.expiresAt) <= Date.now()
              ? "expired"
              : "superseded";
        return {
          id: `grant:${grant.id}`,
          cells: { host: grant.host ?? grant.clientId, client: grant.clientId, evidence: "Consent grant", status },
          tone: status === "active" ? "success" : status === "revoked" || status === "denied" ? "danger" : "warning",
        };
      });
      const activeGrants = grants.filter((row) => row.cells.status === "active").length;

      const setup = await callGateway<unknown>(ctx.request, ctx.actor, CONTRACT_PATHS.hostEstate);
      const receipts = setup.ok ? parseHostSetupReceipts(setup.data) : null;
      const setups: BoardRow[] = (receipts ?? []).map((receipt) => ({
        id: `setup:${receipt.host}`,
        cells: {
          host: receipt.host,
          client: receipt.kind === "unknown" ? "Host client" : receipt.kind,
          evidence: receipt.attestation === "oauth_exchange" ? "OAuth setup receipt" : "Host estate receipt",
          status: receipt.attestation === "oauth_exchange" ? "authorized" : "reported",
        },
        tone: receipt.attestation === "oauth_exchange" ? "success" : "info",
      }));

      const facts: { label: string; value: string; tone?: BoardRow["tone"] }[] = [
        { label: "Authorization", value: `${activeGrants} active consent grant${activeGrants === 1 ? "" : "s"}` },
        {
          label: "Host setup",
          value:
            !setup.ok || receipts === null
              ? "Host setup receipts could not be read."
              : receipts.length > 0
                ? `${receipts.length} host${receipts.length === 1 ? "" : "s"} recorded setup`
                : "No OAuth setup receipt is recorded yet.",
          tone: !setup.ok || receipts === null ? "warning" : receipts.length > 0 ? "success" : "neutral",
        },
      ];
      for (const receipt of receipts ?? []) {
        const counts = Object.entries(receipt.summary)
          .filter(([name]) => name !== "connected_via")
          .map(([name, count]) => `${count} ${name.replace(/_/g, " ")}`);
        const when = receipt.reportedAt ? `, reported ${receipt.reportedAt}` : "";
        if (counts.length > 0) {
          facts.push({ label: `Tools · ${receipt.host}`, value: `${counts.join(" · ")} (host-reported${when})` });
        } else if (when) {
          facts.push({ label: `Tools · ${receipt.host}`, value: `No tool counts in the receipt (${when.slice(2)})` });
        }
        if (receipt.models > 0) {
          facts.push({ label: `Observed models · ${receipt.host}`, value: String(receipt.models) });
        }
      }

      const rows = [...grants, ...setups];
      return baseSurface(definition, rows.length > 0 ? "ready" : "empty", outcome.asOf, ctx.actor.traceId, {
        rows,
        facts,
        reason: rows.length === 0
          ? receipts !== null
            ? "No host has been granted access by you in this organization, and no host setup receipt is recorded for this workspace."
            : "No host has been granted access by you in this organization."
          : evidence.truncated
            ? "Only the most recent grants are shown."
            : undefined,
      });
    }
    case "marketplace":
      return loadGatewayList(ctx, definition, {
        path: `${CONTRACT_PATHS.marketplace}?view=marketplace`,
        listKeys: ["connectors", "catalog", "items", "data"],
        mapRow: (entry, index) => ({
          id: text(entry.id, text(entry.provider, `connector-${index}`)),
          cells: {
            connector: text(entry.name, text(entry.id, `Connector ${index + 1}`)),
            category: text(entry.category, "uncategorised"),
            method: text(entry.connectionMethod, "not reported"),
            status: text(entry.status, entry.enabled === false ? "disabled" : "unverified"),
            authorizationReady: entry.authorizationReady === true ? "true" : "false",
            connectionScope: entry.connectionScope === "personal" || entry.connectionScope === "workspace" ? entry.connectionScope : "unverified",
            entities: Array.isArray(entry.supportedEntities) ? entry.supportedEntities.filter((value): value is string => typeof value === "string").join(", ") : "",
            authType: text(entry.authType),
            description: text(entry.description),
            departments: Array.isArray(entry.departments) ? entry.departments.filter((value): value is string => typeof value === "string").join(", ") : "",
          },
          tone: "neutral",
        }),
      });
    default:
      return null;
  }
}
