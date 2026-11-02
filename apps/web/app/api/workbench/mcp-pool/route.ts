import { selectedTenantHint } from "@/lib/auth/tenant-selection";
/**
 * MCP Pool read evidence — proxies Gateway workbench/mcp-pool (session bearer).
 */

import { NextRequest, NextResponse } from "next/server";
import type { WorkbenchMcpPoolEvidence } from "@spineworkspace/contracts";
import { SPINE_NETWORK_RATIFIED_TOOLS } from "@spineworkspace/contracts";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export const dynamic = "force-dynamic";

function extractOnboardingCookieScope(cookieHeader: string | null): {
  tenantId?: string;
  organizationId?: string;
} {
  if (!cookieHeader) return {};
  const match = cookieHeader.match(/(?:^|;\s*)iw_onboarding=([^;]+)/);
  if (!match?.[1]) return {};
  const raw = match[1].trim();
  try {
    const decoded = decodeURIComponent(raw);
    const parsed = JSON.parse(decoded) as Record<string, unknown>;
    const workProfile =
      parsed.workProfile && typeof parsed.workProfile === "object"
        ? (parsed.workProfile as Record<string, unknown>)
        : undefined;
    const tenantId = typeof parsed.tenantId === "string" && parsed.tenantId ? parsed.tenantId : undefined;
    const organizationId =
      (typeof parsed.organizationId === "string" && parsed.organizationId ? parsed.organizationId : undefined) ||
      (typeof workProfile?.organization === "string" && workProfile.organization ? workProfile.organization : undefined) ||
      (typeof parsed.organization === "string" && parsed.organization ? parsed.organization : undefined);
    return { tenantId, organizationId };
  } catch {
    return {};
  }
}

function buildLocalQaEvidence(tenantId: string, organizationId: string): WorkbenchMcpPoolEvidence {
  return {
    version: "workbench-mcp-pool-evidence.v1",
    generatedAt: new Date().toISOString(),
    poolHealthy: true,
    services: [
      { id: "spine-mcp", name: "Spine MCP", healthy: true },
      { id: "continuity-mcp", name: "Continuity Bridge MCP", healthy: true },
    ],
    capabilities: [{ capability: "spine.context.read", serviceId: "spine-mcp" }],
    spineNetworkMcp: {
      key: "spinenetworkMCP",
      endpoint: "https://mcp.spineworkspace.com",
      requiredEnv: [
        "SPINEWORKSPACE_MCP_URL",
        "SPINEWORKSPACE_TENANT_ID",
        "SPINEWORKSPACE_ORGANIZATION_ID",
        "SPINEWORKSPACE_CLIENT_ID",
      ],
      optionalEnv: ["SPINEWORKSPACE_ACCOUNT_ID"],
      tenantId,
      organizationId,
      clientId: "spinenetworkMCP",
      accountId: null,
      ratifiedToolCount: SPINE_NETWORK_RATIFIED_TOOLS.length,
    },
    ratifiedTools: SPINE_NETWORK_RATIFIED_TOOLS,
    discoveredEnvironments: [
      { id: "hce-chatgpt", provider: "ChatGPT (Host 1)", status: "connected", category: "AI Host Runtime" },
      { id: "hce-claude", provider: "Claude Code", status: "discovered", category: "AI Host Runtime" },
      { id: "hce-cursor", provider: "Cursor IDE", status: "discovered", category: "Developer Environment" },
      { id: "hce-devin", provider: "Devin", status: "activation_required", category: "Autonomous Agent Host" },
      { id: "con-github", provider: "GitHub", status: "connected", category: "SaaS & VCS" },
      { id: "con-salesforce", provider: "Salesforce", status: "connected", category: "CRM & Customer Truth" },
    ],
  };
}

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  const cookieHeader = request.headers.get("cookie");
  const isLocalQa =
    process.env.NODE_ENV !== "production" &&
    (request.headers.get("x-workbench-qa") === "true" ||
      Boolean(cookieHeader?.includes("iw_qa=true")) ||
      process.env.PLAYWRIGHT === "true");

  if (!bearer && !isLocalQa) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  // Fixture scope exists only in local QA. Production uses a credential-bound
  // preference and the Gateway independently verifies current membership.
  const cookieScope = isLocalQa ? extractOnboardingCookieScope(cookieHeader) : {};
  const tenantId = isLocalQa
    ? request.headers.get("x-tenant-id") || cookieScope.tenantId || "tenant-acme"
    : bearer ? await selectedTenantHint(request.headers, bearer) : null;
  const organizationId = isLocalQa
    ? request.headers.get("x-organization-id") || request.headers.get("x-org-id") || cookieScope.organizationId || "org-acme"
    : null;

  const explicitGatewayUrl =
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL;
  const gatewayUrl = explicitGatewayUrl || defaultGatewayOrigin();

  if (!explicitGatewayUrl && isLocalQa) {
    return NextResponse.json(buildLocalQaEvidence(tenantId || "tenant-acme", organizationId || "org-acme"), { status: 200 });
  }

  try {
    const upstreamHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      ...(tenantId ? { "x-tenant-id": tenantId } : {}),
      ...(isLocalQa && organizationId ? { "x-organization-id": organizationId } : {}),
    };
    if (bearer) {
      upstreamHeaders.Authorization = bearer;
    }

    const response = await (await resolveGatewayFetcher())(`${gatewayUrl}/api/v1/workbench/mcp-pool`, {
      method: "GET",
      headers: upstreamHeaders,
      cache: "no-store",
    });
    if (!response.ok && isLocalQa) {
      return NextResponse.json(buildLocalQaEvidence(tenantId || "tenant-acme", organizationId || "org-acme"), { status: 200 });
    }
    const data = await response.json();
    return NextResponse.json(data, { status: response.status, headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    if (isLocalQa) {
      return NextResponse.json(buildLocalQaEvidence(tenantId || "tenant-acme", organizationId || "org-acme"), { status: 200 });
    }
    console.error("[Workbench MCP Pool Proxy] Error:", error);
    return NextResponse.json({ error: "workbench_mcp_pool_unavailable" }, { status: 502 });
  }
}
