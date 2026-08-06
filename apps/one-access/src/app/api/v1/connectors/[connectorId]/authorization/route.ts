import { NextRequest, NextResponse } from "next/server";

// POST /api/v1/connectors/[connectorId]/authorization - Authorize connection for host
export async function POST(request: NextRequest, { params }: { params: { connectorId: string } }) {
  const body = await request.json();
  const { host_id, scopes } = body;

  // In production: validate host, check scopes, issue grant.
  return NextResponse.json({
    grant_id: `grant_${crypto.randomUUID()}`,
    connection_id: params.connectorId,
    host_id,
    scopes,
    expires_at: new Date(Date.now() + 3600000).toISOString(),
  });
}
