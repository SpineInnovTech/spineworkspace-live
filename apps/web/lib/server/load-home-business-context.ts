import {
  isRecord,
  parseResolvedProjectionProfile,
} from "@/lib/projection-runtime-contract";
import { projectionScopeForSlug } from "@/lib/projection-scope";
import {
  authorizationFromRequestHeaders,
  fetchBusinessContext,
  type BusinessContextPayload,
} from "@/lib/spine/fetch-business-context";
import { bearerFromRequestHeaders } from "@/lib/session";
import { canvasRequestOrigin } from "@/lib/public-request-origin";
import { getCorrelationId } from "@/lib/trace";
import {
  configuredGatewayOrigin,
  resolveGatewayFetcher,
  type GatewayFetcher,
} from "@/lib/server/gateway-transport";

export type HomeBusinessContextInitial =
  | {
      slug: string;
      denied: true;
    }
  | {
      slug: string;
      denied?: false;
      payload: BusinessContextPayload;
    };

function gatewayHeaders(incoming: Headers): Headers {
  const forwarded = new Headers();
  for (const name of ["authorization", "cookie", "x-correlation-id"] as const) {
    const value = incoming.get(name);
    if (value) forwarded.set(name, value);
  }
  if (!forwarded.has("authorization")) {
    const bearer = bearerFromRequestHeaders(incoming);
    if (bearer) forwarded.set("authorization", bearer);
  }
  if (!forwarded.has("x-correlation-id")) {
    forwarded.set("x-correlation-id", getCorrelationId());
  }
  const requestOrigin = canvasRequestOrigin(incoming);
  if (requestOrigin) forwarded.set("x-request-origin", requestOrigin);
  return forwarded;
}

async function resolveHomeSlug(
  requestHeaders: Headers,
  gatewayFetch: GatewayFetcher
): Promise<string> {
  const origin = configuredGatewayOrigin();
  if (!origin) return "personal";
  const headers = gatewayHeaders(requestHeaders);
  try {
    const res = await gatewayFetch(new URL("/api/v1/projections/profile", origin), {
      headers,
      cache: "no-store",
    });
    if (!res.ok) return "personal";
    const envelope = await res.json().catch(() => null);
    const profile = parseResolvedProjectionProfile(
      isRecord(envelope) && "profile" in envelope ? envelope.profile : envelope
    );
    if (profile?.status === "configured" && profile.projectionId) {
      return profile.projectionId;
    }
  } catch {
    // fall through
  }
  return "personal";
}

export async function loadHomeBusinessContextInitial(
  requestHeaders: Headers
): Promise<HomeBusinessContextInitial> {
  const gatewayFetch = await resolveGatewayFetcher();
  const slug = await resolveHomeSlug(requestHeaders, gatewayFetch);
  const scope = projectionScopeForSlug(slug);
  const authorization = authorizationFromRequestHeaders(requestHeaders);
  const domain = scope.kind === "domain" ? scope.domain : undefined;

  const result = await fetchBusinessContext({ authorization, domain, gatewayFetcher: gatewayFetch });
  if (result.status === "denied") {
    return { slug, denied: true };
  }
  if (result.status !== "ok") {
    return {
      slug,
      payload: {
        businessContext: { goals: [], kpis: [], signals: [], work: [], evidence: [] },
        counts: { goals: 0, kpis: 0, signals: 0, work: 0, evidence: 0 },
        source: "empty",
        degraded: true,
        domain: domain ?? null,
        read_planes: {
          kpis: "canonical",
          signals: "canonical",
          work: "canonical",
          goals: "edge",
          evidence: "edge",
        },
        note: "Canonical read plane unavailable — honest empty state, no fallback substitution",
      },
    };
  }

  return { slug, payload: result.body };
}
