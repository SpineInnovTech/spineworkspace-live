import { NextResponse } from "next/server";
import { MOCK_CONNECTIONS } from "../connection-data";

// GET /api/v1/connectors/[connectorId] - Get connection detail
export async function GET(_request: Request, { params }: { params: { connectorId: string } }) {
  const connection = MOCK_CONNECTIONS.find((c) => c.id === params.connectorId);

  if (!connection) {
    return NextResponse.json({ error: "Connection not found" }, { status: 404 });
  }

  return NextResponse.json({ connection });
}
