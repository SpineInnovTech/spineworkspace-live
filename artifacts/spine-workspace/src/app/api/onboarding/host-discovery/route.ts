/**
 * Host Discovery API — returns the host estate as reported by the hosts
 * themselves through the governed self-report contract.
 *
 * This endpoint no longer scans the local filesystem: a host's estate is
 * authoritative only when that host has published a verified estate report
 * (POST /api/v1/integrations/host-report with a signed host-estate-report/1
 * envelope). Adapters that have never reported are returned as
 * "not_reported" — estate is never synthesized from absence.
 *
 * Auth: the caller's session credential is forwarded as Bearer; tenant
 * identity is resolved by the Gateway — never supplied by the browser.
 *
 * GET /api/onboarding/host-discovery
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export const dynamic = "force-dynamic";

interface GatewayHostEntry {
  id: string;
  kind: string;
  state: "reported" | "not_reported";
  self_reporting?: boolean;
  attestation?: string;
  reported_at?: string;
  summary?: Record<string, number>;
}

interface DiscoveredHost {
  id: string;
  kind: string;
  status: "discovered" | "declared" | "unavailable";
  mcpServers: number | null;
  skills: number | null;
  plugins: number | null;
  agents: number | null;
  externalAccounts: string[];
}

function isGatewayHostEntry(value: unknown): value is GatewayHostEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const host = value as Record<string, unknown>;
  if (typeof host.id !== "string" || !host.id.trim() || typeof host.kind !== "string" || !host.kind.trim() || !["reported", "not_reported"].includes(String(host.state))) return false;
  if (host.summary === undefined) return true;
  return Boolean(host.summary && typeof host.summary === "object" && !Array.isArray(host.summary) &&
    Object.values(host.summary).every((count) => typeof count === "number" && Number.isSafeInteger(count) && count >= 0));
}

function toDiscoveredHost(entry: GatewayHostEntry): DiscoveredHost {
  const summary = entry.summary || {};
  const reported = entry.state === "reported";
  return {
    id: entry.id,
    kind: entry.kind || "unknown",
    // "discovered" = a verified self-report exists on record; "declared" =
    // the adapter is known to the registry but no estate has been reported.
    status: reported ? "discovered" : "declared",
    mcpServers: reported ? summary.mcp_servers ?? null : null,
    skills: reported ? summary.skills ?? summary.skill ?? null : null,
    plugins: reported ? summary.plugins ?? summary.plugin ?? null : null,
    agents: reported ? summary.agents ?? summary.agent ?? null : null,
    externalAccounts: [],
  };
}

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }
  const origin = configuredGatewayOrigin();
  if (!origin) return NextResponse.json({ error: "host_estate_unavailable" }, { status: 503 });

  try {
    const response = await (await resolveGatewayFetcher())(`${origin}/api/v1/integrations/host-estate`, {
      method: "GET",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const data = (await response.json()) as { hosts?: GatewayHostEntry[] };
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    if (!Array.isArray(data.hosts) || !data.hosts.every(isGatewayHostEntry)) {
      return NextResponse.json({ error: "host_estate_unavailable" }, { status: 502 });
    }
    const hosts = data.hosts.map(toDiscoveredHost);
    // Only hosts with a verified self-report expose resource rows — the
    // counts come from the persisted report summary, never inferred.
    const resources = hosts
      .filter((h) => h.status === "discovered")
      .flatMap((h) =>
        (
          [
            ["mcp_server", h.mcpServers],
            ["skill", h.skills],
            ["plugin", h.plugins],
            ["agent", h.agents],
          ] as const
        )
          .flatMap(([type, n]) => n === null || n <= 0 ? [] : [{
            id: `${h.id}:${type}`,
            type,
            name: `${n} ${type.replace("_", " ")}${n > 1 ? "s" : ""}`,
            host: h.id,
          }])
      );

    return NextResponse.json({
      hosts,
      resources,
      externalAccounts: [],
      observedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "host_estate_unavailable" },
      { status: 502 }
    );
  }
}
