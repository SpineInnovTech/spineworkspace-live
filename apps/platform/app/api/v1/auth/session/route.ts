import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie" } as const;

/**
 * GET — who am I?
 *
 * Read-only. Platform does not sign users in or issue sessions: One Auth owns
 * sign-in, sign-out and the `iw_session` cookie (see lib/server/session.ts).
 * This reports the Gateway-verified identity behind that session so Platform
 * surfaces can tell whether to send the user to One Access.
 */
export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ authenticated: false }, { status: 401, headers: NO_STORE });
  }

  return NextResponse.json(
    {
      authenticated: true,
      userId: actor.userId,
      tenantId: actor.tenantId,
      profile: actor.profile,
      via: actor.via,
    },
    { headers: NO_STORE }
  );
}
