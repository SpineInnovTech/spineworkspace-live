import { NextResponse } from "next/server";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export const dynamic = "force-dynamic";

/**
 * Environment health for the environment-preview widget.
 * Reports the current architecture (Gateway + D1 Spine), not the retired
 * Supabase stack. Secrets are never returned — only configured/not-configured.
 */
export async function GET() {
  const gatewayOrigin = process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL || defaultGatewayOrigin();

  let gatewayReachable = false;
  let gatewayDetail: string | undefined;
  try {
    const res = await fetch(`${gatewayOrigin}/health`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    gatewayReachable = res.ok;
    if (!res.ok) gatewayDetail = `HTTP ${res.status}`;
  } catch (error) {
    gatewayDetail = error instanceof Error ? error.message : "unreachable";
  }

  return NextResponse.json({
    ok: gatewayReachable,
    environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV ?? "local",
    gatewayOrigin,
    gateway: { reachable: gatewayReachable, ...(gatewayDetail ? { detail: gatewayDetail } : {}) },
    dbReachable: gatewayReachable, // D1 Spine is reached through the Gateway
    vector: {
      model: process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-large",
      dim: 3072,
      metric: "cosine",
    },
    authConfigured: Boolean(process.env.DESCOPE_PROJECT_ID || process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID),
    checkedAt: new Date().toISOString(),
  });
}
