/**
 * Tenant-Scoped Connector API Routes
 *
 * GET /api/connectors - List all connectors via Gateway → D1
 * POST /api/connectors - Create a new connector via Gateway
 *
 * Proxies to Gateway's /api/v1/workspace/connectors endpoint which reads
 * the real connector catalog from D1 with connected/disconnected status.
 */

import { NextResponse } from "next/server";
import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const provider = searchParams.get("provider");

    // Gateway returns the full connector catalog with connection status
    const gatewayData = await gatewayFetch<{
      connectors?: Array<{
        provider: string;
        name: string;
        status: "connected" | "disconnected" | "error";
        lastSync?: string;
        entities: number;
      }>;
      catalog?: Array<{
        provider: string;
        name: string;
        status: "connected" | "disconnected" | "error";
        lastSync?: string;
        entities: number;
      }>;
    }>("/api/v1/workspace/connectors", {
      method: "GET",
    });

    // Normalize response shape — Gateway may return `connectors` or `catalog`
    let connectors = gatewayData.connectors || gatewayData.catalog || [];

    if (status) {
      connectors = connectors.filter((c) => c.status === status);
    }
    if (provider) {
      connectors = connectors.filter((c) => c.provider === provider);
    }

    return NextResponse.json({
      success: true,
      data: {
        connectors,
        total: connectors.length,
      },
    });
  } catch (error) {
    console.error("[v0] GET /api/connectors error:", error);

    if (error instanceof GatewayError) {
      return NextResponse.json(
        { success: false, error: `Gateway error: ${error.status}` },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { success: false, error: "Failed to fetch connectors" },
      { status: 500 }
    );
  }
}

interface CreateConnectorBody {
  name?: string;
  provider?: string;
  product?: string;
  vendor?: string;
  integrationType?: string;
  protocol?: string;
  baseUrl?: string;
  authType?: string;
  credentials?: Record<string, unknown>;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateConnectorBody;

    if (!body.provider) {
      return NextResponse.json({ success: false, error: "provider is required" }, { status: 400 });
    }

    // Route to Gateway's register-connector endpoint.
    // The full connector schema is NOT accepted downstream — the Gateway
    // only needs provider + flowType to record the connector in D1 and
    // trigger the initial sync. Additional metadata (name, product, etc.)
    // should be stored via a separate connector-settings flow.
    const result = await gatewayFetch("/api/v1/workspace/register-connector", {
      method: "POST",
      body: {
        provider: body.provider,
        flowType: "A",
      },
    });

    return NextResponse.json({
      success: true,
      data: { connector: result },
    });
  } catch (error) {
    console.error("[v0] POST /api/connectors error:", error);

    if (error instanceof GatewayError) {
      return NextResponse.json(
        { success: false, error: `Gateway error: ${error.status}` },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { success: false, error: "Failed to create connector" },
      { status: 500 }
    );
  }
}
