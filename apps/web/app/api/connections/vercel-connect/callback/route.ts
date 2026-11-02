import { NextResponse, type NextRequest } from "next/server";
import { safeReturnPath } from "@/lib/connectors/connect-marketplace";
import {
  connectCallbackOrigin,
  requireConnectPrincipal,
  syncVercelConnectConnections,
} from "@/lib/connectors/vercel-connect-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Provider authorization returns here; re-sync so Spine sees the new grant immediately. */
export async function GET(request: NextRequest) {
  const origin = await connectCallbackOrigin();
  const returnPath = safeReturnPath(request.nextUrl.searchParams.get("return"), "/platform/vercel-setup");
  const destination = new URL(returnPath, origin);
  try {
    const principal = await requireConnectPrincipal();
    const result = await syncVercelConnectConnections(principal);
    destination.searchParams.set("connect", result.reported ? "synced" : "report_failed");
  } catch {
    destination.searchParams.set("connect", "sign_in_required");
  }
  return NextResponse.redirect(destination);
}
