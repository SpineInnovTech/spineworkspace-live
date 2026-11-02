import { NextResponse } from "next/server";
import {
  connectCallbackOrigin,
  requireConnectPrincipal,
  syncVercelConnectConnections,
} from "@/lib/connectors/vercel-connect-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Provider authorization returns here; re-sync so Spine sees the new grant immediately. */
export async function GET() {
  const origin = await connectCallbackOrigin();
  const destination = new URL("/platform/vercel-setup#vercel-connect", origin);
  try {
    const principal = await requireConnectPrincipal();
    const result = await syncVercelConnectConnections(principal);
    destination.searchParams.set("connect", result.reported ? "synced" : "report_failed");
  } catch {
    destination.searchParams.set("connect", "sign_in_required");
  }
  return NextResponse.redirect(destination);
}
