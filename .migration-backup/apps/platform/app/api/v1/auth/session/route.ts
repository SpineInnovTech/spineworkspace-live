import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie" } as const;

/** Read the One Auth credential after Gateway verifies identity and membership. */
export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ authenticated: false }, { status: 401, headers: NO_STORE });
  }

  return NextResponse.json({
    authenticated: true,
    userId: actor.userId,
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    profile: actor.profile,
    via: actor.via,
  }, { headers: NO_STORE });
}

/** The auth owner clears shared cookies first. Only retire old host-only copies here. */
export async function DELETE(request: Request) {
  if ((request.headers.has("origin") && request.headers.get("origin") !== new URL(request.url).origin)
    || request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "origin_rejected" }, { status: 403, headers: NO_STORE });
  }
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
  for (const name of ["iw_session", "DS", "iw_tenant_selection"]) {
    response.headers.append("Set-Cookie", `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
  }
  return response;
}
