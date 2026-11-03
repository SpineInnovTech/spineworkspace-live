import { NextRequest, NextResponse } from "next/server";

import { traceHeaders } from "@/lib/trace";
import { bearerFromRequestHeaders } from "@/lib/session";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";

export const runtime = "nodejs";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

/**
 * POST /api/onboarding/tenant — create the tenant through the governed path.
 *
 * Forwards to the Gateway → tenants service (`POST /v1/tenants`), which
 * atomically creates tenant + owner user + default workspace. The owner email
 * is taken from the verified One Auth identity, never from the request body,
 * so a form edit cannot change the authorization principal.
 */
interface TenantPostBody {
  name?: string;
  slug?: string;
  plan?: string;
}

export async function POST(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const identity = await readWorkspaceIdentity(request.headers);
  const verifiedEmail = identity.user?.email?.trim();
  if (!identity.user || !verifiedEmail) {
    return NextResponse.json(
      { error: "verified_identity_required" },
      { status: identity.user ? 403 : identity.status || 401 }
    );
  }

  const body: TenantPostBody = await request.json().catch(() => ({}) as TenantPostBody);
  const { name, slug, plan } = body ?? {};

  if (!name || !slug) {
    return NextResponse.json({ error: "name and slug are required" }, { status: 400 });
  }

  // Slug: lowercase, url-safe, derived once here so the client can't inject.
  const safeSlug =
    typeof slug === "string" && /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/.test(slug)
      ? slug
      : `${
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 40) || "org"
        }-${Date.now().toString(36)}`;

  try {
    const res = await (await resolveGatewayFetcher())(`${gatewayOrigin()}/api/v1/tenants`, {
      method: "POST",
      headers: {
        Authorization: bearer,
        "content-type": "application/json",
        ...traceHeaders("POST"),
      },
      body: JSON.stringify({
        name,
        slug: safeSlug,
        email: verifiedEmail,
        ...(plan ? { plan } : {}),
      }),
    });

    const payload: { error?: string; tenant?: { id: string } } = await res
      .json()
      .catch(() => ({}) as { error?: string });
    if (!res.ok) {
      return NextResponse.json(
        { error: payload?.error || "Tenant creation failed" },
        { status: res.status }
      );
    }

    return NextResponse.json(payload, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Tenant creation failed" },
      { status: 502 }
    );
  }
}
