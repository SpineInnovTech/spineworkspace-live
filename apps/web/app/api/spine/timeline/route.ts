/**
 * Entity timeline — reads Spine activities through the Gateway.
 *
 * Was a hardcoded fixture array with no Gateway call; rendering that as current
 * state is a stop-ship condition in the release gates.
 */
import { NextRequest, NextResponse } from "next/server";

import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";

interface SpineActivity {
  id: string;
  type: string;
  title: string;
  description?: string;
  status: string;
  relatedCanonicalId?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

/**
 * GET /api/spine/timeline
 * Get timeline of Spine mutations (audit log)
 *
 * Query params:
 * - entityId?: string - Filter by entity ID
 * - type?: string - Filter by event type
 * - limit?: number - Limit results (default 50)
 * - offset?: number - Pagination offset (default 0)
 * - startDate?: ISO string - Start date filter
 * - endDate?: ISO string - End date filter
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const entityId = searchParams.get("entityId");
    const status = searchParams.get("status");
    const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10) || 50, 500);
    const offset = parseInt(searchParams.get("offset") || "0", 10) || 0;

    // Real read: Spine activities are Neon-backed and tenant-scoped server-side.
    // The Gateway injects the verified tenant; this route never asserts one.
    const upstream = await gatewayFetch<{ data?: SpineActivity[] }>("/api/v1/spine/activities", {
      method: "GET",
      query: { limit: limit + offset, ...(status ? { status } : {}) },
    });

    const all = upstream.data ?? [];
    const filtered = entityId ? all.filter((a) => a.relatedCanonicalId === entityId) : all;
    const paginated = filtered.slice(offset, offset + limit);

    return NextResponse.json({
      data: paginated,
      total: filtered.length,
      limit,
      offset,
      hasMore: offset + limit < filtered.length,
    });
  } catch (error) {
    if (error instanceof GatewayError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[spine/timeline]", error);
    return NextResponse.json({ error: "Failed to fetch timeline" }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as any;
    const { entityId, entityType, action, title, description, metadata } = body;

    if (!entityId || !action) {
      return NextResponse.json(
        { error: "Missing required fields: entityId, action" },
        { status: 400 }
      );
    }

    // TODO: Replace with actual Supabase insert
    const newTimelineEntry = {
      id: `timeline-${Date.now()}`,
      timestamp: new Date().toISOString(),
      entityId,
      entityType,
      action,
      title: title || action,
      description: description || "",
      source: "api",
      sourceId: "current-user-id",
      metadata: metadata || {},
    };

    return NextResponse.json(newTimelineEntry, { status: 201 });
  } catch (error) {
    console.error("Error creating timeline entry:", error);
    return NextResponse.json({ error: "Failed to create timeline entry" }, { status: 500 });
  }
}
