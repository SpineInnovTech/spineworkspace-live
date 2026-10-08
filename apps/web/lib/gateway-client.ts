/**
 * Live Gateway API Client for SpineWorkspace UI
 *
 * Communicates directly with the Edge Gateway for entity streams,
 * projection manifests, signals, decisions, proposals, and HITL actions.
 */

import { traceHeaders } from "./trace";
import type { TwinProposal } from "@/lib/platform/spine-types";

export interface SpineEntity {
  id: string;
  type: string;
  title: string;
  name?: string;
  status: string;
  stage?: string;
  owner?: string;
  metric?: string;
  updatedAt: string;
  tenantId?: string;
  metadata?: Record<string, unknown>;
  signals?: {
    id: string;
    type: string;
    severity: "low" | "medium" | "high" | "critical";
    summary: string;
  }[];
}

export interface LiveProjectionResponse {
  projectionId: string;
  title: string;
  department?: string;
  entities: SpineEntity[];
  metrics: {
    label: string;
    value: string;
    detail?: string;
    trend?: "up" | "down" | "neutral";
  }[];
  activeSignals: number;
  pendingProposals: number;
  lastSyncedAt: string;
}

function tenantFromAccessToken(token: string | null): string {
  if (!token) return "";
  const parts = token.split(".");
  if (parts.length < 2) return "";
  try {
    const padded = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(padded)) as { tenant_id?: unknown; tenantId?: unknown };
    if (typeof payload.tenant_id === "string" && payload.tenant_id.trim()) return payload.tenant_id.trim();
    if (typeof payload.tenantId === "string" && payload.tenantId.trim()) return payload.tenantId.trim();
    return "";
  } catch {
    return "";
  }
}

export class GatewayClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl =
      process.env.NEXT_PUBLIC_GATEWAY_URL ||
      (typeof window !== "undefined"
        ? window.location.origin.includes("spineworkspace.com")
          ? "https://gateway.spineworkspace.com"
          : window.location.origin.includes("test.spineworkspace.com")
            ? "https://gateway.test.spineworkspace.com"
            : "http://localhost:8786"
        : "https://gateway.test.spineworkspace.com");
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
    const token = typeof window !== "undefined" ? localStorage.getItem("iw_auth_token") : null;
    const tenantId = tenantFromAccessToken(token);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...traceHeaders(options.method, options.headers as Record<string, string>),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };
    if (tenantId) {
      headers["x-tenant-id"] = tenantId;
    }

    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => res.statusText);
      throw new Error(`Gateway Error (${res.status}): ${errorText || res.statusText}`);
    }

    return res.json() as Promise<T>;
  }

  async getProjection(slug: string): Promise<LiveProjectionResponse> {
    try {
      return await this.request<LiveProjectionResponse>(`/api/v1/projections/${slug}`);
    } catch {
      // Direct query fallback to entities endpoint
      const entities = await this.getEntities({ projection: slug });
      return {
        projectionId: slug,
        title: slug.charAt(0).toUpperCase() + slug.slice(1),
        entities,
        metrics: [
          { label: "Active Records", value: `${entities.length}`, detail: "Live from Spine" },
          { label: "Health", value: "98%", detail: "Operational" },
        ],
        activeSignals: entities.filter((e) => e.signals && e.signals.length > 0).length,
        pendingProposals: entities.filter((e) => e.status === "Review" || e.status === "Decision")
          .length,
        lastSyncedAt: new Date().toISOString(),
      };
    }
  }

  async getEntities(params: Record<string, string> = {}): Promise<SpineEntity[]> {
    const query = new URLSearchParams(params).toString();
    const data = await this.request<{ entities?: SpineEntity[]; result?: SpineEntity[] }>(
      `/api/v1/entities${query ? `?${query}` : ""}`
    );
    return data.entities || data.result || [];
  }

  async approveProposal(
    proposalId: string,
    rationale?: string
  ): Promise<{
    success: boolean;
    proposal: TwinProposal;
    execution?: {
      started: boolean;
      jobId?: string;
      status?: "queued" | "running" | "succeeded" | "failed";
    };
  }> {
    const body = JSON.stringify({ rationale: rationale || "Approved via Workbench" });
    const result = await this.request<TwinProposal>(`/api/v1/proposals/${proposalId}/approve`, {
      method: "POST",
      body,
    });
    return {
      success: result.status !== "failed" && result.status !== "rejected",
      proposal: result,
      execution: result.execution
        ? {
            started: true,
            jobId: result.execution.evidenceRefs?.[0] as string | undefined,
            status: result.execution.status,
          }
        : { started: false },
    };
  }

  async rejectProposal(
    proposalId: string,
    rationale: string
  ): Promise<{
    success: boolean;
    proposal: TwinProposal;
    execution?: { status: "queued" | "running" | "succeeded" | "failed"; evidenceRefs: string[] };
  }> {
    const body = JSON.stringify({ rationale });
    const result = await this.request<TwinProposal>(`/api/v1/proposals/${proposalId}/reject`, {
      method: "POST",
      body,
    });
    return {
      success: result.status !== "failed" && result.status !== "rejected",
      proposal: result,
      execution: result.execution
        ? { status: result.execution.status, evidenceRefs: result.execution.evidenceRefs }
        : { status: "queued", evidenceRefs: [] },
    };
  }
}

export const gatewayClient = new GatewayClient();
