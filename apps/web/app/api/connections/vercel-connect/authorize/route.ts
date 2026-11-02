import { retiredConnectRoute } from "@/lib/connect/retired-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** @deprecated Use /api/connect/authorize with a providerKey and verified workspace. */
export async function POST() {
  return retiredConnectRoute("/api/connect/authorize", "Start a new provider authorization from Connect your apps.");
}
