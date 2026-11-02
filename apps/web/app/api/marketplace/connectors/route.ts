import { retiredConnectRoute } from "@/lib/connect/retired-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** @deprecated The verified provider registry is served by /api/connect/providers. */
export async function GET() {
  return retiredConnectRoute("/api/connect/providers", "Provider connection status is available from Connect your apps.");
}
