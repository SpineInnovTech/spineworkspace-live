import { NextResponse } from "next/server";
import {
  VercelConnectAuthError,
  requireConnectPrincipal,
  syncVercelConnectConnections,
} from "@/lib/connectors/vercel-connect-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const principal = await requireConnectPrincipal();
    const result = await syncVercelConnectConnections(principal);
    return NextResponse.json(result, { status: result.reportError ? 502 : 200 });
  } catch (error) {
    if (error instanceof VercelConnectAuthError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
