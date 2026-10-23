import { NextRequest, NextResponse } from "next/server";
import { readEstateAccess, estateUpstreamPath } from "@/lib/server/estate-access";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export const dynamic = "force-dynamic";
const PRIVATE = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" };
async function forward(request: NextRequest, { params }: { params: Promise<{ target: string; path: string[] }> }) {
  const { target, path } = await params;
  const upstreamPath = estateUpstreamPath(target, path, request.method);
  if (!upstreamPath) return NextResponse.json({ error: "Unknown console endpoint" }, { status: 404, headers: PRIVATE });
  if (request.method !== "GET" && request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request origin" }, { status: 403, headers: PRIVATE });
  const access = await readEstateAccess(request.headers);
  if (access.status !== 200 || (request.method !== "GET" && !access.canDecide)) return NextResponse.json({ error: access.message }, { status: access.status === 200 ? 403 : access.status, headers: PRIVATE });
  const origin = target === "gateway" ? configuredGatewayOrigin() : process.env.PLATFORM_API_URL || process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
  if (!origin) return NextResponse.json({ error: "Console service unavailable" }, { status: 503, headers: PRIVATE });
  try {
    const url = new URL(upstreamPath, origin);
    url.search = request.nextUrl.search;
    const fetcher = target === "gateway" ? await resolveGatewayFetcher() : fetch;
    const response = await fetcher(url.toString(), {
      method: request.method, headers: { authorization: access.authorization!, "content-type": "application/json" },
      ...(request.method === "POST" ? { body: await request.text() } : {}), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
    });
    return new NextResponse(await response.text(), { status: response.status, headers: { ...PRIVATE, "content-type": response.headers.get("content-type") || "application/json" } });
  } catch { return NextResponse.json({ error: "Console service unavailable" }, { status: 503, headers: PRIVATE }); }
}
export { forward as GET, forward as POST };
