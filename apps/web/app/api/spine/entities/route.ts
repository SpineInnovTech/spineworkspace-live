import { NextRequest, NextResponse } from "next/server";
import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";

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
    const data = await gatewayFetch<{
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
      /** True when this is a partial slice (total > entities.length). */
      creamy: boolean;
      limit: number;
    }>("/api/v1/pipeline/entities", {
      method: "GET",
      query: {
        limit,
        type: type || undefined,
        workspace: search || undefined,
      },
    });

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

    if (error instanceof GatewayError) {
      return NextResponse.json(
        { error: `Gateway error: ${error.status}` },
        { status: error.status }
      );
    }

    return NextResponse.json({ error: "Failed to fetch entities" }, { status: 500 });
  }
}

/**
 * POST /api/spine/entities
 * Create a new entity in the Spine via Gateway
 */
interface CreateEntityBody {
  type?: string;
  name?: string;
  data?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateEntityBody;
    const { type, name, data: entityData } = body;

    if (!type || !name) {
      return NextResponse.json({ error: "Missing required fields: type, name" }, { status: 400 });
    }

    // TODO: Route through the governed pipeline (AGENTS.md §12).
    // Currently /api/v1/workspace/spine-entities has no Gateway handler.
    // This posts to the spine stub endpoint so the BFF at least reaches a
    // real route instead of 404ing. Once the pipeline write path is wired,
    // this should emit write intent through /api/v1/pipeline/entities POST.
    const result = await gatewayFetch("/api/v1/spine/entities", {
      method: "POST",
      body: { type, name, data: entityData || {} },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating entity via Gateway:", error);

    if (error instanceof GatewayError) {
      return NextResponse.json(
        { error: `Gateway error: ${error.status}` },
        { status: error.status }
      );
    }

    return NextResponse.json({ error: "Failed to create entity" }, { status: 500 });
  }
}
