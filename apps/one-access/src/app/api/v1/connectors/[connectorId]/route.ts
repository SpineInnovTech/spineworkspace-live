/**
 * Universal Connector Detail API
 *
 * GET /api/v1/connectors/[connectorId] - Get connection detail
 */

import { NextRequest, NextResponse } from "next/server";
import { MOCK_CONNECTIONS } from "../_data";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ connectorId: string }> }
) {
  const { connectorId } = await params;
  const connection = MOCK_CONNECTIONS.find((c) => c.id === connectorId);

  if (!connection) {
    return NextResponse.json({ error: "Connection not found" }, { status: 404 });
  }

  return NextResponse.json({ connection });
}
