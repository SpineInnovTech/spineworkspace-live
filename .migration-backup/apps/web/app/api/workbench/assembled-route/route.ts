import { NextResponse } from "next/server";
import {
  ACCOUNT_360_MATURITY,
  ACCOUNT_360_REQUIREMENTS,
  assembleWorkbenchRoute,
  MY_WORK_DAY1_REQUIREMENTS,
  PLATFORM_FABRIC_REQUIREMENTS,
  type HydrationLevel,
  type RouteDataRequirements,
  type RouteRequirementMaturity,
  type ServiceBindingFetcher,
} from "@spineworkspace/context-contracts";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { bearerFromRequestHeaders } from "@/lib/session";
import { canvasRequestOrigin } from "@/lib/public-request-origin";

function requirementsFor(routeId: string): RouteDataRequirements {
  if (routeId === "account-360" || routeId === "account360") return ACCOUNT_360_REQUIREMENTS;
  if (routeId === "platform") return PLATFORM_FABRIC_REQUIREMENTS;
  return MY_WORK_DAY1_REQUIREMENTS;
}

function maturityFor(routeId: string): RouteRequirementMaturity {
  if (routeId === "account-360" || routeId === "account360") return ACCOUNT_360_MATURITY;
  return "day1";
}

function hydrationOf(raw: string | null): HydrationLevel {
  if (raw === "instant" || raw === "deep" || raw === "operational") return raw;
  return "operational";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isHeadersInit(value: unknown): value is HeadersInit {
  if (value instanceof Headers) return true;
  if (Array.isArray(value)) {
    return value.every((entry) =>
      Array.isArray(entry) && entry.length === 2 && entry.every((part) => typeof part === "string")
    );
  }
  return isRecord(value) && Object.values(value).every((part) => typeof part === "string");
}

function dimensionString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Browser read of an assembled route. Transport is the Gateway service
 * binding, which forwards `/api/v1/spine/*` to the Spine binding.
 * Tool APIs are not called from here.
 */
export async function GET(request: Request) {
  const publicOrigin = canvasRequestOrigin(request.headers, request.url);
  if (!publicOrigin) return NextResponse.json({ error: "origin_rejected" }, { status: 403 });
  const url = new URL(request.url);
  const routeId = url.searchParams.get("route")?.trim() || "my-work";
  const gateway = await resolveGatewayFetcher();
  const binding: ServiceBindingFetcher = {
    fetch(input, init) {
      const source =
        input instanceof Request ? new URL(input.url) : new URL(String(input), "https://gateway.internal");
      const target = new URL(`${source.pathname}${source.search}`, "https://gateway.internal");
      const headers = new Headers(input instanceof Request ? input.headers : undefined);
      if (isRecord(init) && isHeadersInit(init.headers)) {
        new Headers(init.headers).forEach((value, name) => headers.set(name, value));
      }
      const authorization = bearerFromRequestHeaders(request.headers);
      const cookie = request.headers.get("cookie");
      if (authorization) headers.set("authorization", authorization);
      if (cookie) headers.set("cookie", cookie);
      headers.set("x-request-origin", publicOrigin);
      return gateway(target, { method: "GET", headers });
    },
  };

  let profileResponse: Response;
  try {
    profileResponse = await binding.fetch(
      new Request("https://gateway.internal/api/v1/projections/profile")
    );
  } catch {
    return NextResponse.json({ error: "identity_unavailable" }, { status: 503 });
  }
  if (profileResponse.status === 401 || profileResponse.status === 403) {
    return NextResponse.json({ error: "identity_unavailable", authorization: "denied" }, { status: 401 });
  }
  if (!profileResponse.ok) {
    return NextResponse.json({ error: "identity_unavailable" }, { status: 503 });
  }
  const body: unknown = await profileResponse.json().catch(() => null);
  const profile = isRecord(body) && isRecord(body.profile) ? body.profile : body;
  const dimensions = isRecord(profile) && isRecord(profile.dimensions) ? profile.dimensions : {};
  const tenantId = dimensionString(dimensions.tenantId);
  const principalId = dimensionString(dimensions.principalId);
  if (!tenantId || !principalId || !isRecord(profile)) {
    return NextResponse.json({ error: "identity_unavailable", authorization: "denied" }, { status: 401 });
  }

  const assembled = await assembleWorkbenchRoute({
    identity: {
      tenantId,
      workspaceId: dimensionString(dimensions.workspaceId),
      principalId,
      accountId: url.searchParams.get("account")?.trim() || dimensionString(dimensions.activeEntityId),
      entityId: url.searchParams.get("entity")?.trim() || dimensionString(dimensions.activeEntityId),
      projectionId: dimensionString(profile.projectionId),
      routeId,
      section: url.searchParams.get("section")?.trim() || undefined,
    },
    requirements: requirementsFor(routeId),
    maturity: maturityFor(routeId),
    hydration: hydrationOf(url.searchParams.get("hydration")),
    bindings: { GATEWAY: binding, SPINE: binding },
    sessionHeaders: request.headers,
  });

  return NextResponse.json(assembled, {
    status: assembled.authorization === "denied" ? 403 : 200,
  });
}
