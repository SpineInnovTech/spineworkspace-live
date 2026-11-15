import { NextResponse } from "next/server";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export const dynamic = "force-dynamic";

type ProviderHealth = {
  healthy: boolean;
  provider: string;
  latencyMs: number | null;
  detail?: string;
};

async function probe(name: string, url: string): Promise<ProviderHealth> {
  const started = Date.now();
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    return {
      healthy: res.ok,
      provider: name,
      latencyMs: Date.now() - started,
      ...(res.ok ? {} : { detail: `HTTP ${res.status}` }),
    };
  } catch (error) {
    return {
      healthy: false,
      provider: name,
      latencyMs: null,
      detail: error instanceof Error ? error.message : "unreachable",
    };
  }
}

/**
 * Real environment health: probes the environment-resolved Gateway origin.
 * No fabricated success — unreachable dependencies report healthy: false.
 */
export async function GET() {
  const gatewayOrigin = process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL || defaultGatewayOrigin();
  const providers: Record<string, ProviderHealth> = {
    gateway: await probe("gateway", `${gatewayOrigin}/health`),
  };
  const healthy = Object.values(providers).every((p) => p.healthy);
  return NextResponse.json(
    {
      ok: healthy,
      environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV ?? "local",
      gatewayOrigin,
      providers,
      checkedAt: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}
