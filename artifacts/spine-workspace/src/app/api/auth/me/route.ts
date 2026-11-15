import { NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!bearerFromRequestHeaders(request.headers)) {
    return NextResponse.json({ authenticated: false, user: null }, { headers: { "cache-control": "no-store" } });
  }
  const identity = await readWorkspaceIdentity(request.headers);
  if (!identity.user) {
    return NextResponse.json({ authenticated: false, user: null,
      error: identity.status === 401 || identity.status === 403 ? "authentication_required" : "identity_unavailable" },
    { status: identity.status, headers: { "cache-control": "no-store" } });
  }
  return NextResponse.json({ authenticated: true, user: identity.user }, { headers: { "cache-control": "no-store" } });
}
