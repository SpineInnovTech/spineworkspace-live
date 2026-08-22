import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie" } as const;

/**
 * GET /api/v1/projections
 *
 * Forwards to the Spine service's workbench endpoint via the Gateway. The
 * Spine owns entity, activity, signal, knowledge, and memory projections;
 * this handler adapts the response into the `ProjectionsData` shape that
 * Platform components consume.
 *
 * Query parameters forwarded:
 *   ?entityType=...   — filter entities by type
 *   ?limit=...        — entity page size (bounded 1–100 by Spine)
 */

function gatewayBaseUrl(): string | null {
  const value = process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL;
  return value && value.trim().length > 0 ? value.trim().replace(/\/+$/, "") : null;
}

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized", schemaVersion: "1.0" },
      { status: 401, headers: NO_STORE },
    );
  }

  const base = gatewayBaseUrl();
  if (!base) {
    return NextResponse.json(
      {
        error: "gateway_not_configured",
        detail:
          "IW_GATEWAY_URL is not set. Projections are owned by the Spine service and are not computed locally.",
        schemaVersion: "1.0",
      },
      { status: 503, headers: NO_STORE },
    );
  }

  const url = new URL(request.url);
  const entityType = url.searchParams.get("entityType");
  const limit = url.searchParams.get("limit") ?? "25";

  const headers: Record<string, string> = {
    "x-tenant-id": actor.tenantId,
    "x-user-id": actor.userId,
    "x-actor-access":
      actor.profile === "admin" ? "admin" : actor.profile === "guest" ? "read" : "operate",
  };

  try {
    const workbenchUrl = new URL(`${base}/api/v1/spine/workbench`);
    if (entityType) workbenchUrl.searchParams.set("type", entityType);
    workbenchUrl.searchParams.set("limit", limit);

    const upstream = await fetch(workbenchUrl.toString(), {
      headers,
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "projections_unavailable", status: upstream.status, schemaVersion: "1.0" },
        { status: upstream.status === 401 ? 401 : 502, headers: NO_STORE },
      );
    }

    const workbench = (await upstream.json()) as {
      tenantId: string;
      overview: Record<string, unknown> | null;
      activities: Array<Record<string, unknown>>;
      signals: Array<Record<string, unknown>>;
      knowledge: Array<Record<string, unknown>>;
      memories: Array<Record<string, unknown>>;
      provenance: Record<string, unknown>;
    };

    const entities = (workbench.activities || []).map((a) => ({
      id: String(a.id),
      name: String(a.title || a.id),
      type: String(a.type || "Activity"),
      stage: String(a.status || "Unknown"),
      freshness: freshness(String(a.updatedAt || a.createdAt || "")),
      source: String(a.source || "Spine"),
    }));

    const first = entities[0];
    const activeContext = first
      ? {
          entityLabel: first.name,
          entityType: first.type,
          projectionId: `proj-${first.type.toLowerCase()}-${first.id.slice(-6)}`,
        }
      : {
          entityLabel: "No entities",
          entityType: "—",
          projectionId: "—",
        };

    return NextResponse.json(
      {
        entities,
        activeContext,
        proposals: [],
        signals: workbench.signals || [],
        knowledge: workbench.knowledge || [],
        memories: workbench.memories || [],
        provenance: workbench.provenance,
      },
      { headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      { error: "projections_unreachable", schemaVersion: "1.0" },
      { status: 502, headers: NO_STORE },
    );
  }
}

function freshness(updatedAt: string): "live" | "fresh" | "stale" {
  if (!updatedAt) return "stale";
  const age = Date.now() - new Date(updatedAt).getTime();
  if (age < 60_000) return "live";
  if (age < 3_600_000) return "fresh";
  return "stale";
}
