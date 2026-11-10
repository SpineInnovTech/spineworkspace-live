import { NextResponse } from "next/server";

import { destroySession, resolveActor } from "@/lib/server/session";
import { sessionCookieDomain } from "@/lib/server/session-cookie-domain";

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
    profile: actor.profile,
    via: actor.via,
  }, { headers: NO_STORE });
}

/** Expire the shared browser credential; Platform never mints a new one. */
export async function DELETE() {
  await destroySession();
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
  if (sessionCookieDomain()) {
    for (const name of ["iw_session", "DS", "iw_tenant_selection"]) {
      response.headers.append("Set-Cookie", `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
    }
  }
  return response;
}
