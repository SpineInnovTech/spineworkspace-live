/**
 * Universal Connectors API
 *
 * Universal connection and authorization management.
 */

import { NextRequest, NextResponse } from "next/server";
import { MOCK_CONNECTIONS } from "./connection-data";

// GET /api/v1/connectors - List all connections
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenant_id") || "integratewise-dev";
  const providerId = searchParams.get("provider_id");
  const status = searchParams.get("status");

  let connections = MOCK_CONNECTIONS.filter((c) => c.tenant_id === tenantId);

  if (providerId) {
    connections = connections.filter((c) => c.provider_id === providerId);
  }
  if (status) {
    connections = connections.filter((c) => c.status === status);
  }

  return NextResponse.json({ connections });
}
