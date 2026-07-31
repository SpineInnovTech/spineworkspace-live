import type { Env } from "./index";

export type PlatformResponse<T> = {
  contractVersion: string;
  traceId: string;
  tenantId: string;
  workspaceId: string;
  generatedAt: string;
  freshness: string;
  state: "ready" | "partial" | "degraded" | "pending";
  data: T;
  errors?: Record<string, string>;
  provenance?: Record<string, unknown>;
};

export type NavigationItem = {
  id: string;
  label: string;
  icon?: string;
  route: string;
  projectionId?: string;
  visibility: "visible" | "hidden" | "disabled";
  access: "read" | "operate" | "admin";
  badge?: { value: number; severity?: "info" | "warning" | "critical" };
  reasonDisabled?: string;
};

export type NavigationSection = {
  id: string;
  label: string;
  items: NavigationItem[];
};

export type WorkspaceDiscoveryResponse = {
  navigation: NavigationSection[];
  projections: { id: string; route: string; state: string }[];
  connectors: { available: number; connected: number; degraded: number; syncRunning: number };
  capabilities: { id: string; title: string; access: string }[];
  approvals: { pending: number; urgent: number };
  continuity: { freshness: string; lastHydratedAt?: string; contextAvailable: boolean };
  health: {
    gateway: "healthy" | "degraded" | "unavailable";
    spine: "healthy" | "degraded" | "unavailable";
    integrations: "healthy" | "degraded" | "unavailable";
  };
};

const DEFAULT_NAV: NavigationSection[] = [
  {
    id: "work",
    label: "Work",
    items: [
      { id: "home", label: "Home", route: "/", visibility: "visible", access: "read" },
      { id: "inbox", label: "Inbox", route: "/inbox", visibility: "visible", access: "read" },
      { id: "tasks", label: "Tasks", route: "/tasks", visibility: "visible", access: "operate" },
      { id: "approvals", label: "Approvals", route: "/approvals", visibility: "visible", access: "operate" },
      { id: "notifications", label: "Notifications", route: "/notifications", visibility: "visible", access: "read" },
    ],
  },
  {
    id: "communications",
    label: "Communications",
    items: [
      { id: "email", label: "Email", route: "/email", visibility: "visible", access: "operate" },
      { id: "calendar", label: "Calendar", route: "/calendar", visibility: "visible", access: "operate" },
      { id: "meetings", label: "Meetings", route: "/meetings", visibility: "visible", access: "read" },
      { id: "chat", label: "Chat", route: "/chat", visibility: "visible", access: "operate" },
      { id: "calls", label: "Calls", route: "/calls", visibility: "visible", access: "read" },
    ],
  },
  {
    id: "knowledge",
    label: "Knowledge",
    items: [
      { id: "documents-shared", label: "Documents Shared", route: "/documents", visibility: "visible", access: "read" },
      { id: "notes", label: "Notes", route: "/notes", visibility: "visible", access: "operate" },
      { id: "knowledge-base", label: "Knowledge Base", route: "/knowledge", visibility: "visible", access: "read" },
      { id: "brainstorming", label: "Brainstorming Sessions", route: "/brainstorming", visibility: "visible", access: "operate" },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "integration-manager", label: "Integration Manager", route: "/integrations", visibility: "visible", access: "admin" },
      { id: "capabilities", label: "Capability Manager", route: "/capabilities", visibility: "visible", access: "admin" },
      { id: "governance", label: "Governance", route: "/governance", visibility: "visible", access: "admin" },
      { id: "observability", label: "Observability", route: "/observability", visibility: "visible", access: "read" },
    ],
  },
];

function traceId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function workspaceIdFromTenant(tenantId: string): string {
  return `wsp_${tenantId}`;
}

function healthyStatus(available: boolean): "healthy" | "degraded" | "unavailable" {
  return available ? "healthy" : "unavailable";
}

export async function handleWorkspaceDiscovery(request: Request, env: Env): Promise<Response> {
  const tenantId = request.headers.get("x-tenant-id") || "iw-customer-zero";
  const userId = request.headers.get("x-user-id") || "";
  const id = traceId();

  const bff = (env as any).BFF as Fetcher | undefined;
  let approvalsPending = 0;
  let approvalsUrgent = 0;
  let lastHydratedAt: string | undefined;
  let bffAvailable = false;

  if (bff) {
    try {
      const approvalRes = await bff.fetch(
        new Request(`http://bff/api/v1/workbench/approvals/summary`, {
          headers: { "x-tenant-id": tenantId, "x-user-id": userId },
        })
      );
      bffAvailable = approvalRes.ok;
      if (approvalRes.ok) {
        const approvalData = (await approvalRes.json()) as { pending?: number; urgent?: number };
        approvalsPending = Number(approvalData?.pending ?? 0);
        approvalsUrgent = Number(approvalData?.urgent ?? 0);
      }
    } catch {
      bffAvailable = false;
    }
  }

  try {
    const summary = await env.KNOWLEDGE?.fetch(
      new Request(`http://knowledge/v1/status`, {
        headers: { "x-tenant-id": tenantId },
      })
    );
    if (summary && summary.ok) {
      const data = (await summary.json()) as { lastHydratedAt?: string } | null;
      lastHydratedAt = data?.lastHydratedAt;
    }
  } catch {
    // best-effort continuity metadata
  }

  const payload: WorkspaceDiscoveryResponse = {
    navigation: DEFAULT_NAV,
    projections: [
      { id: "inbox", route: "/inbox", state: "ready" },
      { id: "tasks", route: "/tasks", state: "ready" },
      { id: "approvals", route: "/approvals", state: approvalsPending > 0 ? "ready" : "pending" },
      { id: "communications", route: "/communications", state: "partial" },
      { id: "knowledge", route: "/knowledge", state: "partial" },
    ],
    connectors: { available: 0, connected: 0, degraded: 0, syncRunning: 0 },
    capabilities: [],
    approvals: { pending: approvalsPending, urgent: approvalsUrgent },
    continuity: {
      freshness: lastHydratedAt ? "fresh" : "stale",
      lastHydratedAt,
      contextAvailable: Boolean(lastHydratedAt),
    },
    health: {
      gateway: healthyStatus(true),
      spine: healthyStatus(Boolean(env.SPINE)),
      integrations: healthyStatus(Boolean(env.CONNECTOR)),
    },
  };

  const body: PlatformResponse<WorkspaceDiscoveryResponse> = {
    contractVersion: "workspace-discovery.v1",
    traceId: id,
    tenantId,
    workspaceId: workspaceIdFromTenant(tenantId),
    generatedAt: new Date().toISOString(),
    freshness: payload.continuity.freshness,
    state: payload.continuity.contextAvailable ? "ready" : "partial",
    data: payload,
  };

  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "authorization, content-type, x-tenant-id, x-user-id, x-correlation-id",
      "cache-control": "no-store",
    },
  });
}
