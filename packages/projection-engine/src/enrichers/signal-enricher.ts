import type { LegacyProjectionRequest, Signal } from "../types";

/**
 * Signal Enricher — Augments entities with operational signals from Intelligence service.
 */
export class SignalEnricher {
  constructor(private env: any = {}) {}

  async enrich(entities: any[], request: LegacyProjectionRequest): Promise<Signal[]> {
    if (!this.env?.INTELLIGENCE) {
      console.warn("[SignalEnricher] INTELLIGENCE binding not available");
      return [];
    }

    try {
      const entityIds = entities.map((e) => e.id);
      if (entityIds.length === 0) return [];

      const headers = buildHeaders(request);
      const res = await this.env.INTELLIGENCE.fetch("http://internal/v1/signals", {
        method: "POST",
        headers,
        body: JSON.stringify({ entity_ids: entityIds, limit: 50 }),
      });

      if (!res.ok) {
        console.warn("[SignalEnricher] Failed to fetch signals:", res.status);
        return [];
      }

      const data = await res.json().catch(() => ({ signals: [] }));
      return Array.isArray(data) ? data : data.signals || [];
    } catch (error) {
      console.error("[SignalEnricher] Failed to enrich signals:", error);
      return [];
    }
  }
}

function buildHeaders(request: LegacyProjectionRequest): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "x-tenant-id": request.tenant_id,
    "x-user-id": request.user_id || "",
  };
}
