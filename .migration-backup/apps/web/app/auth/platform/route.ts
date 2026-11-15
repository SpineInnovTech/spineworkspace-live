import { NextResponse } from "next/server";
import { platformConsoleDestination, platformHandoffPath } from "@/lib/auth/platform-handoff";
import { resolvePostAuthDestination, WorkspaceEntryError } from "@/lib/auth/post-auth-destination";
import { selectedTenantHint } from "@/lib/auth/tenant-selection";
import { PENDING_INVITATION_COOKIE, invitationCookieOptions } from "@/lib/auth/pending-invitation";
import { bearerFromRequestHeaders } from "@/lib/session";

export const dynamic = "force-dynamic";
const NO_STORE = { "cache-control": "private, no-store", "referrer-policy": "no-referrer" };

/** Authentication stays on Web; Console independently verifies the shared session. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const handoff = platformHandoffPath(`${url.pathname}${url.search}${url.hash}`);
  if (!handoff)
    return NextResponse.json(
      { error: "invalid_platform_destination" },
      { status: 400, headers: NO_STORE }
    );
  const target = platformConsoleDestination(
    handoff,
    process.env.PLATFORM_CONSOLE_URL,
    process.env.NODE_ENV === "production"
  );
  if (!target)
    return NextResponse.json(
      { error: "platform_console_unavailable" },
      { status: 503, headers: NO_STORE }
    );
  const signIn = () =>
    new Response(null, {
      status: 303,
      headers: { ...NO_STORE, location: `/login?${new URLSearchParams({ next: handoff })}` },
    });
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) return signIn();
  try {
    const tenant = await selectedTenantHint(request.headers, bearer);
    // Unlike the workbench QA helper, this resolver always calls the verified
    // Gateway identity owner. Visiting a link never provisions membership.
    await resolvePostAuthDestination(bearer, handoff, tenant ?? undefined, {
      allowProvisioning: false,
    });
  } catch (error) {
    if (
      error instanceof WorkspaceEntryError &&
      (error.status === 401 || error.code === "tenant_selection_required")
    )
      return signIn();
    const status = error instanceof WorkspaceEntryError && error.status === 403 ? 403 : 503;
    return NextResponse.json(
      { error: status === 403 ? "workspace_access_required" : "platform_entry_unavailable" },
      { status, headers: NO_STORE }
    );
  }
  const response = NextResponse.redirect(target, { status: 303, headers: NO_STORE });
  // Retain the pending invitation through interrupted acceptance, then discard it
  // only after independently verified entry has completed.
  response.cookies.set(PENDING_INVITATION_COOKIE, "", {...invitationCookieOptions(),maxAge:0});
  return response;
}
