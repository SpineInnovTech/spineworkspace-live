/**
 * Connected Ecosystem — proxies the gateway's read-only ecosystem evidence
 * (activated capability routes + the resolved estate graph persisted in Spine).
 *
 * Auth follows the platform proxy pattern: forward the browser's Authorization
 * header when present, otherwise fall back to the server-side service credential
 * (`GATEWAY_SERVICE_TOKEN`). Tenant defaults to Customer Zero.
 */
import { NextRequest, NextResponse } from "next/server";

const GATEWAY_URL =
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_GATEWAY_URL ||
  "https://gateway.dev.integratewise.ai";

const DEFAULT_TENANT = process.env.NEXT_PUBLIC_TENANT_ID || "iw-customer-zero";
const DEFAULT_TOKEN = process.env.GATEWAY_SERVICE_TOKEN || "";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.headers.get("Authorization") || DEFAULT_TOKEN;
  const tenantId = request.headers.get("x-tenant-id") || DEFAULT_TENANT;

  try {
    const response = await fetch(
      `${GATEWAY_URL}/api/v1/workbench/connected-ecosystem`,
      {
        method: "GET",
        headers: {
          Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
          "x-tenant-id": tenantId,
          "Content-Type": "application/json",
        },
      }
    );
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Connected Ecosystem Proxy] Error:", error);
    return NextResponse.json(
      { error: "connected_ecosystem_unavailable" },
      { status: 502 }
    );
  }
}
