import { createSelectedTenantFetcher } from "@/lib/server/gateway-transport";
import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

/**
 * GET /api/spine/entities
 * List all entities from the Spine via Gateway → D1
 *
 * Gateway params (forwarded):
 * - type?: string - Filter by entity type
 * - limit?: number - Limit results (default 50, max 500)
 *
 * Client-side params (applied after Gateway response):
 * - offset?: number - Pagination offset (default 0)
 * - search?: string - Filter by workspace name
 * - date?: string - Filter events by ISO date prefix (YYYY-MM-DD)
 * - category?: string - Filter documents by metadata.category
 * - source?: string - Filter interactions by metadata.source
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get("type");
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "50", 10) || 50, 500);
    const offset = parseInt(searchParams.get("offset") ?? "0", 10) || 0;
    const search = searchParams.get("search");
    const date = searchParams.get("date");
    const category = searchParams.get("category");
    const source = searchParams.get("source");

    // Gateway's /api/v1/pipeline/entities returns D1-backed spine entities.
    // `creamy` is a real Gateway contract field: true when the returned slice
    // is smaller than the tenant's total entity count — i.e. this is the
    // partial "first victory" slice returned before full hydration completes.
    // See services/gateway/src/workspace-spine.ts getSpineEntities().
    //
    // Gateway only accepts limit, entityType (mapped from type), and workspace.
    // date/category/source/offset are NOT forwarded — they are applied below.
    const authorization = bearerFromRequestHeaders(request.headers);
    const gatewayUrl = new URL(`${gatewayOrigin()}/api/v1/pipeline/entities`);
    gatewayUrl.searchParams.set("limit", String(limit));
    if (type) gatewayUrl.searchParams.set("type", type);
    if (search) gatewayUrl.searchParams.set("workspace", search);

    const gatewayRes = await createSelectedTenantFetcher(fetch)(gatewayUrl.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(authorization ? { Authorization: authorization } : {}),
      },
      signal: AbortSignal.timeout(10_000),
    });

    if (gatewayRes.status === 401 || gatewayRes.status === 403) {
      return NextResponse.json({ error: "projection_not_authorized" }, { status: gatewayRes.status });
    }

    if (!gatewayRes.ok) {
      return NextResponse.json(
        { error: `Gateway error: ${gatewayRes.status}` },
        { status: gatewayRes.status }
      );
    }

    const data = (await gatewayRes.json()) as {
      entities: Array<{
        id: string;
        type: string;
        name: string;
        email?: string;
        workspace?: string;
        metadata: Record<string, unknown>;
        updatedAt: string;
      }>;
      total: number;
      creamy: boolean;
      limit: number;
    };

    // Client-side filtering for params the Gateway does not support yet.
    let entities = data.entities || [];

    if (date) {
      entities = entities.filter((e) => e.updatedAt?.startsWith(date));
    }
    if (category) {
      entities = entities.filter(
        (e) => (e.metadata?.category as string)?.toLowerCase() === category.toLowerCase()
      );
    }
    if (source) {
      entities = entities.filter(
        (e) => (e.metadata?.source as string)?.toLowerCase() === source.toLowerCase()
      );
    }

    // Client-side pagination (Gateway returns a creamy slice)
    const paginated = entities.slice(offset, offset + limit);

    return NextResponse.json({
      data: paginated,
      total: entities.length,
      limit,
      offset,
      hasMore: offset + limit < entities.length,
    });
  } catch (error) {
    console.error("Error fetching entities from Gateway:", error);
    return NextResponse.json({ error: "Failed to fetch entities" }, { status: 500 });
  }
}

export async function POST(_request: NextRequest) {
  // POST remains governed-write unavailable — see route.test.ts.
  return NextResponse.json(
    {
      error: "governed_spine_write_unavailable",
      state: "unavailable",
    },
    { status: 503 }
  );
}
