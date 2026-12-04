import { type NextRequest, NextResponse } from "next/server";

import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";

/**
 * Connector disconnect — a typed refusal, not an implementation.
 *
 * Identity comes from the canonical workspace session (`iw_session` / Clerk / Authorization via
 * `readWorkspaceIdentity`), never from Supabase: Clerk is the identity authority (ADR-2026-12-02-04)
 * and a route that authenticated against a retired provider would accept a principal the platform no
 * longer recognises.
 *
 * There is no tenant context to disconnect in yet, so an authenticated principal still gets a
 * fail-closed 403 with the code the client already handles.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;
  const identity = await readWorkspaceIdentity(new Headers(request.headers));
  if (!identity.user) {
    return NextResponse.json({ error: "Unauthorized", code: "PRINCIPAL_REQUIRED" }, { status: 401 });
  }
  return NextResponse.json(
    { error: "No tenant context", code: "TENANT_REQUIRED", provider },
    { status: 403 }
  );
}
