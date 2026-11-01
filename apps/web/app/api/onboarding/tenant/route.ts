import { NextRequest, NextResponse } from "next/server";

import { traceHeaders } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";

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
 * atomically creates tenant + owner user + default workspace. The browser
 * never talks to the tenants service directly and never writes governance
 * tables. D2a: for plugin-install entry the tenant already exists — the
 * client passes its tenantId in the onboarding state instead of calling this.
 */
interface TenantPostBody {
  name?: string;
  slug?: string;
  email?: string;
  plan?: string;
}

export async function POST(request: NextRequest) {
  const body: TenantPostBody = await request.json().catch(() => ({}) as TenantPostBody);
  const { name, slug, email, plan } = body ?? {};

  if (!name || !slug || !email) {
    return NextResponse.json({ error: "name, slug, and email are required" }, { status: 400 });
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
        "content-type": "application/json",
        ...traceHeaders("POST"),
      },
      body: JSON.stringify({ name, slug: safeSlug, email, ...(plan ? { plan } : {}) }),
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
