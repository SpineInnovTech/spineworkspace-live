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
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export const dynamic = "force-dynamic";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL ||
  "https://gateway.spineworkspace.com";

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
  mcpServers: number;
  skills: number;
  plugins: number;
  agents: number;
  externalAccounts: string[];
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
    mcpServers: summary.mcp_servers ?? 0,
    skills: summary.skills ?? summary.skill ?? 0,
    plugins: summary.plugins ?? summary.plugin ?? 0,
    agents: summary.agents ?? summary.agent ?? 0,
    externalAccounts: [],
  };
}

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  try {
    const response = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/integrations/host-estate`, {
      method: "GET",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      cache: "no-store",
    });
    const data = (await response.json()) as { hosts?: GatewayHostEntry[] };
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    const hosts = (data.hosts || []).map(toDiscoveredHost);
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
          .filter(([, n]) => n > 0)
          .map(([type, n]) => ({
            id: `${h.id}:${type}`,
            type,
            name: `${n} ${type.replace("_", " ")}${n > 1 ? "s" : ""}`,
            host: h.id,
          }))
      );

    return NextResponse.json({
      hosts,
      resources,
      externalAccounts: [],
      observedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "host_estate_unavailable", detail: String(err) },
      { status: 502 }
    );
  }
}
