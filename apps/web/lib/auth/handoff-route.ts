import { NextResponse } from "next/server";
import { resolvePostAuthDestination, WorkspaceEntryError } from "@/lib/auth/post-auth-destination";
import { selectedTenantHint } from "@/lib/auth/tenant-selection";
import { PENDING_INVITATION_COOKIE, invitationCookieOptions } from "@/lib/auth/pending-invitation";
import { bearerFromRequestHeaders } from "@/lib/session";

export interface HandoffSpec {
  handoff: string | null;
  destination: string | null;
  invalidError: string;
  unavailableError: string;
  onboarding: boolean;
}

const NO_STORE = { "cache-control": "private, no-store", "referrer-policy": "no-referrer" };

/**
 * Shared entry for server-config-bounded hand-offs. Authentication stays on Web;
 * the destination independently verifies the shared session.
 */
export async function handoffRedirect(request: Request, spec: HandoffSpec): Promise<Response> {
  if (!spec.handoff)
    return NextResponse.json(
      { error: spec.invalidError },
      { status: 400, headers: NO_STORE }
    );
  if (!spec.destination)
    return NextResponse.json(
      { error: spec.unavailableError },
      { status: 503, headers: NO_STORE }
    );
  const handoff = spec.handoff;
  const signIn = () =>
    new Response(null, {
      status: 303,
      headers: { ...NO_STORE, location: `/login?${new URLSearchParams({ next: handoff })}` },
    });
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) return signIn();
  let result: Awaited<ReturnType<typeof resolvePostAuthDestination>>;
  try {
    const tenant = await selectedTenantHint(request.headers, bearer);
    // Unlike the workbench QA helper, this resolver always calls the verified
    // Gateway identity owner. Visiting a link never provisions membership.
    result = await resolvePostAuthDestination(bearer, handoff, tenant ?? undefined, {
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
  if (spec.onboarding && result.returnTo !== handoff)
    return new Response(null, {
      status: 303,
      headers: { ...NO_STORE, location: result.returnTo },
    });
  const response = NextResponse.redirect(spec.destination, { status: 303, headers: NO_STORE });
  // Retain the pending invitation through interrupted acceptance, then discard it
  // only after independently verified entry has completed.
  response.cookies.set(PENDING_INVITATION_COOKIE, "", {
    ...invitationCookieOptions(),
    maxAge: 0,
  });
  return response;
}
